const classic = new URLSearchParams(location.search).has("classic");
let current;
const sky = document.querySelector("#sky"),
  dust = document.querySelector("#dust");
const c = sky.getContext("2d"),
  d = dust.getContext("2d");
const motion = document.querySelector("#motion");
const TAU = Math.PI * 2,
  { sin, cos, pow, random } = Math;
let w,
  h,
  s,
  x,
  y,
  mode = 0,
  points = [],
  time = 0,
  last = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let px = -5000,
  py = -5000,
  burst = [];
const cream = "#f0e4d4";
function scene() {
  const enhanced = !classic && !mode && !document.querySelector("#home").hidden;
  if (enhanced) {
    current ??= createCurrent();
    current.reset();
  }
  document.body.classList.toggle("enhanced", enhanced);
  burst = [];
  w = innerWidth;
  h = innerHeight;
  const portrait = w <= h,
    ratio = Math.min(devicePixelRatio, 2);
  s = portrait ? Math.min(w / 650, h / 930) : Math.min(w / 1580, h / 845);
  x = w * (portrait || mode === 3 ? 0.5 : 0.523);
  y =
    h *
    (portrait
      ? !document.querySelector("#home").hidden
        ? 0.395
        : 0.31
      : 0.493);
  if (mode === 3 && portrait) y = h * 0.405;
  for (const ctx of [c, d]) {
    const scale =
      enhanced && ctx === d
        ? Math.min(ratio, Math.sqrt(2200000 / (w * h)))
        : ratio;
    ctx.canvas.width = w * scale;
    ctx.canvas.height = h * scale;
    ctx.scale(scale, scale);
    ctx.translate(x, y);
    ctx.scale(s, s);
  }
  let seed = 1982;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(r())) * cos(TAU * r());
  const dot = (a, b, size, opacity) => {
    c.globalAlpha = opacity;
    c.fillRect(a, b, size, size);
  };
  function star(a, b, size) {
    c.save();
    c.translate(a, b);
    c.scale(size, size);
    c.globalAlpha = 0.9;
    c.fill(
      new Path2D("M0 -1 Q.12 -.1 1 0 Q.1 .12 0 1 Q-.12 .1 -1 0 Q-.1 -.12 0 -1"),
    );
    c.restore();
  }
  c.fillStyle = cream;
  for (let i = 0; i < 5800; i++) {
    let a = (r() * w - x) / s,
      b = (r() * h - y) / s;
    dot(a, b, 0.45 + pow(r(), 6) * 2, r() * 0.75 * (a < -340 ? 0.4 : 1));
  }
  if (!mode) {
    // Dust lane, bright nucleus and radial ejecta
    for (let i = 0; i < 88000; i++) {
      let b = normal() * 292 - 120,
        a = normal() * (140 + Math.abs(b) * 0.19) - b * 0.32;
      dot(a, b, 0.4 + pow(r(), 5) * 1.65, r() * (0.12 + 0.55 * r()));
    }
    for (let i = 0; i < 185; i++) {
      let t = r() * TAU,
        len = 120 + pow(r(), 2) * 525,
        start = 55 + r() * 240;
      let bright = i < 24;
      if (bright) {
        t = [
          -2.48, -2.27, -2.12, -1.72, -1.51, -1.4, -1.23, -0.99, -0.85, -0.71,
          -0.52, -0.38, 0.58, 0.92, 1.12, 1.6, 1.9, 2.2, 2.45, 2.62, 2.74, 3.61,
          4.8, 5.18,
        ][i];
        len = 190 + r() * 485;
        start = 68 + r() * 140;
        if (t === 2.62 || t === -0.71) len = 520;
      } else len = Math.max(start + 130, len);
      for (let j = 0; j < len * 3; j++) {
        let l = start + r() * (len - start),
          off = normal() * (bright ? 0.65 : 2 + l * 0.016);
        dot(
          cos(t) * l - sin(t) * off,
          sin(t) * l + cos(t) * off,
          0.4 + r(),
          r() * (bright ? 0.85 : 0.17),
        );
      }
    }
    for (let i = 0; i < 120000; i++) {
      let t = r() * TAU,
        l = pow(r(), 0.72) * (86 + normal() * 31 + 8 * sin(7 * t));
      dot(l * cos(t), l * sin(t) * 1.15, r() * 1.7 + 0.25, r() * 0.9);
    }
    // Two silhouettes fading out into the surrounding print
    function hand(path, a, b) {
      const g = c.createLinearGradient(0, 0, a, b);
      g.addColorStop(0, "#12110f");
      g.addColorStop(0.52, "#171613");
      g.addColorStop(1, "#14131100");
      c.fillStyle = g;
      c.globalAlpha = 1;
      c.fill(new Path2D(path));
    }
    // Open palm below, relaxed curled fingers above. Each digit has its own contour.
    hand(
      `M-204 109 Q-102 70 -76 49 C-62 36 -61 20 -51 12
      L-44 2 C-41 -3 -36 1 -38 8 L-44 24 Q-46 32 -36 26
      L-17 15 L-1 8 C5 5 8 10 3 14 L-12 23 L-27 34
      Q-28 36 -23 34 L-6 25 L8 21 C15 19 16 25 10 28
      L-4 34 L-23 46 Q-23 48 -19 47 L-2 40 L6 38
      C12 37 12 42 7 44 L-8 51 L-23 57 Q-24 59 -20 59
      L-5 56 C1 55 2 60 -4 62 L-30 71 Q-47 77 -59 78
      Q-81 83 -168 164Z`,
      -147,
      112,
    );
    hand(
      `M168 -144 Q91 -70 70 -62 Q51 -59 40 -50
      L21 -43 C15 -40 18 -35 24 -36 L40 -39
      Q32 -32 21 -23 L10 -14 C5 -10 8 -5 14 -8
      L30 -17 L44 -25 Q47 -25 44 -21 L36 -11 L33 4
      C32 11 39 11 41 5 L45 -6 L54 -15 Q56 -15 55 -12
      L50 -3 L50 9 C51 15 57 14 58 8 L59 0 L66 -9
      Q68 -10 67 -7 L65 1 L67 9 C69 14 74 12 74 7
      L74 0 L81 -14 Q87 -26 94 -36 L204 -92Z`,
      143,
      -106,
    );
    for (let i = 0; i < 8200; i++) {
      c.fillStyle = r() < 0.53 ? "#141311" : cream;
      dot(normal() * 74, normal() * 73, r() * 1.8, r() * 0.52);
    }
    c.fillStyle = "#171512";
    star(0, -25, 7);
    star(24, 48, 5);
    star(-65, 29, 5);
    star(-3, 74, 5);
    c.fillStyle = cream;
    for (let i = 0; i < 44; i++) {
      const a = r() * TAU,
        l = 175 + 370 * r();
      star(cos(a) * l, sin(a) * l, 2 + pow(r(), 3) * 8);
    }
    c.save();
    c.translate(36, 10);
    c.rotate(-0.34);
    c.strokeStyle = cream;
    c.globalAlpha = 0.65;
    c.lineWidth = 1.05;
    c.setLineDash([2, 4]);
    c.beginPath();
    c.ellipse(0, 0, 590, 94, 0, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 0.95;
    for (let t of [0.5, 0.66, 1.07, 2.58, 4.99, 5.9]) {
      const a = 590 * cos(t),
        b = 94 * sin(t),
        size = t === 0.5 ? 15 : t === 0.66 ? 11 : t === 1.07 ? 4 : 2.4;
      c.beginPath();
      c.arc(a, b, size, 0, TAU);
      c.fill();
      if (size > 3) {
        c.fillStyle = "#141311";
        c.beginPath();
        c.arc(a + (size > 5 ? 4 : 0), b, size - 1, 0, TAU);
        c.fill();
        c.fillStyle = cream;
      }
    }
    c.restore();
  }
  // Fine paper grain
  const grain = document.createElement("canvas");
  grain.width = grain.height = 320;
  const ctx = grain.getContext("2d"),
    im = ctx.createImageData(320, 320);
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = im.data[i + 1] = im.data[i + 2] = r() > 0.62 ? 245 : 0;
    im.data[i + 3] = pow(r(), 3) * 32;
  }
  ctx.putImageData(im, 0, 0);
  c.save();
  c.resetTransform();
  c.globalAlpha = 0.85;
  c.fillStyle = c.createPattern(grain, "repeat");
  c.fillRect(0, 0, sky.width, sky.height);
  c.restore();
  points = Array.from(
    { length: mode === 3 ? 1800 : mode ? 9500 : 2200 },
    () => [r(), r(), normal(), r()],
  );
  draw();
}
function draw() {
  d.clearRect(-x / s, -y / s, w / s, h / s);
  d.fillStyle = cream;
  const active = document.body.classList.contains("enhanced");
  if (active) current.render(d, time, px, py, w <= h);
  if (!active) {
    for (const [u, v, z, k] of points) {
      let a,
        b,
        t = u * TAU,
        L;
      if (mode === 3) {
        const angle = t + time * (0.075 + 0.03 * k),
          radius = 228 + v * 184 + z * 6;
        a = radius * cos(angle);
        b = radius * sin(angle) * 0.44 - a * 0.38 + z * 9;
        if (w <= h) {
          a *= 0.8;
          b *= 0.8;
        }
      } else if (mode === 1) {
        L = v * v * 355;
        t =
          (Math.floor(u * 4) * Math.PI) / 2 +
          L * 0.018 +
          z * 0.26 +
          (time * 30) / (L + 85);
        a = L * cos(t);
        b = L * sin(t) * 0.45 - a * 0.22 + 15 * (k - 0.5);
      } else if (mode === 2) {
        a = (u - 0.45) * 740;
        const row = Math.floor(v * 65) * 4;
        b =
          row -
          103 +
          98 * sin(a * 0.009 + row * 0.008 + time * 0.75) +
          25 * sin(a * 0.021 - time) +
          z * 1.7;
      } else {
        L = 80 + ((v * 680 + time * (4 + k * 19)) % 680);
        a = L * cos(t);
        b = L * sin(t);
      }
      const dist = Math.hypot(a - px, b - py);
      if (dist < 112) {
        const f = ((112 - dist) * 0.58) / (dist + 1);
        a += (a - px) * f;
        b += (b - py) * f;
      }
      d.globalAlpha =
        (0.54 + 0.42 * sin(time * (1 + k) + u * 91)) *
        (mode ? 1 : Math.min(1, (L - 80) / 40, (760 - L) / 140));
      const size = 0.6 + k * k * 1.9;
      d.fillRect(a, b, size, size);
    }
  }
  d.fillStyle = cream;
  burst = burst.filter((p) => time - p.t < 1.5);
  for (const p of burst) {
    const age = time - p.t;
    d.globalAlpha = 1 - age / 1.5;
    d.fillRect(p.x + p.a * Math.sqrt(age), p.y + p.b * Math.sqrt(age), 2, 2);
  }
}
function tick(now) {
  if (
    !paused &&
    now - last >= (document.body.classList.contains("enhanced") ? 15 : 30)
  ) {
    time += Math.min(0.07, (now - last) / 1000);
    last = now;
    draw();
  }
  requestAnimationFrame(tick);
}
dust.onpointermove = (e) => {
  if (!paused) {
    px = (e.clientX - x) / s;
    py = (e.clientY - y) / s;
  }
};
dust.onpointerleave = () => {
  px = py = -5000;
};
dust.onpointerdown = (e) => {
  if (paused) return;
  if (document.body.classList.contains("enhanced"))
    current.fire(time, (e.clientX - x) / s, (e.clientY - y) / s);
  for (let i = 0; i < 150; i++) {
    let t = random() * TAU,
      l = random() * 180;
    burst.push({
      x: (e.clientX - x) / s,
      y: (e.clientY - y) / s,
      a: l * cos(t),
      b: l * sin(t),
      t: time,
    });
  }
};
for (let i = -26; i <= 26; i++) {
  let bar = document.createElement("i");
  bar.style.height = 1 + random() * 32 * Math.exp(-Math.abs(i) / 6) + "px";
  bar.style.animationDelay = -random() * 2 + "s";
  motion.append(bar);
}
function label() {
  motion.classList.toggle("paused", paused);
  motion.title = paused ? "Resume particles" : "Pause particles";
  motion.setAttribute("aria-label", motion.title);
}
motion.onclick = () => {
  paused = !paused;
  last = performance.now();
  label();
};
const choices = document.querySelectorAll("[data-mode]");
function select(n) {
  mode = n;
  choices.forEach((b, i) => b.setAttribute("aria-pressed", i === mode));
  scene();
}
const projects = ["contact", "galaxy", "tide"];
choices.forEach(
  (button, i) =>
    (button.onclick = () => (location.hash = "projects/" + projects[i])),
);
function route() {
  const [page, item] = location.hash.slice(1).split("/");
  const id = ["projects", "notes", "library", "about"].includes(page)
    ? page
    : "home";
  const changed = document.body.dataset.page !== id;
  document.body.dataset.page = id;
  document
    .querySelectorAll("section")
    .forEach((el) => (el.hidden = el.id !== id));
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + id) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelector("aside").hidden = id !== "home";
  document.title =
    id === "home"
      ? "Aphelion"
      : document.querySelector("#" + id + " h1").textContent + " · Aphelion";
  if (id === "library") showBook(item);
  if (changed) document.querySelector("main").scrollTop = 0;
  const n =
    id === "library"
      ? 3
      : id === "notes"
        ? 2
        : id === "projects"
          ? projects.includes(item)
            ? projects.indexOf(item)
            : 1
          : 0;
  if (changed || n !== mode) select(n);
}
onhashchange = route;
let timer;
onresize = () => {
  clearTimeout(timer);
  timer = setTimeout(scene, 120);
};
label();
route();
requestAnimationFrame(tick);
