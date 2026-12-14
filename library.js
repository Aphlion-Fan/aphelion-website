// Sample shelf. Each record supplies its own route and cover palette.
const books = [
  {
    id: "dune",
    title: "Dune",
    author: "Frank Herbert",
    year: 1965,
    color: "#e88f4b",
    text: "On Arrakis, water is measured in drops and spice makes interstellar travel possible. Paul Atreides arrives as the heir to a planet his family can barely hold.",
  },
  {
    id: "solaris",
    title: "Solaris",
    author: "Stanisław Lem",
    year: 1961,
    color: "#63b8c6",
    text: "A psychologist arrives at a research station above a living ocean. Soon he finds someone from his past waiting in his room.",
  },
  {
    id: "foundation",
    title: "Foundation",
    author: "Isaac Asimov",
    year: 1951,
    color: "#8e99ee",
    text: "A mathematician predicts the fall of a galactic empire. At the far edge of the galaxy, a settlement of scholars sets out to shorten the dark age to come.",
  },
  {
    id: "three-body",
    title: "The Three-Body Problem",
    author: "Liu Cixin",
    year: 2008,
    color: "#d6775f",
    text: "A secret radio transmission leaves Earth. Decades later, a physicist enters a virtual world where three suns make every sunrise a gamble.",
  },
  {
    id: "left-hand",
    title: "The Left Hand of Darkness",
    author: "Ursula K. Le Guin",
    year: 1969,
    color: "#9bbfd9",
    text: "An envoy travels to the frozen world of Gethen. A journey across the ice forces him to reconsider what he knows about loyalty, gender and trust.",
  },
];
const movies = [
  {
    id: "odyssey",
    title: "The Odyssey",
    director: "Christopher Nolan",
    year: 2026,
    text: "The war at Troy is over. Between Odysseus and his home on Ithaca lie ten years at sea.",
    panorama: "odyssey.webp",
    poster: "ithaca.webp",
    posterAlt: "A terracotta portrait of Odysseus framed by a Greek key pattern, with a horse and ship beside him.",
    color: "#ffa17c",
    themes: "Homer  /  Memory  /  Homecoming",
    lens: "The crest of the helmet breaks through the border. The ship barely fits in the corner. Follow the line of his gaze past the horse of Troy and down to that small square of sail. A whole voyage waits at the edge of the portrait.",
    question: "Which version of Odysseus is Penelope waiting for?",
  },
  {
    id: "interstellar",
    title: "Interstellar",
    director: "Christopher Nolan",
    year: 2014,
    text: "Cooper leaves his daughter Murph on a failing Earth to search for a new home. On one distant planet, an hour costs them seven years apart.",
    panorama: "interstellar.webp",
    poster: "interstellar-poster.webp",
    posterAlt: "A space helmet outlined in silver above the faint silhouette of the Endurance.",
    color: "#a8d8e9",
    themes: "Time dilation  /  Parenthood  /  Distance",
    lens: "A fine white line picks out every joint of the helmet, then stops at the visor. We can trace the machinery in exquisite detail, yet we can’t see the face behind the glass. For Murph, a message from her father would mean more than a map of the stars.",
    question: "What would you say in a message that might reach your child as an adult?",
  },
  {
    id: "oppenheimer",
    title: "Oppenheimer",
    director: "Christopher Nolan",
    year: 2023,
    text: "In 1954, J. Robert Oppenheimer sits before a security board. As he answers its questions, the film returns to the choices he made at Los Alamos.",
    panorama: "oppenheimer.webp",
    poster: "oppenheimer-poster.webp",
    posterAlt: "A black-and-white portrait of Oppenheimer with half his face visible through the words “Can you hear the music?”",
    color: "#d3d5d9",
    themes: "Sound  /  Memory  /  Responsibility",
    lens: "The word “HEAR” sits level with Oppenheimer’s eye. Read down the left side and his face comes into view one letter at a time. The question mark hangs on its own, long after the music has stopped.",
    question: "When the applause turns into the sound of stamping feet, whose fear do we hear?",
  },
  {
    id: "constantine",
    title: "Constantine",
    director: "Francis Lawrence",
    year: 2005,
    text: "When a Los Angeles detective asks John Constantine to investigate her twin sister’s death, the exorcist takes her into a city of angels and demons hidden in plain sight.",
    panorama: "constantine.webp",
    poster: "constantine-poster.webp",
    posterAlt: "Constantine bows his head as a column of golden light reveals screaming faces in the smoke.",
    color: "#d9bd82",
    themes: "Faith  /  Sacrifice  /  Redemption",
    lens: "Follow the thin line of smoke up from the bottom of the poster. It curls past a row of open mouths before it reaches Constantine’s lips. His is the only face in the light that stays silent.",
    question: "If Constantine knew he could never earn his way into heaven, who would he still risk his life to save?",
  },
];
const el = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const link = (i) => "#library/" + books[(i + books.length) % books.length].id;
books.forEach((book, i) => {
  const a = document.createElement("a");
  a.href = link(i);
  const number = document.createElement("em");
  number.textContent = pad(i + 1);
  a.append(number, book.title);
  el("shelf").append(a);
});
// Keep the return link to Sci-Fi intact when a movie is refreshed.
const lastBookKey = "aphelion-last-book";
let bookIndex = 0;
try {
  const lastBook = sessionStorage.getItem(lastBookKey);
  bookIndex = Math.max(0, books.findIndex((book) => book.id === lastBook));
} catch {}
function showLibrary({ group, index, detail, url }) {
  const film = group.items === movies;
  const library = el("library");
  library.classList.toggle("movies", film);
  library.classList.toggle("detail", detail);
  el("fictionLink").href = film ? link(bookIndex) : link(index);
  el("fictionLink").setAttribute("aria-current", film ? "false" : "page");
  el("moviesLink").setAttribute("aria-current", film ? "page" : "false");
  el("shelf").hidden = film;
  library.querySelector(".exhibit").hidden = film;
  library.querySelector(".browse").hidden = group.items.length < 2;
  el("prev").href = stepUrl(-1);
  el("next").href = stepUrl(1);
  el("prev").setAttribute("aria-label", film ? "Previous film" : "Previous book");
  el("next").setAttribute("aria-label", film ? "Next film" : "Next book");
  el("counter").textContent = pad(index + 1) + "  /  " + pad(group.items.length);
  el("filmFrame").hidden = !film;
  el("backShelf").hidden = !detail;
  el("backShelf").textContent = film ? "← Movies" : "← Library";
  el("backShelf").href = url.replace(/\/detail$/, "");
  el("reading").hidden = !detail;
  el("openBook").hidden = detail;
  el("openBook").href = el("backShelf").hash + "/detail";
  el("openBook").textContent = film ? "Film details ↗" : "Book details ↗";
  el("lensLabel").textContent = film ? "Poster notes" : "Reading lens";
  if (!film) return showBook(index, detail);

  const movie = movies[index];
  document.title = movie.title + " · Movies · Aphelion";
  library.style.setProperty("--accent", movie.color);
  const frame = el("filmFrame");
  if (detail) frame.removeAttribute("href");
  else frame.href = el("openBook").href;
  const art = frame.querySelector("img");
  art.src = detail ? movie.poster : movie.panorama;
  art.alt = detail ? movie.posterAlt : "Open " + movie.title;
  el("folio").textContent = "Film " + pad(index + 1) + "  /  " + movie.year;
  el("bookTitle").textContent = movie.title;
  el("credit").textContent = "Directed by " + movie.director;
  el("abstract").textContent = movie.text;
  el("themes").textContent = movie.themes;
  el("lens").textContent = movie.lens;
  el("question").textContent = movie.question;
}
function showBook(index, detail) {
  bookIndex = index;
  const book = books[bookIndex];
  try {
    sessionStorage.setItem(lastBookKey, book.id);
  } catch {}
  document.title = book.title + " · Library · Aphelion";
  el("library").style.setProperty("--accent", book.color);
  el("bookTitle").textContent = book.title;
  el("credit").textContent = book.author;
  el("folio").textContent = "First edition  /  " + book.year;
  el("abstract").textContent = book.text;
  el("jacket").href = detail ? link(bookIndex) : el("openBook").href;
  el("jacket").setAttribute(
    "aria-label",
    detail ? "Back to library" : "Open " + book.title,
  );
  const [tags, lens, question] = reading[book.id] || [
    "Science fiction",
    book.text,
    "What stays with you after the last page?",
  ];
  el("themes").textContent = tags;
  el("lens").textContent = lens;
  el("question").textContent = question;
  Array.from(el("shelf").children).forEach((a, i) =>
    i === bookIndex
      ? a.setAttribute("aria-current", "true")
      : a.removeAttribute("aria-current"),
  );
  paintCover(book);
  if (!paused && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    el("cover").animate(
      [
        { opacity: 0.35, transform: "translateX(9px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 350 },
    );
}
// The grain texture is static. Reuse the last few jackets during browsing.
const jackets = new Map();
function paintCover(book) {
  const g = el("cover").getContext("2d");
  if (jackets.has(book.id)) {
    g.drawImage(jackets.get(book.id), 0, 0);
    return;
  }
  let seed = book.year;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { color, id } = book;
  const bg = g.createLinearGradient(0, 20, 0, 920);
  bg.addColorStop(0, "#0b0d14");
  bg.addColorStop(0.37, "#16191c");
  bg.addColorStop(0.71, color);
  bg.addColorStop(1, "#161319");
  g.fillStyle = bg;
  g.fillRect(0, 0, 640, 940);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = "rgba(255,244,214," + r() * 0.75 + ")";
    g.fillRect(640 * r(), r() * 635, 2 * r(), 2);
  }
  function sun(a, b, size) {
    const light = g.createLinearGradient(0, b - size, 0, b + size);
    light.addColorStop(0, "#fff4cb");
    light.addColorStop(1, color);
    g.fillStyle = light;
    g.beginPath();
    g.arc(a, b, size, 0, Math.PI * 2);
    g.fill();
  }
  sun(345, 493, id === "three-body" ? 93 : 174);
  if (id === "three-body") {
    sun(156, 378, 49);
    sun(517, 328, 28);
  }
  if (id === "solaris") {
    g.fillStyle = "#101a22";
    g.beginPath();
    g.arc(318, 520, 154, 0, Math.PI * 2);
    g.fill();
  }
  g.lineWidth = 1.3;
  g.strokeStyle = "#ffebc9ad";
  for (const radius of [215, 222, 269]) {
    g.beginPath();
    g.ellipse(345, 493, radius, radius * 0.95, -0.45, 0, Math.PI * 2);
    g.stroke();
  }
  for (let j = 0; j < 7; j++) {
    g.fillStyle = [
      "#22223170",
      "#19192691",
      "#151721a6",
      "#10111ab5",
      "#12111be0",
      "#0c0b11",
      "#09090d",
    ][j];
    g.beginPath();
    g.moveTo(0, 940);
    for (let i = 0; i <= 640; i++) {
      let height =
        615 +
        j * 38 +
        60 * Math.sin(i * 0.007 + j * 2.4) +
        23 * Math.cos(i * 0.013 + j);
      if (id === "left-hand")
        height -= 100 * Math.abs(Math.sin(i * 0.019 + j)) + r() * 13;
      if (id === "foundation")
        height -= Math.floor(Math.sin(Math.floor(i / 22) * 35 + j) * 4) * 28;
      if (id === "solaris")
        height = 590 + j * 43 + Math.sin(i * 0.016 + j) * 13 + r() * 5;
      g.lineTo(i, height);
    }
    g.lineTo(640, 940);
    g.fill();
  }
  if (id === "dune") {
    g.fillStyle = "#0e0c12";
    g.beginPath();
    g.arc(365, 667, 5, 0, Math.PI * 2);
    g.fill();
    g.fill(new Path2D("M361 671L350 706H375L369 671Z"));
  }
  g.fillStyle = "#ffefd6";
  g.textAlign = "center";
  g.font = "20px Telemetry, monospace";
  g.fillText("A P H E L I O N     /     " + book.year, 332, 63);
  const lines =
    book.title.length < 14
      ? [book.title]
      : book.title.split(/ (?=Problem|of Darkness)/);
  g.font = (lines.length > 1 ? "61" : "90") + "px Space, sans-serif";
  lines.forEach((line, i) =>
    g.fillText(
      line.toUpperCase(),
      332,
      lines.length === 1 ? 189 : 149 + i * 68,
      544,
    ),
  );
  g.font = "31px Space, sans-serif";
  g.fillText(book.author.toUpperCase(), 332, 880, 520);
  for (let i = 0; i < 57000; i++) {
    g.fillStyle = r() > 0.5 ? "#ffeccc21" : "#09090735";
    g.fillRect(r() * 640, r() * 940, 1.6, 1.6);
  }
  if (document.fonts.status === "loaded") {
    const canvas = document.createElement("canvas");
    canvas.width = g.canvas.width;
    canvas.height = g.canvas.height;
    canvas.getContext("2d").drawImage(g.canvas, 0, 0);
    if (jackets.size >= 5) jackets.delete(jackets.keys().next().value);
    jackets.set(book.id, canvas);
  }
}
function clock() {
  el("clock").textContent = new Date().toISOString().slice(11, 19) + " UTC";
}
clock();
setInterval(clock, 1000);
// Orthographic illumination across a textured lunar disk.
const lunar = document.querySelector(".phases").getContext("2d");
for (let n = -3; n <= 3; n++) {
  const a = n * 0.855,
    rad = n === 0 ? 36 : 28;
  const center = 360 + n * 107;
  lunar.beginPath();
  lunar.arc(center, 50, rad + 0.5, 0, 2 * Math.PI);
  lunar.strokeStyle = "#eadcc580";
  lunar.lineWidth = 1.6;
  lunar.stroke();
  for (let j = -rad; j <= rad; j++)
    for (let i = -rad; i <= rad; i++) {
      const z = Math.sqrt(rad * rad - i * i - j * j);
      if (!Number.isFinite(z)) continue;
      const incidence = (z * Math.cos(a) - i * Math.sin(a)) / rad;
      const relief =
        0.92 +
        0.055 * Math.sin(i * 0.33 + j * 0.18) +
        0.04 * Math.cos(j * 0.48 - i * 0.32) +
        Math.random() * 0.1;
      const l =
        incidence > 0 ? (0.48 + 0.53 * Math.sqrt(incidence)) * relief : 0.105;
      lunar.fillStyle = "rgb(" + [255 * l, 235 * l, 205 * l].join(",") + ")";
      lunar.fillRect(center + i, 50 + j, 1, 1);
    }
}

const reading = {
  dune: [
    "Ecology  /  Power  /  Prophecy",
    "Follow the water. A shared cup, a sealed suit and a tear all put a price on acts that would pass unnoticed elsewhere. Those small exchanges tell us who belongs on Arrakis long before a battle does.",
    "Who controls a desert when every breath costs water?",
  ],
  solaris: [
    "Memory  /  Contact  /  Grief",
    "The station is full of instruments built to measure an ocean. Yet the most unsettling evidence arrives in a form the scientists already know intimately. Notice how often a question about the planet turns into a confession.",
    "Could we recognize an answer we never wanted to hear?",
  ],
  foundation: [
    "Prediction  /  History  /  Empire",
    "Watch what changes hands between crises. Technical knowledge becomes a religious mystery, then a commodity. The time jumps let us see how easily a tool for survival hardens into an institution.",
    "What disappears when history is told at the scale of centuries?",
  ],
  "three-body": [
    "Contact  /  Chaos  /  Trust",
    "The game compresses a civilization into the interval between two catastrophes. Each attempt to predict the sky begins with a new model of reality. Read those failures alongside the human urge to send a message into space.",
    "How much would you need to know before sending a reply?",
  ],
  "left-hand": [
    "Identity  /  Winter  /  Diplomacy",
    "Reports, myths and personal journals give competing accounts of the same world. On the ice the scale narrows to two people, their supplies and the distance they can travel before dark.",
    "When does an observer become a companion?",
  ],
};
const inDetail = () => el("library").classList.contains("detail");
let touchTap = false;
let drag = null,
  ignoreClick = false;
const jacket = el("jacket");
jacket.onpointerdown = (e) => {
  ignoreClick = false;
  touchTap = false;
  if (inDetail() || !e.isPrimary || e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY };
  jacket.setPointerCapture(e.pointerId);
};
jacket.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 8) {
    ignoreClick = true;
    jacket.style.translate = Math.max(-55, Math.min(55, dx * 0.45)) + "px 0";
  }
};
jacket.onpointerup = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) {
    ignoreClick = true;
    step(-Math.sign(dx));
  } else if (
    e.pointerType === "touch" &&
    !ignoreClick &&
    Math.hypot(dx, e.clientY - drag.y) < 9
  ) {
    touchTap = true;
  }
  drag = null;
  jacket.style.translate = "";
};
// A fresh tap during the jacket's return transition can lose its synthetic
// click. Handle it on touchend and suppress only this tap's default click.
jacket.addEventListener(
  "touchend",
  (e) => {
    if (!touchTap || e.touches.length || !e.cancelable) return;
    touchTap = false;
    e.preventDefault();
    navigate(jacket.hash);
  },
  { passive: false },
);
jacket.onpointercancel = () => {
  touchTap = false;
  drag = null;
  jacket.style.translate = "";
};
jacket.onclick = (e) => {
  if (ignoreClick && e.detail) e.preventDefault();
  ignoreClick = false;
};
