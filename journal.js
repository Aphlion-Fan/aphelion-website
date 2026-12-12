// Each study links to the corresponding field note in both directions.
const works = [
  {
    id: "contact",
    name: "First Contact",
    type: "Light & depth",
    intro:
      "Two hands meet at the edge of a rotating disk. Light gathers in the gap and sends a wave through the surrounding stars.",
    gesture: "Click the stars to release a pulse.",
    note: "The space between",
    topic: "Composition",
    paragraphs: [
      "The smallest part of this picture does the most work. Two fingertips stop just short of each other. Cover the gap with a thumb and the gesture loses its tension.",
      "An early version drew a horizontal flare straight across the hands. It caught the knuckles and joined fingers that needed to stay separate. Turning the light through the gap gave each fingertip its outline back.",
      "The dust moves at two speeds around that fixed point. Follow a bright grain for a moment, then look back at the hands. The stillness becomes easier to see.",
    ],
  },
  {
    id: "galaxy",
    name: "Spiral Galaxy",
    type: "Orbital motion",
    intro:
      "Four arms of light wind around a bright core. Stars near the center move faster, slowly changing the shape of the disk.",
    gesture: "Drag through an arm to part the dust.",
    note: "How a spiral holds",
    topic: "Particle systems",
    paragraphs: [
      "Start with four straight lines of dots radiating from one point. Give each dot a little more rotation than its neighbor closer to the center. By the time you reach the edge, the lines have become arms.",
      "Perfect spacing makes the result look like a pinwheel. A small random angle breaks the edges. Placing more dots near the center builds a bright nucleus without drawing a separate circle.",
      "Now tilt the disk by compressing its vertical axis. A point moving at a steady pace seems to slow at the ends of its orbit. That change in apparent speed gives the flat drawing depth.",
    ],
  },
  {
    id: "tide",
    name: "Tidal Field",
    type: "Wave interference",
    intro:
      "Sixty-five lines of particles trace a moving surface. Two overlapping rhythms fold the field into crests and valleys.",
    gesture: "Sweep across a crest to open a channel.",
    note: "Drawing a tide",
    topic: "Motion studies",
    paragraphs: [
      "Draw a wave. Copy it one row down and let the copy start a fraction of a second later. Repeat until the page fills. A tiny delay between neighbors becomes a long diagonal ridge.",
      "A single rhythm produces a surface that feels mechanical. Add a shorter wave traveling the other way and a crest can build up, flatten and split into two.",
      "Watch one narrow slice of the field. The dots mostly rise and fall in place while the shape travels across the screen. The eye follows the crest instead of the individual points.",
    ],
  },
];
function showJournal(page, slug) {
  const notes = page === "notes";
  const index = works.findIndex((w) => w.id === slug);
  const i = index < 0 ? (notes ? 0 : 1) : index;
  const w = works[i];
  const list = el(notes ? "entries" : "works");
  if (!list.children.length)
    works.forEach((work, n) => {
      const a = document.createElement("a");
      a.href = "#" + page + "/" + work.id;
      a.innerHTML =
        "<em>" +
        pad(n + 1) +
        "</em><span>" +
        (notes ? work.note : work.name) +
        "<small>" +
        (notes ? work.topic : work.type) +
        "</small></span><i>↗</i>";
      list.append(a);
    });
  Array.from(list.children).forEach((a, j) =>
    j === i
      ? a.setAttribute("aria-current", "true")
      : a.removeAttribute("aria-current"),
  );
  document.title = (notes ? w.note : w.name) + " · Aphelion";
  const pager = el(notes ? "notePager" : "projectPager");
  const name = notes ? "note" : "project";
  pager.innerHTML = `<a href="#${page}/${works[(i + works.length - 1) % works.length].id}" aria-label="Previous ${name}">←</a><span>${pad(i + 1)} / ${pad(works.length)}</span><a href="#${page}/${works[(i + 1) % works.length].id}" aria-label="Next ${name}">→</a>`;
  if (!notes) {
    el("workName").textContent = w.name;
    el("medium").textContent = "Study " + pad(i + 1) + " / Canvas 2D";
    el("description").textContent = w.intro;
    el("tryIt").textContent = w.gesture;
    el("related").href = "#notes/" + w.id;
    el("related").textContent = "Read field note ↗";
    return;
  }
  el("topic").textContent = "Entry " + pad(i + 1) + " / " + w.topic;
  el("headline").textContent = w.note;
  el("copy").replaceChildren(
    ...w.paragraphs.map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }),
  );
  el("study").href = "#projects/" + w.id;
  el("study").textContent = "View " + w.name + " ↗";
  el("nextNote").href = "#notes/" + works[(i + 1) % works.length].id;
  document.querySelector(".essay").scrollTop = 0;
  let lines = "";
  for (let row = 0; row < 26; row++) {
    let path = "";
    for (let j = 0; j <= 260; j++) {
      const u = j / 260,
        t = u * 6.283,
        r = 9 + u * 134;
      let x = u * 620,
        y = 61;
      if (i === 2)
        y +=
          Math.sin(u * 12 + row * 0.11) * 26 +
          Math.sin(u * 23) * 9 +
          (row - 13) * 2;
      if (i === 0)
        y +=
          (row - 12.5) * 4.4 * (1 - Math.exp(-(((x - 310) / 105) ** 2))) +
          Math.sin(t * 2) * 5;
      if (i === 1) {
        const angle = t * 1.55 + row * 1.571 + row * 0.041;
        x = 310 + 2 * r * Math.cos(angle);
        y = 61 + r * 0.47 * Math.sin(angle) - 0.07 * (x - 310);
      }
      path += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    lines += '<path d="' + path + '" opacity="' + (0.28 + row * 0.021) + '"/>';
  }
  el("diagram").innerHTML = lines;
}
