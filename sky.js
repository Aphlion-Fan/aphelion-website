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
// Keep just the expensive hand-and-nebula print for the last viewport.
let printCache;
function scene() {
  const enhanced =
    !classic &&
    !mode &&
    ["home", "about", "projects"].includes(document.body.dataset.page);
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
  if (document.body.dataset.page === "projects" && portrait) {
    y = h * 0.34;
    s = Math.min(s, h / 1480);
  }
  if (
    document.body.dataset.page === "projects" &&
    el("projects").classList.contains("detail")
  ) {
    if (portrait) {
      y = h * 0.276;
    } else {
      x = w * (w <= 860 ? 0.275 : 0.365);
      s *= w <= 860 ? 0.95 : 1.14;
    }
  }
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
  const key = [w, h, ratio, x, y, s].join("/");
  if (!mode && printCache?.key === key) {
    c.save();
    c.resetTransform();
    c.drawImage(printCache.image, 0, 0);
    c.restore();
    seed = printCache.seed;
  } else {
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
        new Path2D(
          "M0 -1 Q.12 -.1 1 0 Q.1 .12 0 1 Q-.12 .1 -1 0 Q-.1 -.12 0 -1",
        ),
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
            -0.52, -0.38, 0.58, 0.92, 1.12, 1.6, 1.9, 2.2, 2.45, 2.62, 2.74,
            3.61, 4.8, 5.18,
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
      // Both gestures share one anchor at the bright point between the fingertips.
      c.save();
      c.translate(8, -1);
      c.scale(0.41, 0.41);
      c.translate(-364, -651);
      c.globalAlpha = 1;
      const skin = c.createLinearGradient(0, 0, 736, 0);
      for (const [stop, tone] of [
        [0, "#14131200"],
        [0.18, "#171210e0"],
        [0.34, "#191510"],
        [0.48, "#362519"],
        [0.52, "#362519"],
        [0.66, "#191510"],
        [0.82, "#171210e0"],
        [1, "#14131200"],
      ])
        skin.addColorStop(stop, tone);
      const rim = c.createLinearGradient(0, 0, 736, 0);
      for (const [stop, alpha] of [
        [0, 0],
        [0.2, 0.12],
        [0.5, 0.62],
        [0.8, 0.12],
        [1, 0],
      ])
        rim.addColorStop(stop, `rgba(244,200,139,${alpha})`);
      function contour(path, fill = skin, edge = rim, width = 1.6) {
        const shape = new Path2D(path);
        c.fillStyle = fill;
        c.fill(shape);
        c.lineWidth = width;
        c.strokeStyle = edge;
        c.stroke(shape);
      }
      // Far fingers sit behind the thumb and the bent index.
      contour(
        `M194 548 Q224 549 250 554 Q266 557 276 581
      L303 604 Q318 628 320 651 L326 685 Q330 695 320 693
      Q313 692 309 681 L301 661 L288 633 L263 624 L267 655
      Q264 666 258 674 L248 688 Q239 695 236 685 L243 658
      L244 617 L208 619Z`,
        "#171516",
      );
      contour(
        `M265 603 L290 616 Q302 626 302 648 L305 667
      Q303 678 308 688 Q305 697 297 691 Q292 688 294 671
      L286 650 Q275 645 265 627Z`,
        "#231b17",
      );
      contour(`M0 568 Q21 556 57 552 Q68 548 80 539
      Q105 526 117 526 Q163 529 188 544 L242 561
      Q262 566 277 581 Q303 589 320 600 L341 631
      Q351 644 356 658 Q346 663 338 652 L326 636
      Q314 632 306 615 Q286 615 270 605 Q258 614 244 602
      Q221 611 210 594 Q214 619 237 636 L264 659
      Q277 675 266 684 Q258 690 246 676 L218 652
      Q206 643 192 640 Q143 632 132 600
      Q105 604 80 633 Q39 672 0 685Z`);
      contour(
        "M112 539 Q145 526 182 551 Q199 560 231 565 L272 582 Q222 573 193 575 Q152 570 112 539Z",
        "#b4865529",
        "transparent",
      );
      contour(
        "M203 590 Q211 616 227 632 L249 654 Q211 628 203 590M152 592 Q169 624 183 633 Q162 624 152 592M250 662 Q264 665 266 679 Q254 679 250 662",
        "#ad876344",
        "transparent",
      );

      // Right hand, straight index and three progressively shorter curled fingers.
      contour(
        `M474 659 Q485 675 462 693 Q455 702 459 716
      L458 747 L460 762 Q466 775 476 764 L478 748
      L482 725 L502 706 L518 685Z`,
        "#231b18",
      );
      contour(
        `M516 685 L520 706 Q518 715 505 724 L496 743
      Q495 763 490 768 Q479 773 476 761 L478 739 L484 720 L493 698Z`,
        "#1d1816",
      );
      contour(
        `M529 700 Q517 721 515 738 L517 755
      Q526 772 536 760 L539 735 L550 712Z`,
        "#211915",
      );
      contour(`M736 585 L668 588 Q655 594 631 596 Q615 598 599 606
      Q583 603 565 609 Q551 613 534 614 L508 625
      Q483 624 469 630 Q437 619 410 631 Q389 631 375 641
      Q368 650 385 653 Q396 655 408 650 Q419 653 435 646
      Q446 653 469 655 Q474 664 492 665 Q482 681 460 688
      Q446 694 451 704 Q458 716 477 709 L505 695 L518 692
      Q522 709 537 711 Q557 725 571 716 Q593 713 632 680
      Q652 677 673 686 Q704 696 736 697Z`);
      contour(
        "M467 633 Q472 650 491 663 Q475 661 467 633M485 634 Q495 649 518 648 Q509 656 505 663 Q490 656 485 634M519 689 Q565 665 590 649 Q580 679 547 683 Q534 686 553 707Z",
        "#ac82553e",
        "transparent",
      );
      contour(
        "M452 698 Q458 689 468 692 L475 703 Q455 714 452 698M508 672 Q534 635 566 632 L537 654Z",
        "#f7c99433",
        "transparent",
      );
      c.restore();
      for (let i = 0; i < 8200; i++) {
        c.fillStyle = r() < 0.53 ? "#141311" : cream;
        dot(normal() * 74, normal() * 73, r() * 1.8, r() * 0.52);
      }
      c.fillStyle = "#171512";
      star(0, -25, 7);
      star(24, 48, 5);
      star(-68, 42, 5);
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
    if (!mode && sky.width * sky.height <= 6000000) {
      const image = document.createElement("canvas");
      image.width = sky.width;
      image.height = sky.height;
      image.getContext("2d").drawImage(sky, 0, 0);
      printCache = { key, image, seed };
    }
  }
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
    !finder.open &&
    window.scrollY < innerHeight &&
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
let timer;
onresize = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    scene();
    alignSelection();
  }, 120);
};
label();
renderRoute();
requestAnimationFrame(tick);
document.fonts.ready.then(() => {
  jackets.clear();
  alignSelection();
  if (!el("library").hidden && el("filmFrame").hidden) paintCover(books[bookIndex]);
});
