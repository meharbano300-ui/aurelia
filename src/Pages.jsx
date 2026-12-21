import { shop, coffees } from './data.js';

export const pages = {
  about: ['About Aurelia', ['Our story', 'Aurelia is a coffee house built around coffees from around the world, from Italian espresso to Ethiopian and Vietnamese traditions.'], ['What we serve', 'Every cup on the menu has its own page with its story and ingredients.']],
  shipping: ['Shipping and delivery', ['Delivery fee', `Rs ${shop.delivery} per order. Free on orders of Rs ${shop.freeOver} or more.`], ['How it works', 'Fill in your address in the cart and send the order on WhatsApp. We confirm the area and time in the chat.']],
  returns: ['Returns and refunds', ['Wrong or damaged order', 'Message us the same day with a photo and we will replace it or refund it.'], ['Cancelling', 'You can cancel before we start preparing your drink.']],
  faq: ['Questions', ['How do I pay?', 'Cash on delivery.'], ['When are you open?', shop.hours], ['Is my order confirmed at once?', 'It is confirmed when we reply on WhatsApp.']],
  privacy: ['Privacy', ['Your cart', 'Your cart is saved only in this browser.'], ['Your details', 'Name, phone and address go only into the WhatsApp message you choose to send.']],
  contact: ['Contact', ['Hours', shop.hours], ['Message us', shop.whatsapp ? `WhatsApp: +${shop.whatsapp}` : 'Use the order button in the cart to message us on WhatsApp.']]
};

export const Info = ({ id }) => {
  const [title, ...parts] = pages[id];
  return (
    <div className="luxe"><main className="page"><h2 className="gold">{title}</h2>
      {parts.map(([h, t]) => <article key={h} className="panel"><h3>{h}</h3><p>{t}</p></article>)}
      <p><a className="cta" href="#menu">Browse the menu</a></p>
    </main></div>
  );
};

export function Cart({ cart, setCart, Photo }) {
  const lines = Object.values(cart.reduce((m, x) => {
    const k = x.name + x.size; (m[k] ||= { ...x, k, qty: 0 }).qty++; return m;
  }, {}));
  const sub = cart.reduce((s, x) => s + x.price, 0), fee = !sub || sub >= shop.freeOver ? 0 : shop.delivery;
  const left = Math.max(0, shop.freeOver - sub);
  const less = l => { const i = cart.findIndex(x => x.name + x.size === l.k); setCart(cart.filter((_, j) => j !== i)); };
  const drop = l => setCart(cart.filter(x => x.name + x.size !== l.k));
  const more = c => setCart([...cart, { name: c.name, size: c.size || 'Regular', price: c.price }]);
  const send = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const text = `Aurelia order\n${lines.map(l => `${l.qty} x ${l.name} (${l.size}) Rs ${l.qty * l.price}`).join('\n')}\nDelivery Rs ${fee}\nTotal Rs ${sub + fee}\n\n${f.name}\n${f.phone}\n${f.address}\n${f.note}`;
    window.open(`https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  const ideas = coffees.filter(c => !cart.some(x => x.name === c.name)).slice(0, 3);
  return (
    <div className="luxe"><main className="page wide">
      <p className="eyebrow">Aurelia · Your order</p>
      <h2 className="gold">Your cart</h2>
      <ol className="steps"><li className="done">Choose</li><li className={cart.length ? 'now' : ''}>Review</li><li>Send on WhatsApp</li></ol>
      {!cart.length ? <section className="empty"><h3>Your cart is waiting</h3><p>Pick a coffee and it will appear here.</p></section> : (
        <div className="split">
          <div>
            <div className="ship"><p>{left ? `Add Rs ${left} more for free delivery` : 'You have free delivery'}</p><div className="bar"><i style={{ width: `${Math.min(100, sub / shop.freeOver * 100)}%` }} /></div></div>
            {lines.map(l => {
              const c = coffees.find(x => x.name === l.name);
              return <article key={l.k} className="gl line">
                <a className="arch" href={`#${c.id}`}><Photo item={c} /></a>
                <div className="grow"><a href={`#${c.id}`}><h3>{l.name}</h3></a><p className="from">{c.country} · {l.size}</p><button className="link" onClick={() => drop(l)}>Remove</button></div>
                <div className="qty"><button aria-label="One less" onClick={() => less(l)}>−</button><b>{l.qty}</b><button aria-label="One more" onClick={() => more(l)}>+</button></div>
                <b className="sum">Rs {l.qty * l.price}</b>
              </article>;
            })}
            <button className="link" onClick={() => setCart([])}>Empty cart</button>
          </div>
          <form className="ticket" onSubmit={send}>
            <h3>Delivery details</h3>
            <label>Full name<input name="name" autoComplete="name" required /></label>
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" pattern="[0-9+ \-]{7,}" required /></label>
            <label>Delivery address<input name="address" autoComplete="street-address" required /></label>
            <label>Note (optional)<input name="note" /></label>
            <dl><dt>Subtotal</dt><dd>Rs {sub}</dd><dt>Delivery</dt><dd>{fee ? `Rs ${fee}` : 'Free'}</dd><dt className="tot">Total</dt><dd className="tot">Rs {sub + fee}</dd></dl>
            <button className="on big">Send order on WhatsApp</button>
            <p className="chips"><span>Cash on delivery</span><span>Confirmed on WhatsApp</span></p>
            <p className="fine"><a href="#shipping">Shipping</a> · <a href="#returns">Returns</a> · <a href="#faq">Questions</a></p>
          </form>
        </div>
      )}
      <h3 className="more">{cart.length ? 'Complete your order' : 'Popular right now'}</h3>
      <div className="ideas">{ideas.map(c => <article key={c.id} className="gl idea"><a className="arch" href={`#${c.id}`}><Photo item={c} /></a><div className="grow"><a href={`#${c.id}`}><b>{c.name}</b></a><p className="from">Rs {c.price}</p></div><button className="on" onClick={() => more(c)}>Add</button></article>)}</div>
    </main></div>
  );
}
