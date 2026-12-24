// Confetti and falling snow.
import * as T from '../lib/three.module.js';

export function confetti(scene) {
  const N = 260, m = new T.InstancedMesh(new T.PlaneGeometry(0.11, 0.07), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), N), d = new T.Object3D(), bits = Array.from({ length: N }, () => ({ life: 0 })); m.frustumCulled = false; m.visible = false; scene.add(m);
  const COL = ['#ffd23c', '#e8344e', '#35b56a', '#2b9fc4', '#ff9ec2', '#ffffff', '#8a5ad8'].map(c => new T.Color(c)); let head = 0, left = 0;
  const one = (x, y, z, vx, vy, vz, life, snowy) => { const b = bits[head]; Object.assign(b, { x, y, z, vx, vy, vz, life, s: Math.random() * 7, w: 3 + Math.random() * 6 }); m.setColorAt(head, snowy ? COL[5] : COL[head % COL.length]); head = (head + 1) % N; m.instanceColor.needsUpdate = true; m.visible = true; left = Math.max(left, life); };
  return {
    // A burst from one spot, or paper falling gently from above when "wide" is given.
    burst(at, n = 110, wide = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random(); if (wide) one(at.x + (Math.random() - 0.5) * wide, at.y + Math.random() * 2.5, at.z + (Math.random() - 0.5) * wide * 0.5, 0, -0.4, 0, 5 + Math.random() * 2); else one(at.x, at.y, at.z, Math.cos(a) * r * 2.4, 2.6 + Math.random() * 2.6, Math.sin(a) * r * 2.4, 3 + Math.random()); } },
    puff(at) { for (let i = 0; i < 16; i++) { const a = i * 0.39; one(at.x, at.y, at.z + 0.1, Math.cos(a) * 1.3, Math.sin(a) * 1.3 + 1, 0.6, 0.7, 1); } }, // a snowball lands
    step(dt, t) {
      if (left <= 0) { m.visible = false; return; } left -= dt;
      bits.forEach((b, i) => { if (b.life > 0) { b.life -= dt; b.vy = Math.max(-1.1, b.vy - 5 * dt); b.vx *= 1 - dt; b.vz *= 1 - dt; b.x += (b.vx + Math.sin(t * 2 + b.s) * 0.5) * dt; b.y += b.vy * dt; b.z += b.vz * dt; d.position.set(b.x, b.y, b.z); d.rotation.set(t * b.w + b.s, t * b.w * 0.6, b.s); d.scale.setScalar(Math.min(1, b.life * 2)); } else d.scale.setScalar(0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true;
    },
  };
}
// Snow that falls inside a box around the origin.
export function snowfall(parent, [w, h, deep], n = 260) {
  const m = new T.InstancedMesh(new T.SphereGeometry(0.04, 9, 7), new T.MeshBasicMaterial({ color: '#ffffff' }), n), d = new T.Object3D(), p = Array.from({ length: n }, () => [Math.random() * w - w / 2, Math.random() * h, Math.random() * deep - deep / 2, Math.random() * 7, 0.7 + Math.random() * 0.8]); m.frustumCulled = false; m.castShadow = false; parent.add(m);
  return (dt, t) => { p.forEach((q, i) => { q[1] -= dt * q[4]; if (q[1] < 0) q[1] = h; d.position.set(q[0] + Math.sin(t * 0.8 + q[3]) * 0.3, q[1], q[2]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
