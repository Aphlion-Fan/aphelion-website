function showJournal(page, slug, detail) {
  const isBlog = page === "blogs";
  const items = isBlog ? posts : works;
  const i = items.findIndex((row) => row.id === slug);
  const w = items[i];
  const list = el(isBlog ? "entries" : "works");
  const section = el(page);
  section.classList.toggle("detail", detail);
  const base = "#" + page + "/" + slug;
  section.querySelector(".returnLink").href = base;
  section.querySelector(".openItem").href = base + "/detail";
  if (!list.children.length)
    items.forEach((work, n) => {
      const a = document.createElement("a");
      a.href = "#" + page + "/" + work.id + "/detail";
      a.innerHTML =
        "<em>" +
        pad(n + 1) +
        "</em><span>" +
        (isBlog ? work.title : work.name) +
        "<small>" +
        (isBlog ? work.topic : work.type) +
        "</small></span><i aria-hidden=true>→</i>";
      list.append(a);
    });
  Array.from(list.children).forEach((a, j) =>
    j === i
      ? a.setAttribute("aria-current", "true")
      : a.removeAttribute("aria-current"),
  );
  document.title = (isBlog ? w.title : w.name) + " · Aphelion";
  const pager = el(isBlog ? "blogPager" : "projectPager");
  const name = isBlog ? "post" : "project";
  pager.innerHTML = `<a href="#${page}/${items[(i + items.length - 1) % items.length].id}" aria-label="Previous ${name}">←</a><span>${pad(i + 1)} / ${pad(items.length)}</span><a href="#${page}/${items[(i + 1) % items.length].id}" aria-label="Next ${name}">→</a>`;
  if (!isBlog) {
    el("workName").textContent = w.name;

    el("description").textContent = detail ? w.intro : w.preview;
    el("tryIt").textContent = w.gesture;
    el("nextProject").href = pager.lastElementChild.hash + "/detail";
    return;
  }

  el("headline").textContent = w.title;
  el("copy").replaceChildren(
    ...(detail ? w.paragraphs : [w.excerpt]).map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }),
  );
  el("previousPost").href = pager.firstElementChild.hash + "/detail";
  el("nextPost").href = pager.lastElementChild.hash + "/detail";
  drawIllustration(w.illustration);
}
function drawIllustration(i) {
  let lines = "";
  for (let row = 0; row < 26; row++) {
    let path = "";
    for (let j = 0; j <= 260; j++) {
      const u = j / 260,
        t = u * 6.283,
        r = 9 + u * 134;
      let x = u * 620,
        y = 61;
      if (i === 3)
        y +=
          (row - 12.5) * 3.1 +
          16 * Math.cos(t * 2 + row * 0.19) +
          6 * Math.sin(t * 5 + row * 0.15);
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
