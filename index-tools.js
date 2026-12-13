// The search corpus is derived from the public site content. No remote requests.
const corpus = [
  ...works.map((w) => ({
    group: "Projects",
    title: w.name,
    label: w.type,
    body: w.intro,
    path: "#projects/" + w.id,
  })),
  ...posts.map((w) => ({
    group: "Blogs",
    title: w.title,
    label: w.topic,
    body: w.paragraphs.join(" "),
    path: "#blogs/" + w.id,
  })),
  ...books.map((b) => ({
    group: "Library",
    title: b.title,
    label: "Sci-Fi · " + b.author + " · " + b.year,
    body: [b.text, ...(reading[b.id] || [])].join(" "),
    path: "#library/" + b.id + "/detail",
  })),
  ...movies.map((movie) => ({
    group: "Library",
    title: movie.title,
    label: "Movies · " + movie.director + " · " + movie.year,
    body: [movie.text, movie.themes, movie.lens, movie.question].join(" "),
    path: "#library/movies/" + movie.id + "/detail",
  })),
];
const finder = el("finder"),
  query = el("query"),
  matches = el("matches");
const storageKey = "aphelion-saved-v1";
let filter = "All",
  saved = new Set(),
  noticeTimer;
try {
  const rows = JSON.parse(localStorage.getItem(storageKey) || "[]");
  saved = new Set(
    rows
      .map(migrateBlogPath)
      .filter((path) => corpus.some((c) => path === c.path)),
  );
} catch {}
function message(text) {
  clearTimeout(noticeTimer);
  el("notice").textContent = text;
  noticeTimer = setTimeout(() => (el("notice").textContent = ""), 2500);
}
function currentPath() {
  return (
    locationState.url.replace(/^#(blogs|projects)\/(.+)\/detail$/, "#$1/$2") +
    (locationState.page === "library" && !locationState.detail ? "/detail" : "")
  );
}
const icons = {
  save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  copy: '<path d="M9 14a5 5 0 0 0 7 .3l4-4a5 5 0 0 0-7-7l-2 2M15 10a5 5 0 0 0-7-.3l-4 4a5 5 0 0 0 7 7l2-2"/>',
};
function iconButton(type, label, callback) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.title = label;
  btn.setAttribute("aria-label", label);
  btn.innerHTML =
    '<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">' +
    icons[type] +
    "</svg>";
  btn.onclick = callback;
  return btn;
}
function saveButton(path) {
  const active = saved.has(path);
  const title = corpus.find((c) => c.path === path)?.title || "item";
  const button = iconButton(
    "save",
    (active ? "Remove from saved: " : "Save ") + title,
    () => {
      if (saved.has(path)) saved.delete(path);
      else saved.add(path);
      let text = saved.has(path)
        ? "Saved on this device"
        : "Removed from saved";
      try {
        localStorage.setItem(storageKey, JSON.stringify([...saved]));
      } catch {
        text = "Changes apply to this tab only";
      }
      if (finder.open) {
        renderMatches();
        query.focus();
      } else message(text);
      refreshTools();
      if (!finder.open)
        document
          .querySelector("section:not([hidden]) .tools button")
          ?.focus({ preventScroll: true });
    },
  );
  button.setAttribute("aria-pressed", String(active));
  return button;
}
async function copyUrl() {
  const url = new URL(locationState.url, location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    message("Link copied");
  } catch {
    window.prompt("Copy this address", url);
  }
}
function refreshTools() {
  const bar = document.querySelector("section:not([hidden]) .tools");
  if (bar)
    bar.replaceChildren(
      saveButton(currentPath()),
      iconButton("copy", "Copy link", copyUrl),
    );
}
const normalizeText = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
for (const name of ["All", "Projects", "Blogs", "Library", "Saved"]) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    filter = name;
    renderMatches();
    query.focus();
  };
  el("filters").append(b);
}
function renderMatches() {
  for (const b of el("filters").children)
    b.setAttribute("aria-pressed", String(b.textContent === filter));
  const terms = normalizeText(query.value).split(" ");
  const results = corpus.filter((row) => {
    if (
      filter === "Saved"
        ? !saved.has(row.path)
        : filter !== "All" && filter !== row.group
    )
      return false;
    const haystack = normalizeText(
      [row.group, row.title, row.label, row.body].join(" "),
    );
    return terms.every((t) => haystack.includes(t));
  });
  matches.replaceChildren();
  el("matchCount").textContent =
    results.length + " " + (results.length === 1 ? "result" : "results");
  for (const row of results) {
    const line = document.createElement("div"),
      a = document.createElement("a");
    const tag = document.createElement("em"),
      info = document.createElement("span"),
      label = document.createElement("small");
    tag.textContent = row.group;
    label.textContent = row.label;
    info.append(row.title, label);
    a.href = row.path.endsWith("/detail") ? row.path : row.path + "/detail";
    a.append(tag, info);
    line.append(a, saveButton(row.path));
    matches.append(line);
  }
  if (!results.length) {
    const empty = document.createElement("p");
    empty.textContent =
      filter === "Saved" && !saved.size
        ? "Use the bookmark icon to keep projects, posts, books and films here."
        : "No matches. Try another title or select All.";
    matches.append(empty);
  }
  matches.scrollTop = 0;
}
function openFinder() {
  filter = "All";
  query.value = "";
  renderMatches();
  finder.showModal();
  query.focus();
}
el("find").onclick = openFinder;
el("closeFind").onclick = () => finder.close();
finder.addEventListener("click", (e) => {
  if (e.target !== finder) return;
  const r = finder.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    finder.close();
});
query.oninput = renderMatches;
addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (
    ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
    (!finder.open &&
      e.key === "/" &&
      !e.target.closest("input,textarea,[contenteditable]"))
  ) {
    e.preventDefault();
    if (finder.open) query.focus();
    else openFinder();
    return;
  }
  if (!finder.open) return;
  if (e.key === "Escape") {
    e.preventDefault();
    finder.close();
    return;
  }
  const results = Array.from(matches.querySelectorAll("a"));
  if (!results.length) return;
  if (e.key === "Enter" && e.target === query) {
    e.preventDefault();
    results[0].click();
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const i = results.indexOf(document.activeElement);
    if (i === 0 && e.key === "ArrowUp") {
      query.focus();
      return;
    }
    results[
      i < 0
        ? e.key === "ArrowDown"
          ? 0
          : results.length - 1
        : (i + (e.key === "ArrowDown" ? 1 : -1)) % results.length
    ].focus();
  }
});
