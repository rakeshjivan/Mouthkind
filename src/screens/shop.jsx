import { useEffect, useState } from "react";
import { Icon, Sheet } from "../components/ui.jsx";
import { PRODUCTS } from "../data/products.js";
import { SHOP_FLAVOURS, SHOP_GROUPS, SHOP_KINDS, SHOP_MEETS, SHOP_PRODUCTS, SHOP_SELLER, SHOP_URL, shopItem } from "../data/shop.js";
import { externalClick } from "../lib/external.js";
import { ProductImage } from "../components/productImage.jsx";

// Each product keeps one pastel, the same as its subject elsewhere in the app.
const SHOP_TONE = { "gc-dmg": "green", "gc-tmp": "peach", "gc-tm": "amber", neutrafluor: "blue", "neutrafluor-plus": "rose", oranurse: "lilac", "sensodyne-brush": "green", "colgate-slimsoft": "amber", "colgate-gentle": "rose" };

/** One product: what it is, then each kind of information folded under its own button
 *  (warnings in yellow), the mandatory statements, and flavour and Buy at the foot. */
export function ShopItem({ p }) {
  const flavours = SHOP_FLAVOURS[p.id];
  const [fl, setFl] = useState(flavours?.[0].id);
  const { url, flavour } = shopItem(p.id, fl);
  const warn = p.warnings?.length > 0 ? p.warnings.join(" ") : p.cautions?.length > 0 ? p.cautions.join(" ") : null;
  return (
    <section className={`shop-item tone-${SHOP_TONE[p.id] || "blue"}`} aria-label={p.name}>
      <div className="shop-top">
        <div className="shop-img"><ProductImage product={p} flavour={fl} /></div>
        <div><h2>{p.name}</h2><p className="shop-form">{p.form}</p></div>
      </div>
      {SHOP_MEETS[p.id] && <ul className="meets" aria-label="What to look for">{SHOP_MEETS[p.id].map((m) => <li key={m}><Icon name="check" size={14} stroke={3} />{m}</li>)}</ul>}

      <details className="shop-sec">
        <summary>What it does<Icon name="chev" size={16} /></summary>
        {p.benefits ? <ul className="shop-list">{p.benefits.map((x) => <li key={x}><Icon name="check" size={16} stroke={3} /><span>{x}</span></li>)}</ul> : <p>{p.why}</p>}
      </details>
      <details className="shop-sec">
        <summary>How to use<Icon name="chev" size={16} /></summary>
        <p>{p.use}</p>
      </details>
      {p.details && (
        <details className="shop-sec">
          <summary>Product details<Icon name="chev" size={16} /></summary>
          <p>{p.details}</p>
        </details>
      )}
      {p.ifu && (
        <a className="shop-sec shop-ifu-btn" href={p.ifu} target="_blank" rel="noopener noreferrer" onClick={externalClick(p.ifu)}>
          <span><Icon name="doc" size={18} /> Instructions for use (PDF)</span><Icon name="chev" size={16} /></a>
      )}
      {warn && (
        <details className="shop-sec shop-warn-sec">
          <summary><span><Icon name="alert" size={18} /> Warnings</span><Icon name="chev" size={16} /></summary>
          <p>{warn}</p>
        </details>
      )}
      {/* Mandatory statement, Therapeutic Goods Advertising Code: shown on each Pharmacist Only product.
          "Always read the label" is shown once, at the top of the Shop, for every product. */}
      {p.pharmacist && <p className="shop-statement">ASK YOUR PHARMACIST ABOUT THIS PRODUCT</p>}

      <div className="shop-buy">
        {flavours && (
          <div className="flavours" role="radiogroup" aria-label={`${p.name} flavour`}>
            {flavours.map((f) => (
              <button key={f.id} role="radio" aria-checked={fl === f.id} className={`flav${fl === f.id ? " on" : ""}`} onClick={() => setFl(f.id)}>{f.name}</button>
            ))}
          </div>
        )}
        {url && (<>
          <a className="btn primary" href={url} target="_blank" rel="noopener noreferrer" onClick={externalClick(url)}>
            <Icon name="cart" size={18} /> {flavour ? `Buy ${flavour.name}` : "Buy now"}</a>
          <p className="shop-seller">Opens {SHOP_SELLER[p.id] || "Chemist Warehouse"}</p>
        </>)}
      </div>
    </section>
  );
}

