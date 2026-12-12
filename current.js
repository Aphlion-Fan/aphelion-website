// Build two independently rotating dust layers, then project them onto a tilted plane.
function createCurrent() {
  let seed = 1917;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tau = Math.PI * 2;
  const particles = Array.from({ length: 1450 }, () => [
    rand(),
    rand(),
    rand(),
    rand(),
  ]);
  function disk(layer) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 1200;
    const ctx = tile.getContext("2d");
    ctx.translate(600, 600);
    for (let arm = 0; arm < 48; arm++) {
      const phase = rand() * tau,
        radius = 105 + rand() ** 2 * 160;
      const width = 1 + rand() ** 3 * 25;
      ctx.fillStyle = layer ? "#a3d7fa" : rand() < 0.4 ? "#ffe8bf" : "#ff9846";
      for (let j = 0; j < 2600; j++) {
        const u = rand(),
          a = phase + u * 3.9;
        const r =
          radius * (1 + u * 1.24) + width * (rand() + rand() - 1) * (1 + u);
        const size = 0.5 + rand() ** 5 * 2;
        ctx.globalAlpha = Math.sin(u * Math.PI) ** 2 * rand() * 0.72;
        ctx.fillRect(r * Math.cos(a), r * Math.sin(a), size, size);
      }
    }
    return tile;
  }
  const gold = disk(0),
    ice = disk(1);
  let dx = 0,
    dy = 0,
    trigger = -10,
    ox = 0,
    oy = 0;
  function glow(ctx, x, y, r, color, opacity, aspect = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, aspect);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    ctx.globalAlpha = opacity;
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  function render(ctx, t, mx, my, small) {
    const { sin, cos, exp } = Math;
    dx += ((mx === -5000 ? 0 : Math.tanh(mx / 410)) - dx) * 0.065;
    dy += ((my === -5000 ? 0 : Math.tanh(my / 310)) - dy) * 0.065;
    const age = t - trigger;
    const wave = Math.max(0, age - 0.28);
    const pulse = wave * 5 * exp(1 - wave * 5);
    const pull = age < 0.28 ? sin((age / 0.28) * Math.PI) : 0;
    const launch = exp(-t * 1.8);
    const breath = 0.5 + 0.5 * sin(t * 1.5);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(8, -1);
    ctx.save();
    ctx.rotate(-0.55 + dx * 0.105 + sin(t * 0.32) * 0.065);
    const zoom = 1 - pull * 0.18 + pulse * 0.22 + launch * 0.35;
    ctx.scale(zoom, zoom);
    glow(ctx, 0, 0, 440, "#f3752f", 0.21 + 0.09 * breath, 0.51);
    glow(ctx, -245, 0, 273, "#418cdc", 0.23, 0.36);
    glow(ctx, 200, 0, 273, "#ff9041", 0.23, 0.43);
    ctx.scale(1, 0.53 + 0.085 * sin(0.58 * t) + dy * 0.12);
    ctx.save();
    ctx.rotate(t * 0.18 + dx * 0.1);
    ctx.globalAlpha = 0.83;
    ctx.drawImage(gold, -570, -570, 1140, 1140);
    ctx.restore();
    // Broken streams of illuminated dust trace the orbital motion.
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.4 + t * (0.32 + (i % 4) * 0.064);
      const radius = 141 + i * 13;
      const trail = ctx.createLinearGradient(
        radius * cos(angle - 0.78),
        radius * sin(angle - 0.78),
        radius * cos(angle),
        radius * sin(angle),
      );
      const tint = i % 3 ? "#ffb668" : "#92cdff";
      trail.addColorStop(0, tint + "00");
      trail.addColorStop(0.92, tint);
      trail.addColorStop(1, "#fff7d4");
      ctx.strokeStyle = trail;
      ctx.globalAlpha = 0.54 + 0.34 * sin(i + t * 1.8);
      ctx.lineWidth = i % 3 ? 0.95 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, angle - 0.78, angle);
      ctx.stroke();
      glow(ctx, radius * cos(angle), radius * sin(angle), 10, tint, 0.6);
    }
    ctx.rotate(t * 0.09 + 1.2);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(ice, -680, -680, 1360, 1360);
    ctx.restore();
    // Keep the fingertips legible inside the rotating dust.
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    glow(ctx, 0, 0, 115, "#000000", 1);
    ctx.restore();
    ctx.save();
    ctx.rotate(1.24);
    glow(ctx, 0, 0, 18, "#ffbc58", 0.29 + 0.2 * breath);
    glow(ctx, 0, 0, 108, "#ffbc68", 0.32 + 0.2 * breath, 0.021);
    glow(ctx, 0, 0, 48, "#fffce3", 0.82, 0.021);
    glow(ctx, 0, 0, 44, "#ffba65", 0.54, 0.046);
    glow(ctx, 0, 0, 7, "#ffffff", 1);
    ctx.restore();
    if (age < 2) {
      glow(ctx, ox - 8, oy + 1, 115, "#ffb254", 0.65 * exp(-age * 4));
      glow(ctx, 0, 0, 330, "#ffad58", pulse * 0.42);
    }
    // Perspective flight with a moving front of accelerated particles.
    const max = small ? 730 : particles.length;
    for (let i = 0; i < max; i++) {
      const [u, v, k, z] = particles[i];
      const f = (v + t * (0.051 + k * 0.072)) % 1;
      const depth = f * f,
        theta = u * tau + 0.14 * f + 0.05 * sin(t * 0.65 + u * 8);
      const vx = cos(theta),
        vy = sin(theta);
      const radius = 75 + depth * 920;
      const shock = age < 2 ? exp(-(((radius - wave * 780) / 118) ** 2)) : 0;
      const speed = shock + launch * 0.66 + pulse * 0.47;
      const r = radius * (1 - 0.18 * pull) + speed * 100;
      const a = r * vx - dx * depth * 65,
        b = r * vy - dy * depth * 56;
      if (Math.abs(a) > (small ? 410 : 1100) || Math.abs(b) > 900) continue;
      const near = Math.max(0, 1 - Math.hypot(a - mx, b - my) / 138);
      const X = a - (b - my) * near * 1.15,
        Y = b + (a - mx) * near * 1.15;
      const size = 0.55 + z * z * 2.35 * depth;
      ctx.globalAlpha = Math.min(
        1,
        (0.46 + 0.36 * sin(t * 2 + v * 88) + speed + near) *
          Math.min(1, f * 5, (1 - f) * 7),
      );
      ctx.fillStyle = i % 4 ? "#ffe3b6" : "#aecfff";
      ctx.fillRect(X, Y, size, size);
      if (z > 0.91 || speed > 0.12 || near > 0.2) {
        const length = (speed * 156 + near * 25 + z * 9) * (0.1 + depth) * k;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 0.42 + z * 0.62;
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(X - vx * length, Y - vy * length);
        ctx.stroke();
      }
      if (z > 0.975 && depth > 0.12)
        glow(ctx, X, Y, size * 6, "#ffa552", ctx.globalAlpha * 0.42);
    }
    ctx.restore();
  }
  return {
    render,
    reset() {
      dx = dy = 0;
      trigger = -10;
    },
    fire(t, x, y) {
      if (t - trigger > 0.55) {
        trigger = t;
        ox = x;
        oy = y;
      }
    },
  };
}
