// Reporting a problem or side effect. The sponsor's adverse event route, and the TGA's.
// Kept on its own screen, reached from Me and from the health professional view.
import { useState } from "react";
import { Icon, Sheet } from "../components/ui.jsx";
import { externalClick } from "../lib/external.js";

export const TGA_REPORT_CONSUMER = "https://www.tga.gov.au/safety/report-problem/report-adverse-event-or-safety-problem/reporting-adverse-events-consumers";
export const TGA_REPORT_HP = "https://www.tga.gov.au/publication/reporting-medical-device-adverse-incidents";
// The sponsor's contact for problems with the app. Set when the sponsor is decided.
export const APP_CONTACT = null; // e.g. { label: "Email", value: "..." }
const GC_PHONE = "+61 2 9301 8200";

/** Text to paste into a report: the app version and today's date, so a problem can be traced. */
export const reportDetails = (now = new Date()) =>
  `Mouthkind ${typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : ""} · ${now.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })} · ${typeof navigator !== "undefined" ? navigator.userAgent : ""}`;

export function ReportProblem({ onClose, professional }) {
  const [copied, setCopied] = useState(false);
  const details = reportDetails();
  const copy = async () => { try { await navigator.clipboard.writeText(details); setCopied(true); } catch { setCopied(false); } };
  const tga = professional ? TGA_REPORT_HP : TGA_REPORT_CONSUMER;
  return (
    <Sheet title="Report a problem" onClose={onClose} footer={<button className="btn primary big" onClick={onClose}>Done</button>}>
      <h2 className="q">Report a problem or side effect</h2>
      <div className="alert-x red callout"><strong>Swelling of the face, lips or tongue, or trouble breathing?</strong><p>Call 000 now.</p></div>

      <section className="rblock">
        <h3>A side effect or reaction to a product</h3>
        <p>Stop using the product and tell your doctor, dentist or pharmacist. Then let the company that makes it know: their number is on the label or pack. For GC products (Tooth Mousse™, Tooth Mousse™ Plus, Dry Mouth Gel), call GC Australasia on <b className="selectable">{GC_PHONE}</b>.</p>
      </section>

      <section className="rblock">
        <h3>A problem with the app</h3>
        <p>For example, information that seems wrong, a result shown incorrectly, or something that doesn't work.{APP_CONTACT ? <> Tell us: {APP_CONTACT.label} <b className="selectable">{APP_CONTACT.value}</b>.</> : ""} Please include the details below.</p>
        <p className="report-details selectable">{details}</p>
        <button type="button" className="btn ghost" onClick={copy}><Icon name="doc" size={18} /> {copied ? "Copied" : "Copy these details"}</button>
      </section>

      <section className="rblock">
        <h3>Report it to the TGA</h3>
        <p>Anyone can report a problem with a medicine, medical device or app to the Therapeutic Goods Administration, Australia's regulator.{professional ? " Health professionals can report adverse incidents directly." : ""}</p>
        <a className="btn ghost" href={tga} target="_blank" rel="noopener noreferrer" onClick={externalClick(tga)}><Icon name="chev" size={18} /> Report to the TGA</a>
      </section>
    </Sheet>
  );
}
