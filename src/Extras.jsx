import { useEffect, useRef } from 'react';
import { coffees, places } from './data.js';
import Cup3D from './Cup3D.jsx';

const clamp = v => Math.min(1, Math.max(0, v));
export const tilt = {
  onPointerMove: e => {
    const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    const s = e.currentTarget.style;
    s.setProperty('--ry', `${(x - .5) * 18}deg`); s.setProperty('--rx', `${(.5 - y) * 18}deg`);
    s.setProperty('--gx', `${x * 100}%`); s.setProperty('--gy', `${y * 100}%`);
  },
  onPointerLeave: e => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }
};

export const Logo = () => (
  <svg className="mug" viewBox="0 0 64 64" aria-hidden="true">
    <g className="steam" fill="none" stroke="#f0b35a" strokeWidth="3" strokeLinecap="round"><path d="M22 20q-6-6 0-14" /><path d="M32 20q-6-6 0-14" /><path d="M42 20q-6-6 0-14" /></g>
    <path d="M12 26h40v16a18 18 0 0 1-18 18h-4a18 18 0 0 1-18-18z" fill="#f0b35a" />
    <path d="M52 30h3a8 8 0 0 1 0 17h-5" fill="none" stroke="#f0b35a" strokeWidth="5" />
  </svg>
);

export function useReveal(key) {
  useEffect(() => {
    const io = new IntersectionObserver(list => list.forEach(x => x.isIntersecting && x.target.classList.add('in')), { threshold: .1 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [key]);
}

// Runs a frame loop with the section's scroll progress
function useScene(ref, draw) {
  useEffect(() => {
    let frame, p = 0;
    const loop = t => {
      const r = ref.current.getBoundingClientRect();
      p += (clamp(-r.top / (r.height - innerHeight)) - p) * .09;
      ref.current.style.setProperty('--p', p);
      draw(p, t);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
}

// A cup fills as you scroll while a 3D ring of cards turns around it
export function Parade({ Photo }) {
  const ref = useRef(), mouse = useRef(0), eased = useRef(0);
  const list = coffees.slice(0, 10);
  useScene(ref, p => {
    eased.current += (mouse.current - eased.current) * .06;
    const radius = Math.max(270, Math.min(innerWidth * .4, 540));
    ref.current.querySelectorAll('.sat').forEach((c, i) => {
      const angle = i * 36 + p * 360 + eased.current * 140;
      const front = Math.cos(angle * Math.PI / 180);
      c.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
      c.style.opacity = (.35 + .65 * clamp((front + 1) / 2)) * clamp((1 - p) * 7);
    });
  });
  return (
    <div className="pour" ref={ref} onPointerMove={e => (mouse.current = e.clientX / innerWidth - .5)}>
      <div className="pin">
        <h2 className="pour-title">slow poured</h2>
        <div className="world">
          <Cup3D />
          {list.map(c => <a key={c.id} className="sat" href={`#${c.id}`}><Photo item={c} /><b>{c.name}</b></a>)}
        </div>
        <div className="meter"><i /></div>
      </div>
    </div>
  );
}

export function Spin() {
  const ref = useRef();
  useEffect(() => {
    const f = () => {
      const r = ref.current.getBoundingClientRect();
      ref.current.style.setProperty('--p', clamp(-r.top / (r.height - innerHeight)));
    };
    f(); addEventListener('scroll', f);
    return () => removeEventListener('scroll', f);
  }, []);
  return (
    <div className="spin" ref={ref}><div className="pin">
      <h2 className="glow">wake up slowly</h2>
      <div className="disc">
        {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--z': i }} />)}
        <svg viewBox="0 0 200 200">
          <defs><path id="ring" d="M100 22a78 78 0 1 1-.1 0" /></defs>
          <text><textPath href="#ring" textLength="485">AURELIA · SLOW ROASTED · POURED BY HAND ·</textPath></text>
          <circle cx="100" cy="100" r="62" fill="none" stroke="#f7d79a" strokeWidth="1.5" />
          <path d="M100 135C55 108 76 62 100 88c24-26 45 20 0 47z" fill="#e9c38a" />
        </svg>
      </div>
    </div></div>
  );
}

const steps = [
  ['Harvest', 'Coffee fruit is picked when it turns deep red.', 'beans'],
  ['Roast', 'Heat turns green seeds brown and wakes the aroma.', 'roast'],
  ['Brew', 'Hot water is pressed through fine grounds.', 'espresso'],
  ['Serve', 'A warm cup, a soft chair and no hurry.', 'house']
];
// Scrolling down moves the four chapters sideways through 3D space
export function Ritual({ Photo }) {
  const ref = useRef();
  const all = [...coffees, ...places];
  useScene(ref, p => {
    const at = p * (steps.length - 1);
    ref.current.querySelectorAll('.chapter').forEach((el, i) => {
      const d = i - at;
      el.style.transform = `translateX(${d * 78}vw) translateZ(${-Math.abs(d) * 350}px) rotateY(${-d * 38}deg)`;
      el.style.opacity = clamp(1.3 - Math.abs(d));
      el.style.visibility = Math.abs(d) > 1.2 ? 'hidden' : 'visible';
      el.style.setProperty('--d', d);
    });
  });
  const jump = i => {
    const el = ref.current;
    scrollTo({ top: scrollY + el.getBoundingClientRect().top + (el.offsetHeight - innerHeight) * i / 3, behavior: 'smooth' });
  };
  return (
    <section className="journey" id="ritual" ref={ref}>
      <div className="pin">
        <h2 className="gold">The golden ritual</h2>
        <div className="deck">
          {steps.map(([name, text, id], i) => (
            <article key={name} className="chapter">
              <a className="shot" href={`#${id}`} {...tilt}><Photo item={all.find(x => x.id === id)} /></a>
              <div className="story"><span>0{i + 1}</span><h3>{name}</h3><p>{text}</p><a href={`#${id}`}>Discover</a></div>
            </article>
          ))}
        </div>
        <div className="track"><i />{steps.map(([name], i) => <button key={name} onClick={() => jump(i)}>{name}</button>)}</div>
      </div>
    </section>
  );
}

