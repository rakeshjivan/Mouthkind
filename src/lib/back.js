// The phone's Back gesture and Back button. In a web app added to the home screen, Back
// would otherwise leave the app. Here it closes the open screen (sheet) first, then returns
// to Today, and only then leaves.
//
// Each open sheet adds one history entry and sits on a stack. Back closes the top one.
// A sheet closed with its own Close button leaves its entry behind; a later Back over a
// stale entry is simply absorbed, so it never closes the wrong screen or skips one.

const stack = [];          // open sheets, newest last: { close }
let fallback = null;        // when no sheet is open: e.g. go to Today
let listening = false;

function onPop() {
  const top = stack[stack.length - 1];
  if (top) { top.close(); return; }
  if (fallback) fallback();
}

function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("popstate", onPop);
}

/** Called by a sheet when it opens. Returns the function to call when it closes. */
export function openBack(close) {
  listen();
  const entry = { close };
  stack.push(entry);
  try { history.pushState({ mk: "sheet" }, ""); } catch { /* not available */ }
  return () => { const i = stack.indexOf(entry); if (i >= 0) stack.splice(i, 1); };
}

/** What Back does when no sheet is open. `fn` returns true if it handled it (e.g. it
 *  switched to Today); false lets Back leave the app. */
export function setBackFallback(fn) {
  listen();
  fallback = fn;
}

/** Add a history entry so the next Back can be caught (when moving to a tab other than Today). */
export function markBack() {
  try { history.pushState({ mk: "tab" }, ""); } catch { /* not available */ }
}
