import { useEffect, useRef, useState } from 'react';
import { coffees, places } from './data.js';
import { Logo, tilt, useReveal, Parade, Spin, Ritual } from './Extras.jsx';
import { pages, Info, Cart } from './Pages.jsx';
import BeanField from './BeanField.jsx';
import { Preloader, Cursor, ScrollBar, Marquee } from './Fx.jsx';
import { ShoppingBag, ArrowDown } from 'lucide-react';

const all = [...coffees, ...places];
const Photo = ({ item }) => <img src={`/images/${item.id}.jpg`} alt={item.name} draggable="false" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.svg'; }} />;
const open = id => { location.hash = id; };

function Carousel() {
  const box = useRef(), goal = useRef(0), moved = useRef(0);
  useEffect(() => {
    let pos = 0, frame;
    const loop = () => {
      pos += (goal.current - pos) * 0.07;
      [...box.current.children].forEach((el, i) => {
        const o = i - (coffees.length - 1) / 2 - pos, a = Math.abs(o);
        el.style.transform = `translateX(${o * 175}px) translateZ(${-a * 110}px) rotateY(${-o * 16}deg)`;
        el.style.zIndex = 100 - Math.round(a * 10);
      });
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);
  const move = e => {
    goal.current = (e.clientX / innerWidth - 0.5) * (coffees.length - 1);
    e.currentTarget.style.setProperty('--x', `${(e.clientX / innerWidth) * 100}%`);
  };
  return (
    <header className="hero" onPointerMove={move}>
      <BeanField />
      <p className="eyebrow">Coffee from around the world</p>
      <h1 aria-label="Aurelia">{[...'Aurelia'].map((l, i) => <span key={i} style={{ '--i': i }}>{l}</span>)}</h1>
      <div className="stage" ref={box}>
        {coffees.map(c => <button key={c.id} className="card" onClick={() => open(c.id)}><Photo item={c} /><b>{c.name}</b><small>{c.country}</small></button>)}
      </div>
      <div className="cta-row"><a className="cta" href="#menu">Explore the menu</a><a className="ghost" href="#ritual">Our ritual</a></div>
      <a className="cue" href="#menu" aria-label="Scroll down"><ArrowDown size={22} /></a>
    </header>
  );
}

function Detail({ item, add }) {
  const [size, setSize] = useState('Regular');
  const price = item.price && item.price + (size === 'Large' ? 150 : 0);
  return (
    <main className="detail">
      <div className="frame" {...tilt}><Photo item={item} /></div>
      <div className="info">
        <button onClick={() => open('menu')}>Back to menu</button>
        <h2 className="gold">{item.name}</h2>
        <p>{item.story}</p>
        {price && <>
          <div className="chips"><span>{item.country}</span>{item.ingredients.map(x => <span key={x}>{x}</span>)}</div>
          <div className="row">{['Regular', 'Large'].map(s => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}</div>
          <button className="on" onClick={() => add({ name: item.name, size, price })}>Add to order, Rs {price}</button>
        </>}
        <p><a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(item.wiki)}`} target="_blank" rel="noreferrer">Article and photo credit</a></p>
        <h3>You may also like</h3>
        <div className="row">{coffees.filter(c => c.id !== item.id && (!item.region || c.region === item.region)).slice(0, 3).map(c => <a key={c.id} className="mini" href={`#${c.id}`}><Photo item={c} />{c.name}</a>)}</div>
      </div>
    </main>
  );
}

export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1));
  const [region, setRegion] = useState('All');
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('aurelia-cart')) || []; } catch { return []; } });
  useEffect(() => { try { localStorage.setItem('aurelia-cart', JSON.stringify(cart)); } catch {} }, [cart]);
  const [toast, setToast] = useState('');
  useEffect(() => {
    const change = () => setHash(location.hash.slice(1));
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  const item = all.find(x => x.id === hash);
  useReveal(`${hash}|${region}`);
  useEffect(() => {
    if (['menu', 'visit', 'ritual'].includes(hash)) document.getElementById(hash)?.scrollIntoView();
    else scrollTo(0, 0);
  }, [hash]);
  const add = line => { setCart(c => [...c, line]); setToast(`${line.name} added`); };
  useEffect(() => setToast(''), [hash]);
  return (
    <>
      <Preloader /><Cursor /><ScrollBar />
      <nav><a href="#" className="brand"><Logo /><b>Aurelia</b></a><span><a href="#menu">Menu</a><a href="#ritual">Ritual</a><a href="#visit">Visit</a><a className="cartlink" href="#cart"><ShoppingBag size={17} /> {cart.length}</a></span></nav>
      {hash === 'cart' ? <Cart cart={cart} setCart={setCart} Photo={Photo} /> : Object.hasOwn(pages, hash) ? <Info key={hash} id={hash} /> : item ? <Detail key={item.id} item={item} add={add} /> : <>
        <Carousel />
        <Marquee />
        <Parade Photo={Photo} />
        <Spin />
        <section id="menu">
          <h2 className="reveal gold">Coffee from everywhere</h2>
          <div className="row center">{['All', ...new Set(coffees.map(c => c.region))].map(r => <button key={r} className={r === region ? 'on' : ''} onClick={() => setRegion(r)}>{r}</button>)}</div>
          <div className="grid">{coffees.map((c, n) => ({ ...c, n })).filter(c => (region === 'All' || c.region === region)).map(c => <div key={c.id} className="reveal"><article className="item" {...tilt}>
              <span className="no">{String(c.n + 1).padStart(2, '0')}</span><span className="tag">{c.region}</span>
              <a href={`#${c.id}`} className="pic"><Photo item={c} /></a>
              <h3>{c.name}</h3><p className="from">{c.country}</p>
              <p className="dots" aria-label={`Strength ${c.strength} of 5`}>{[1, 2, 3, 4, 5].map(d => <i key={d} className={d <= c.strength ? 'on' : ''} />)}<small>Strength</small></p>
              <div className="buy"><span className="price">Rs {c.price}</span><button className="on" onClick={() => add({ name: c.name, size: 'Regular', price: c.price })}>Add</button></div>
            </article></div>)}</div>
        </section>
        <Ritual Photo={Photo} />
      </>}
      {toast && <div className="toast" role="status">{toast} <a href="#cart">View cart</a></div>}
      <footer id="visit">
        <Logo />
        <div className="mega">Aurelia</div>
      </footer>
    </>
  );
}
