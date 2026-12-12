// Monochrome pixel sprites on an 80-unit grid.
function drawCat() {
  const ctx = document.querySelector("#cat").getContext("2d");
  const ink = "#e5dccc";
  function paint(path, fill = ink) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }
  const dark = "#141311";
  const star = new Path2D(
    "M17 3L24 18L42 16L31 30L36 43L21 35L10 45L13 29L1 21L16 20Z",
  );
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.65;
  ctx.stroke(star);
  paint(
    "M25 79L26 68L29 59L25 51L26 42L31 35L28 27L32 25L33 15L36 11L41 18L44 25L52 25L63 31L67 36L72 32L74 27L80 24L79 39L75 46L72 55L72 64L77 70L79 79Z",
  );
  paint(
    "M27 78L27 68L31 59L27 52L28 44L33 36L30 29L34 26L34 16L36 14L40 19L42 26L49 27L58 30L64 35L66 40L71 36L77 27L75 38L70 45L71 52L69 61L73 69L76 78Z",
    dark,
  );
  paint("M34 26L36 18L40 24L38 22L37 29ZM68 43L77 32L72 44L72 40Z");
  paint(
    "M30 28L38 28L32 35L36 34L30 39L41 35L44 30L41 30L45 26L51 27L46 31L44 37L50 33L55 33L50 36L57 35L61 39L58 42L61 41L62 46L67 49L61 48L67 54L68 62L63 59L57 58L53 54L51 54L54 58L48 60L44 63L40 61L35 63L39 65L46 64L42 67L51 63L57 65L54 63L64 63L61 67L66 66L56 72L51 73L49 77L58 73L55 78H61L69 70L65 78H70L74 72L71 65L73 67L76 77L74 79H61L57 78L53 79L48 78L47 79H28L34 74L31 74L36 72L29 73L31 69L27 70L31 65L29 65L34 61L30 62L32 58L34 59L32 56L35 57L31 52L33 52L31 47L27 48L30 45L27 46L29 43L32 43L30 40L35 40L31 38L29 34Z",
  );
  paint(
    "M42 46L50 40L53 41L50 42L51 46L54 46L55 44L57 46L54 48L46 47L44 49ZM43 50L57 48L53 52L50 53L47 51ZM33 46L36 43L40 46L37 47L36 52L40 55L35 53ZM32 41L36 37L41 38L37 39L35 42ZM48 39L53 36L58 38L54 38ZM40 51L44 53L41 53L44 55Z",
    dark,
  );
  paint("M46 46L48 43L48 46ZM51 50L54 49L52 51ZM35 46L36 45V47Z");
  for (let i = 0; i < 128; i++) {
    const a = ((i * 23) % 46) + 29,
      b = ((i * i * 7 + i * 9) % 48) + 27;
    if ((a < 60 && b < 36) || (a > 59 && b > 39) || (b > 60 && a < 42)) {
      ctx.fillStyle = i % 3 ? ink : dark;
      ctx.fillRect(a, b, 1, 1);
    }
  }
  const data = ctx.getImageData(0, 0, 80, 80);
  for (let i = 0; i < data.data.length; i += 4) {
    let on = data.data[i] > 120;
    data.data.set(
      [
        on ? 229 : 20,
        on ? 220 : 19,
        on ? 204 : 17,
        data.data[i + 3] > 106 ? 255 : 0,
      ],
      i,
    );
  }
  ctx.putImageData(data, 0, 0);
}
drawCat();

function moon(ctx, x, y, radius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#141311";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  const seas = [
    [-20, -14, 15],
    [-6, -18, 8],
    [11, -15, 11],
    [19, -5, 9],
    [28, -13, 6],
    [-27, 3, 10],
    [-13, 3, 11],
    [6, 6, 6],
    [18, 12, 5],
    [-9, 19, 6],
    [25, 21, 5],
    [0, -31, 5],
  ];
  const step = radius / 40;
  ctx.fillStyle = "#eadfce";
  for (let j = -40; j <= 40; j++)
    for (let i = -40; i <= 40; i++) {
      const dist = Math.hypot(i, j);
      if (dist > 40) continue;
      const v = Math.sin(i * 32.13 + j * 17.23) * 12345;
      const n = v - Math.floor(v);
      const sea = seas.some(
        ([a, b, r]) =>
          Math.hypot(i - a, j - b) < r + 2 * Math.sin(i * 0.4) + n * 3,
      );
      const density =
        dist > 38
          ? 0.99
          : sea
            ? 0.11
            : 0.69 + 0.15 * Math.cos(i * 0.45 + j * 0.23) + j * 0.005;
      if (n < density)
        ctx.fillRect(
          (i - 0.45) * step,
          (j - 0.45) * step,
          step * 0.99,
          step * 0.99,
        );
    }
  ctx.restore();
}
