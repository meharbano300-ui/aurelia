import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const V = pts => pts.map(([x, y]) => new THREE.Vector2(x, y));
export default function Cup3D() {
  const host = useRef();
  useEffect(() => {
    let gl;
    try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    const size = 440;
    gl.setSize(size, size); gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    host.current.append(gl.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50);
    cam.position.set(0, 4.4, 9.6); cam.lookAt(0, .55, 0);
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
    const sun = new THREE.DirectionalLight('#ffd9a0', 1.6); sun.position.set(3, 5, 2); scene.add(sun);
    const china = new THREE.MeshPhysicalMaterial({ color: '#e6b45c', metalness: .85, roughness: .24, clearcoat: 1, side: THREE.DoubleSide });
    const gold = new THREE.MeshStandardMaterial({ color: '#fff0c8', metalness: 1, roughness: .18 });
    const group = new THREE.Group(); scene.add(group);
    const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; group.add(m); return m; };
    // cup wall: outside, rim, then inside
    add(new THREE.LatheGeometry(V([[0, 0], [.7, 0], [.78, .12], [1.08, .5], [1.24, 1.1], [1.3, 1.6], [1.27, 1.65], [1.21, 1.6], [1.14, 1.05], [.98, .52], [.66, .2], [0, .18]]), 72), china);
    add(new THREE.LatheGeometry(V([[0, -.12], [1, -.12], [1.9, .04], [2.02, .12], [1.9, .13], [1, .02], [0, .02]]), 72), china);
    add(new THREE.TorusGeometry(1.27, .025, 12, 90), gold, 1.63).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(1.98, .02, 12, 90), gold, .12).rotation.x = Math.PI / 2;
    const handle = add(new THREE.TorusGeometry(.48, .12, 18, 48, Math.PI * 1.25), china, .95);
    handle.position.x = 1.22; handle.rotation.z = -Math.PI * .62;
    // crema painted on a canvas
    const paint = (s, draw) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const crema = paint(256, (x, s) => {
      const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
      g.addColorStop(0, '#7a3812'); g.addColorStop(.7, '#9a5620'); g.addColorStop(.9, '#d29a58'); g.addColorStop(1, '#5a2708');
      x.fillStyle = g; x.fillRect(0, 0, s, s);
      for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(240,200,140,${Math.random() * .35})`; x.beginPath(); x.arc(Math.random() * s, Math.random() * s, Math.random() * 2.4, 0, 7); x.fill(); }
    });
    const coffee = add(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ map: crema, roughness: .35 }), 1.3);
    coffee.rotation.x = -Math.PI / 2;
    const puff = paint(128, (x, s) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); });
    const smoke = Array.from({ length: 60 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#ffe0a0', transparent: true, depthWrite: false })); scene.add(m); return m; });
    let frame;
    const loop = t => {
      frame = requestAnimationFrame(loop);
      const box = host.current.closest('.pour').getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const p = Number(host.current.closest('.pour').style.getPropertyValue('--p')) || 0;
      const y = .75 + Math.min(1, p * 1.3) * .7;
      coffee.position.y = y; coffee.scale.setScalar(.92 + (y - .75) * .34);
      group.rotation.y = Math.sin(t / 2600) * .35 - .2;
      smoke.forEach((m, i) => {
        const k = (t / 5200 + i / 60) % 1;
        m.position.set(Math.sin(k * 9 + t / 900) * (.1 + k * .6) + Math.sin(i * 2.1) * .12, y + .1 + k * 2.7, 0);
        m.scale.set(.25 + k * .5, .35 + k * .55, 1);
        m.material.opacity = Math.sin(k * Math.PI) * .4;
      });
      gl.render(scene, cam);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); gl.dispose(); gl.domElement.remove(); };
  }, []);
  return <div className="cup3d" ref={host} />;
}
