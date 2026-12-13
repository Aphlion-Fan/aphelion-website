// Hash links are real destinations, including when opened in a new tab.
const mainPane = document.querySelector("main");
const routes = {
  projects: { items: works, start: 1 },
  blogs: { items: posts, start: 0 },
  library: { items: books, start: 0 },
};
const cinema = { items: movies, start: 0, path: "#library/movies" };
let locationState;
function resolveRoute(hash) {
  const [name, first, second, third] = migrateBlogPath(hash).slice(1).split("/");
  const film = name === "library" && first === "movies";
  const [slug, view] = film ? [second, third] : [first, second];
  const group = film ? cinema : Object.hasOwn(routes, name) ? routes[name] : null;
  const page = group ? name : name === "about" ? "about" : "home";
  let index = group?.items.findIndex((row) => row.id === slug) ?? -1;
  if (group && index < 0) index = group.start;
  const item = group?.items[index]?.id;
  const detail = !!group && slug === item && view === "detail";
  const url = (group?.path ?? "#" + page) + (item ? "/" + item : "") + (detail ? "/detail" : "");
  return { page, group, index, item, detail, url };
}
function alignSelection() {
  const active = document.querySelector(
    'section:not([hidden]) [aria-current="true"]',
  );
  if (!active || !active.clientWidth) return;
  const list = active.parentElement;
  if (list.scrollWidth > list.clientWidth)
    list.scrollLeft +=
      active.getBoundingClientRect().left -
      list.getBoundingClientRect().left -
      (list.clientWidth - active.offsetWidth) / 2;
}
const panes = [
  mainPane,
  ...document.querySelectorAll(".essay,.record,.projectInfo"),
];
history.scrollRestoration = "manual";
function navigate(hash) {
  const target = resolveRoute(hash);
  if (target.url === locationState.url) {
    panes.forEach((p) => (p.scrollTop = 0));
    if (!target.group) scrollToPanel(target.page);
    return;
  }
  history.replaceState(
    { offsets: panes.map((p) => p.scrollTop) },
    "",
    location.href,
  );
  history.pushState(null, "", target.url);
  renderRoute();
}
function setActive(page) {
  document.body.dataset.page = page;
  document.title = page === "home" ? "Aphelion" : "About · Aphelion";
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
function scrollToPanel(page) {
  window.scrollTo({
    top: page === "about" ? el("about").offsetTop : 0,
    behavior: "instant",
  });
}
// Scrolling through the landing page should not add a history item per scroll.
addEventListener(
  "scroll",
  () => {
    if (!locationState || locationState.group) return;
    const page = window.scrollY >= innerHeight * 0.5 ? "about" : "home";
    if (page === locationState.page) return;
    locationState = resolveRoute("#" + page);
    setActive(page);
    history.replaceState(history.state, "", locationState.url);
  },
  { passive: true },
);
function renderRoute() {
  const old = locationState;
  const next = resolveRoute(location.hash);
  const { page, item, index, detail, url } = next;
  if (location.hash && location.hash !== url)
    history.replaceState(history.state, "", url);
  locationState = next;
  const landing = !next.group;
  const changed = old?.page !== page;
  document.body.toggleAttribute("data-landing", landing);
  document
    .querySelectorAll("main section")
    .forEach(
      (section) => (section.hidden = section.id !== (landing ? "home" : page)),
    );
  el("about").hidden = !landing;
  document.querySelector("aside").hidden = !landing;
  setActive(page);
  scrollToPanel(page);
  if (page === "library") showLibrary(next);
  if (page === "projects" || page === "blogs") showJournal(page, item, detail);
  refreshTools();
  alignSelection();
  panes.forEach(
    (pane, i) => (pane.scrollTop = history.state?.offsets?.[i] || 0),
  );
  if (
    old &&
    (changed ||
      old.detail !== detail ||
      !document.activeElement.getClientRects().length)
  )
    (page === "about" ? el("about") : mainPane).focus({ preventScroll: true });
  const n =
    page === "library"
      ? 3
      : page === "blogs"
        ? 2
        : page === "projects"
          ? works[index].scene
          : 0;
  if (
    !old ||
    (changed && (!landing || old.group)) ||
    n !== mode ||
    (page === "projects" && old.detail !== detail)
  ) {
    mode = n;
    scene();
  }
  if (changed || old.detail !== detail) {
    wheelTime = -Infinity;
  }
}
addEventListener("hashchange", () => {
  if (el("finder").open) el("finder").close();
  renderRoute();
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (
    !a ||
    e.defaultPrevented ||
    e.button !== 0 ||
    e.altKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.metaKey
  )
    return;
  e.preventDefault();
  if (el("finder").open) el("finder").close();
  navigate(a.hash);
});
function stepUrl(delta) {
  const { group, page, index, detail } = locationState;
  const row =
    group.items[(index + delta + group.items.length) % group.items.length];
  return (group.path ?? "#" + page) + "/" + row.id + (detail ? "/detail" : "");
}
function step(delta) {
  if (locationState.group?.items.length > 1) navigate(stepUrl(delta));
}
function availablePane(target) {
  const inner =
    target.closest(".essay,.record,.projectInfo,.projectList,.blogList") ||
    (locationState.detail
      ? document.querySelector(
          "main section:not([hidden]) :is(article,.record)",
        )
      : null);
  if (
    inner &&
    inner.scrollHeight > inner.clientHeight + 2 &&
    getComputedStyle(inner).overflowY === "auto"
  )
    return inner;
  if (
    mainPane.scrollHeight > mainPane.clientHeight + 2 &&
    getComputedStyle(mainPane).overflowY === "auto"
  )
    return mainPane;
}
function canScroll(pane, dir) {
  return dir > 0
    ? pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2
    : pane.scrollTop > 2;
}
// Consume only one item per wheel gesture. At the end of a long article,
// wait for a fresh gesture before crossing into the adjacent entry.
let wheelTime = -Infinity,
  wheelDir = 0,
  sum = 0,
  locked = false,
  readingScroll = false;
addEventListener(
  "wheel",
  (e) => {
    const { group, detail } = locationState;
    if (
      el("finder").open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.defaultPrevented
    )
      return;
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const delta =
      (horizontal ? e.deltaX : e.deltaY) *
      (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 640 : 1);
    if (!delta) return;
    if (!group) {
      const boundary = el("about").offsetTop;
      if (
        horizontal ||
        (delta > 0
          ? scrollY >= boundary - 1
          : scrollY > boundary + 1 || scrollY <= 0)
      )
        return;
      e.preventDefault();
      if (e.timeStamp - wheelTime > 155 || Math.sign(delta) !== wheelDir)
        sum = 0;
      wheelTime = e.timeStamp;
      wheelDir = Math.sign(delta);
      sum += delta;
      if (Math.abs(sum) >= 24) {
        window.scrollTo({
          top: delta > 0 ? boundary : 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
        sum = 0;
      }
      return;
    }
    if (detail) {
      const pane = availablePane(e.target);
      if (pane && !horizontal) {
        e.preventDefault();
        pane.scrollTop += delta;
      }
      return;
    }
    const dir = Math.sign(delta),
      now = e.timeStamp;
    if (now - wheelTime > 155 || dir !== wheelDir) {
      sum = 0;
      locked = false;
      readingScroll = false;
    }
    wheelTime = now;
    wheelDir = dir;
    e.preventDefault();
    if (locked) return;
    const pane =
      !horizontal &&
      !e.target.closest("#entries,#works,#shelf,.exhibit") &&
      availablePane(e.target);
    if (pane && canScroll(pane, dir)) {
      pane.scrollTop += delta;
      readingScroll = true;
      return;
    }
    if (readingScroll) return;
    sum += delta;
    if (Math.abs(sum) >= 34) {
      locked = true;
      step(dir);
    }
  },
  { passive: false },
);
addEventListener("keydown", (e) => {
  if (
    el("finder").open ||
    e.defaultPrevented ||
    e.isComposing ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.shiftKey ||
    e.target.closest("input,textarea,[contenteditable]")
  )
    return;
  if (e.key === "Escape" && locationState.detail) {
    navigate(locationState.url.replace(/\/detail$/, ""));
    return;
  }
  if (!locationState.group) return;
  if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const vertical = ["ArrowUp", "ArrowDown"].includes(e.key);
    const pane = vertical && availablePane(e.target);
    if (pane && canScroll(pane, dir)) {
      e.preventDefault();
      pane.scrollTop += 60;
      return;
    }
    if (vertical && locationState.detail) return;
    e.preventDefault();
    step(dir);
  }
});
// Swipe on the work or the article, preserving native vertical reading.
let swipe = null;
addEventListener(
  "touchstart",
  (e) => {
    swipe = null;
    if (
      e.touches.length !== 1 ||
      el("finder").open ||
      (!["projects", "blogs"].includes(locationState.page) && locationState.group !== cinema) ||
      e.target.closest("a:not(#filmFrame),button,#works,#entries,header,footer")
    )
      return;
    swipe = e.touches[0];
  },
  { passive: true },
);
addEventListener("touchcancel", () => (swipe = null));
addEventListener("touchend", (e) => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.clientX,
    dy = e.changedTouches[0].clientY - swipe.clientY;
  swipe = null;
  if (
    Math.abs(dx) > 52 &&
    Math.abs(dx) > Math.abs(dy) * 1.6 &&
    !getSelection().toString()
  )
    step(-Math.sign(dx));
});

// A tap immediately after a swipe may not synthesize a click on the new image.
el("filmFrame").addEventListener(
  "touchend",
  (e) => {
    if (!swipe || e.touches.length || !e.cancelable || !e.currentTarget.hash)
      return;
    const end = e.changedTouches[0];
    if (Math.hypot(end.clientX - swipe.clientX, end.clientY - swipe.clientY) < 9) {
      e.preventDefault();
      swipe = null;
      navigate(e.currentTarget.hash);
    }
  },
  { passive: false },
);
