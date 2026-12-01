// "Add Mouthkind to your home screen": shown once on Today after setup, until it's added or
// dismissed. On a home screen the app opens full screen with its own icon, works offline and
// keeps its data safer from the browser clearing it.
import { useEffect, useState } from "react";
import { Icon } from "../components/ui.jsx";

// Android and desktop Chrome offer their own install prompt; keep it for the button.
let deferred = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; });
}

export const isInstalled = () => typeof window !== "undefined" &&
  (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);
const isIOS = () => typeof navigator !== "undefined" &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

export function InstallHint({ prefs, setPrefs }) {
  const [canPrompt, setCanPrompt] = useState(!!deferred);
  const [how, setHow] = useState(false);
  useEffect(() => {
    const on = (e) => { e.preventDefault(); deferred = e; setCanPrompt(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (isInstalled() || prefs.installHint === "done") return null;
  const ios = isIOS();
  if (!ios && !canPrompt) return null;
  const done = () => setPrefs({ ...prefs, installHint: "done" });
  const install = async () => { try { deferred.prompt(); const r = await deferred.userChoice; if (r?.outcome === "accepted") done(); } catch { /* ignore */ } };
  return (
    <section className="install-hint" aria-label="Add Mouthkind to your home screen">
      <button type="button" className="icon-btn install-x" onClick={done} aria-label="Not now"><Icon name="x" size={18} /></button>
      <strong>Add Mouthkind to your home screen</strong>
      <p>It opens like an app, with its own icon, and works offline.</p>
      {ios ? (!how ? <button type="button" className="btn ghost" onClick={() => setHow(true)}>Show me how</button> :
        <ol className="install-steps">
          <li>Tap the <b>Share</b> button <span className="ios-share" aria-hidden="true"><Icon name="share" size={15} /></span> at the bottom of Safari (in Chrome, tap the share icon at the top).</li>
          <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
          <li>Tap <b>Add</b>. Then open Mouthkind from its new icon.</li>
        </ol>) : (
        <button type="button" className="btn solid" onClick={install}>Add to home screen</button>
      )}
      {(how || !ios) && <button type="button" className="link-btn" onClick={done}>{ios ? "Done, or not now" : "Not now"}</button>}
    </section>
  );
}