/** A product in the list: picture, name, a few "what to look for" ticks and one button.
 *  Everything else (what it does, how to use, warnings, flavours, Buy) is on its own screen. */
function ShopCard({ p, onOpen }) {
  const meets = SHOP_MEETS[p.id] || [];
  return (
    <button type="button" className={`shop-card tone-${SHOP_TONE[p.id] || "blue"}`} onClick={onOpen} aria-label={`${p.name}: details and buy`}>
      <span className="shop-card-img"><ProductImage product={p} size="sm" /></span>
      <span className="shop-card-text">
        <strong>{p.name}</strong>
        <em>{p.form}</em>
        {meets.length > 0 && <span className="shop-card-meets">{meets.slice(0, 3).map((m) => <i key={m}><Icon name="check" size={12} stroke={3} />{m}</i>)}{meets.length > 3 && <i className="more">+{meets.length - 3} more</i>}</span>}
        {/* Mandatory statement, Therapeutic Goods Advertising Code s15: on each Pharmacist Only product. */}
        {p.pharmacist && <span className="shop-statement">ASK YOUR PHARMACIST ABOUT THIS PRODUCT</span>}
        <span className="shop-card-go">Details and buy <Icon name="chev" size={15} /></span>
      </span>
    </button>
  );
}

/** Products to buy, grouped by what they're for, with shortcuts at the top.
 *  Products in the person's plan come first. Opened from a basics line (`kind`), the page
 *  starts at that group. */
// `mineLabel`: the heading over the products in the person's plan.
export function Shop({ forYou = [], mineLabel = "Recommended for you", kind }) {
  const [openId, setOpenId] = useState(null);
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const inShop = new Set(SHOP_PRODUCTS);
  const k = SHOP_KINDS[kind];
  const target = k ? SHOP_GROUPS.find((g) => g.id === kind || g.ids.some((id) => k.ids.includes(id)))?.id : null;
  const mine = k ? [] : forYou.filter((id) => inShop.has(id)).map(byId).filter(Boolean);
  const go = (id) => document.getElementById(`shop-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  useEffect(() => { if (target) setTimeout(() => document.getElementById(`shop-${target}`)?.scrollIntoView({ block: "start" }), 50); }, [target]);
  const open = openId && byId(openId);
  return (
    <div className="screen shop2">
      <header className="hero"><h1 className="display">Shop</h1></header>
      {SHOP_URL ? (
        <div className="soft-note shop-soon"><p className="shop-intro">View and shop for products available in Australia that help a dry or acidic mouth and protect your teeth. Each button opens the seller's website.</p>
          <p className="shop-statement">ALWAYS READ THE LABEL AND FOLLOW THE DIRECTIONS FOR USE.</p></div>
      ) : (
        <p className="soft-note shop-soon">Online ordering is coming soon. In the meantime, ask your pharmacy or dentist for these products.</p>
      )}
      <nav className="shop-jump" aria-label="Shop sections">
        {SHOP_GROUPS.map((g) => <button key={g.id} type="button" className={`chip${g.id === target ? " on" : ""}`} onClick={() => go(g.id)}>{g.short}</button>)}
      </nav>
      {mine.length > 0 && (
        <section className="shop-group" aria-label={mineLabel}>
          <h2 className="list-h first">{mineLabel}</h2>
          {mine.map((p) => <ShopCard key={p.id} p={p} onOpen={() => setOpenId(p.id)} />)}
        </section>
      )}
      {SHOP_GROUPS.map((g) => {
        const items = g.ids.filter((id) => inShop.has(id)).map(byId).filter(Boolean);
        return items.length > 0 && (
          <section key={g.id} id={`shop-${g.id}`} className={`shop-group${g.id === target ? " focus" : ""}`} aria-label={g.label}>
            <h2 className="list-h">{g.label}</h2>
            {items.map((p) => <ShopCard key={p.id} p={p} onOpen={() => setOpenId(p.id)} />)}
          </section>
        );
      })}
      {/* Disclosure of interest, at the foot of the Shop only. */}
      <p className="foot-note">Mouthkind developed by Dr Rakesh Jivan, Scientific Affairs Manager, GC Australasia.</p>
      {open && (
        <Sheet title={open.name} onClose={() => setOpenId(null)}>
          <p className="shop-statement">ALWAYS READ THE LABEL AND FOLLOW THE DIRECTIONS FOR USE.</p>
          <ShopItem p={open} />
        </Sheet>
      )}
    </div>
  );
}
