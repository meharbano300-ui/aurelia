import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Golden coffee beans that drift, spin and swirl away from the mouse
export default function BeanField() {
  const host = useRef();
  useEffect(() => {
    let gl;
    try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    const el = host.current, N = 150;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.toneMapping = THREE.ACESFilmicToneMapping;
    el.append(gl.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 100); cam.position.z = 14;
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
    const sun = new THREE.DirectionalLight('#ffd9a0', 2); sun.position.set(4, 6, 8); scene.add(sun);
    const geo = new THREE.SphereGeometry(.5, 24, 16);
    const body = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#c98a3a', metalness: .6, roughness: .3 }), N);
    const crease = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#2a0f06', roughness: .8 }), N);
    scene.add(body, crease);
    const bean = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 30, y: (Math.random() - .5) * 17, z: -4 + Math.random() * 8, s: .35 + Math.random() * .6, r: Math.random() * 6, v: (Math.random() - .5) * .8, ox: 0, oy: 0 }));
    const m = new THREE.Object3D(), mouse = { x: 99, y: 99 };
    const move = e => { const b = el.getBoundingClientRect(); mouse.x = ((e.clientX - b.left) / b.width - .5) * 2; mouse.y = -((e.clientY - b.top) / b.height - .5) * 2; };
    addEventListener('pointermove', move);
    const fit = () => { gl.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix(); };
    fit(); addEventListener('resize', fit);
    let frame;
    const loop = t => {
      frame = requestAnimationFrame(loop);
      const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
      const time = t / 1000, mx = mouse.x * 11 * cam.aspect / 1.6, my = mouse.y * 6.5;
      bean.forEach((o, i) => {
        const px = o.x + Math.sin(time * .3 + i) * .6, py = ((o.y - time * .25 * o.s + 12) % 24) - 12 + Math.cos(time * .4 + i) * .4;
        const dx = px - mx, dy = py - my, d = Math.hypot(dx, dy) + .01, push = Math.max(0, 3.2 - d) / 3.2;
        o.ox += (dx / d * push * 3 - o.ox) * .08; o.oy += (dy / d * push * 3 - o.oy) * .08;
        m.position.set(px + o.ox, py + o.oy, o.z); m.rotation.set(time * o.v + o.r, time * o.v * .7, o.r + push * 2);
        m.scale.set(o.s * 1.25, o.s * .85, o.s * .65); m.updateMatrix(); body.setMatrixAt(i, m.matrix);
        m.scale.set(o.s * 1.27, o.s * .07, o.s * .5); m.updateMatrix(); crease.setMatrixAt(i, m.matrix);
      });
      body.instanceMatrix.needsUpdate = crease.instanceMatrix.needsUpdate = true;
      gl.render(scene, cam);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); removeEventListener('pointermove', move); removeEventListener('resize', fit); gl.dispose(); gl.domElement.remove(); };
  }, []);
  return <div className="beans" ref={host} aria-hidden="true" />;
}
