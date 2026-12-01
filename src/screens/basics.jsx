import { Icon, Sheet, Sources } from "../components/ui.jsx";
import { BASICS } from "../data/basics.js";

/** The Today box that opens the basics. */
export function BasicsBox({ trying = [], onOpen, who }) {
  return (
    <button type="button" className="basics-box tone-green" onClick={onOpen}>
      <span className="basics-box-icon" aria-hidden="true"><Icon name="sparkle" size={24} /></span>
      <span><strong>Dry mouth basics</strong>
        <em>{trying.length ? `${who ? "Trying" : "You're trying"} ${trying.length} of ${BASICS.length}. Tap to change` : "Simple things that help most people with a dry mouth"}</em></span>
      <Icon name="chev" size={18} />
    </button>
  );
}

/** General self-care, the same for everyone. The person picks what to try. */
export function BasicsSheet({ trying = [], onChange, onClose, onShop, signed, who }) {
  const toggle = (id) => onChange(trying.includes(id) ? trying.filter((x) => x !== id) : [...trying, id]);
  const refs = [...new Set(BASICS.flatMap((b) => b.refs))];
  return (
    <Sheet title="Dry mouth basics" onClose={onClose} footer={<button className="btn primary big" onClick={onClose}>Done</button>}>
      <h2 className="q">What helps most people with a dry mouth</h2>
      <p className="lede tight">This is general advice from dry mouth guidelines. It's the same for everyone and isn't based on your answers.
        {signed ? " Your health professional's plan comes first." : " Your health professional can tell you what suits you best."}</p>
      <p className="soft-note">Tap <b>Try this</b> on anything you'd like to do{who ? ` for ${who}` : ""}. It's added to your ticks on Today.</p>
      <ul className="basics-list">
        {BASICS.map((b) => {
          const on = trying.includes(b.id);
          return (
            <li key={b.id} className={`tone-${b.tone}${on ? " on" : ""}`}>
              <p className="basics-when">{b.when}</p>
              <p className="basics-text"><strong>{b.text}</strong></p>
              <p className="basics-why">{b.why}</p>
              <div className="basics-acts">
                {b.routine && (
                  <button type="button" className={`btn ${on ? "primary" : "ghost"} small`} aria-pressed={on} onClick={() => toggle(b.id)}>
                    {on ? <><Icon name="check" size={16} stroke={3} /> Trying</> : "Try this"}</button>
                )}
                {b.shop && <button type="button" className="link-btn" onClick={() => onShop(b.shop)}>See products in the Shop</button>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="soft-note">If your mouth is sore, bleeding, has white patches or ulcers that don't heal within two weeks, or you can't eat or drink, see your doctor or dentist.</p>
      <Sources refs={refs} />
    </Sheet>
  );
}
