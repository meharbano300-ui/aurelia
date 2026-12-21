import { useEffect, useRef, useState } from 'react';
import { Coffee, Globe, Flame, HandHeart, Wallet, Truck } from 'lucide-react';
import { coffees } from './data.js';

export function Preloader() {
  const [gone, setGone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGone(true), 1700); return () => clearTimeout(t); }, []);
  return <div className={`loader ${gone ? 'out' : ''}`} aria-hidden={gone}><Coffee size={56} strokeWidth={1.2} /><span>Aurelia</span><i /></div>;
}

export function Cursor() {
  const dot = useRef();
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, frame;
    const move = e => { x = e.clientX; y = e.clientY; dot.current.classList.toggle('big', !!e.target.closest('a,button,input')); };
    const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; dot.current.style.transform = `translate(${cx}px,${cy}px)`; frame = requestAnimationFrame(loop); };
    addEventListener('pointermove', move); loop();
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
  }, []);
  return <div className="cursor" ref={dot} />;
}

export function ScrollBar() {
  const bar = useRef();
  useEffect(() => {
    const f = () => bar.current.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`;
    addEventListener('scroll', f); return () => removeEventListener('scroll', f);
  }, []);
  return <div className="sbar" ref={bar} />;
}

export function Marquee() {
  const row = coffees.map(c => <span key={c.id}><Coffee size={26} strokeWidth={1.5} /> {c.name} <em>{c.country}</em></span>);
  return <div className="marquee" aria-hidden="true"><div>{row}{row}</div></div>;
}

const feats = [
  [Globe, `${new Set(coffees.map(c => c.country)).size} countries`, 'Coffees inspired by traditions from around the world.'],
  [Flame, 'Slow roasted', 'Roasted patiently so the aroma has time to open.'],
  [HandHeart, 'Poured by hand', 'Every cup is made to order, never rushed.'],
  [Truck, 'Delivered to you', 'Order on WhatsApp and we bring it over.'],
  [Wallet, 'Cash on delivery', 'Pay when your coffee arrives.']
];
export function Features({ tilt }) {
  return (
    <section className="feats"><h2 className="reveal gold">Why Aurelia</h2>
      <div className="fgrid">{feats.map(([Icon, t, d]) => <article key={t} className="fcard reveal" {...tilt}><Icon size={40} strokeWidth={1.3} /><h3>{t}</h3><p>{d}</p></article>)}</div>
    </section>
  );
}
