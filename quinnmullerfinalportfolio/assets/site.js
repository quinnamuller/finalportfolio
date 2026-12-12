/* Quinn Muller — shared header and footer, the live Indie Interstate feed,
   the typewriter heading and the scroll animations. */

const SUBSTACK = "https://indieinterstate.substack.com";

const SOCIAL = [
  ["Instagram", "https://www.instagram.com/quinnamuller_pro/", '<path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>'],
  ["LinkedIn", "https://www.linkedin.com/in/quinn-muller-8a10b3261/", '<path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.1zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.4H3.5V9h3.6v11.4z"/>'],
  ["X", "https://x.com/quinnamuller", '<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>'],
];

const PAGES = [
  ["index.html", "Home"],
  ["work.html", "News Reporting"],
  ["indie-interstate.html", "Indie Interstate"],
  ["portfolio.html", "Portfolio"],
  ["about.html", "About"],
];

const II_LOGO = `<img class="ii-logo" src="images/indie-interstate-logo.png" alt="Indie Interstate logo">`;

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (d) => {
  const t = new Date(d);
  return isNaN(t) ? "" : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const here = () => (location.pathname.split("/").pop() || "index.html");

/* ---------- header & footer ---------- */
function renderChrome() {
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="logo" href="index.html" aria-label="Quinn Muller — home"><img src="images/sign.png" alt="Quinn Muller signature logo"></a>
        <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
        <nav class="nav" id="nav">
          ${PAGES.map(([href, label]) => `<a href="${href}"${here() === href ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
      </div>`;
    const btn = header.querySelector(".menu-btn");
    const nav = header.querySelector(".nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="wrap">
        <a class="footer-sign" href="index.html" aria-label="Quinn Muller — home"><img src="images/sign.png" alt="Quinn Muller signature logo"></a>
        <div class="footer-contact">
          <a href="mailto:quinnamuller@gmail.com">quinnamuller@gmail.com</a>
          <a href="tel:+19146062501">(914) 606-2501</a>
          <div class="socials">${SOCIAL.map(([n, h, p]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${n}"><svg viewBox="0 0 24 24">${p}</svg></a>`).join("")}</div>
        </div>
        <ul class="footer-pages">${PAGES.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul>
        <div class="fine">© ${new Date().getFullYear()} Quinn Muller</div>
      </div>`;
  }
}

/* ---------- Indie Interstate feed ----------
   1. data/substack.json — refreshed every few hours by the GitHub Action.
   2. A live read of the RSS feed, so a brand-new post shows up even before the Action runs.
   Duplicates are merged by link; the saved copy wins, so its locally stored photos are used. */
let _postsPromise;
function loadPosts() {
  if (_postsPromise) return _postsPromise;
  const fromFile = fetch("data/substack.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : { posts: [] }))
    .then((d) => d.posts || [])
    .catch(() => []);

  const live = fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(SUBSTACK + "/feed"))
    .then((r) => (r.ok ? r.json() : { items: [] }))
    .then((d) => (d.items || []).map((i) => ({
      title: i.title,
      link: i.link,
      date: (i.pubDate || "").replace(" ", "T") + "Z",
      summary: (i.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220),
      image: i.enclosure?.link || i.thumbnail || "",
    })))
    .catch(() => []);

  _postsPromise = Promise.all([fromFile, live]).then(([a, b]) => {
    const byLink = new Map();
    const key = (u) => (u || "").split("?")[0];
    [...b, ...a].forEach((p) => { if (p.link) byLink.set(key(p.link), { ...byLink.get(key(p.link)), ...p }); });
    return [...byLink.values()].sort((x, y) => new Date(y.date) - new Date(x.date));
  });
  return _postsPromise;
}

function postCard(p, cls = "") {
  return `
    <a class="card ${cls}" href="${esc(p.link)}" target="_blank" rel="noopener">
      <div class="thumb" style="background-image:url('${esc(p.image)}')" role="img" aria-label=""></div>
      <div class="body">
        <span class="meta">${fmtDate(p.date)}</span>
        <h3>${esc(p.title)}</h3>
        ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}
        <span class="more">Read on Substack →</span>
      </div>
    </a>`;
}

async function renderFeeds() {
  const targets = document.querySelectorAll("[data-feed]");
  if (!targets.length) return;
  const posts = await loadPosts();
  targets.forEach((el) => {
    const mode = el.dataset.feed;
    if (!posts.length) {
      el.innerHTML = `<p>Couldn’t load posts right now. <a class="text-link" href="${SUBSTACK}" target="_blank" rel="noopener">Read Indie Interstate on Substack →</a></p>`;
      return;
    }
    if (mode === "lead") el.innerHTML = postCard(posts[0], "feed-lead");
    else if (mode === "rest") el.innerHTML = posts.slice(1).map((p) => postCard(p)).join("");
    else if (mode === "next2") el.innerHTML = posts.slice(1, 3).map((p) => postCard(p)).join("");
    else el.innerHTML = posts.slice(0, Number(mode) || 3).map((p) => postCard(p)).join("");
  });
  const status = document.querySelector("[data-feed-status]");
  if (status) status.textContent = `${posts.length} posts · newest ${fmtDate(posts[0].date)} · updates automatically when a new post is published`;
}

/* ---------- News clips ----------
   data/clips.json is built from data/clips.csv (Quinn's clips spreadsheet) by
   scripts/build_clips.py, which also pulls each story's headline, subhead and photo. */
let _clipsPromise;
function loadClips() {
  _clipsPromise ||= fetch("data/clips.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : { clips: [] }))
    .then((d) => d.clips || [])
    .catch(() => []);
  return _clipsPromise;
}

function clipCard(c, row = false) {
  const date = c.date ? fmtDate(c.date.length === 10 ? c.date + "T12:00:00" : c.date) : "";
  const thumb = c.image
    ? `<div class="thumb" style="background-image:url('${esc(c.image)}')"></div>`
    : `<div class="thumb placeholder"><span>${esc(c.publication)}</span></div>`;
  return `
    <a class="card clip-card${row ? " clip-row" : ""}" href="${esc(c.link)}" target="_blank" rel="noopener">
      ${thumb}
      <div class="body">
        <span class="meta">${esc(c.publication)}${date ? ` · ${date}` : ""}</span>
        <h3>${esc(c.title)}</h3>
        ${c.subhead ? `<p>${esc(c.subhead)}</p>` : ""}
        <ul class="chips">${(c.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      </div>
    </a>`;
}

async function renderClips() {
  const latest = document.querySelectorAll("[data-clips]");
  const list = document.querySelector("[data-clips-list]");
  if (!latest.length && !list) return;
  const clips = await loadClips();

  latest.forEach((el) => {
    el.innerHTML = clips.length
      ? clips.filter((c) => !c.collection).slice(0, Number(el.dataset.clips) || 3).map((c) => clipCard(c)).join("")
      : `<p>Couldn’t load stories right now.</p>`;
  });

  if (!list) return;
  const PAGE = 10;
  const filters = document.querySelector("[data-clip-filters]");
  const more = document.querySelector("[data-clips-more]");
  const status = document.querySelector("[data-clips-status]");
  const tags = ["All", ...new Set(clips.flatMap((c) => c.tags || []))];
  let active = "All";
  let shown = PAGE;

  const matching = () => (active === "All" ? clips : clips.filter((c) => (c.tags || []).includes(active)));
  const draw = () => {
    const items = matching();
    list.innerHTML = items.slice(0, shown).map((c) => clipCard(c, true)).join("");
    const n = Math.min(shown, items.length);
    status.textContent = items.length ? `Showing ${n} of ${items.length} ${active === "All" ? "stories" : `“${active}” stories`}` : "No stories with this tag yet.";
    more.hidden = shown >= items.length;
    observeReveals();
  };

  if (filters) {
    filters.innerHTML = tags.map((t) => `<button type="button" class="filter" aria-pressed="${t === active}">${esc(t)}</button>`).join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      active = b.textContent;
      shown = PAGE;
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      draw();
    });
  }
  more.addEventListener("click", () => { shown += PAGE; draw(); });
  draw();
}

/* ---------- Portfolio page ----------
   Each story's card is filled in from the Substack feed or the clips list, by link. */
async function renderPortfolio() {
  const slots = document.querySelectorAll("[data-portfolio-story]");
  if (!slots.length) return;
  const [posts, clips] = await Promise.all([loadPosts(), loadClips()]);
  const key = (u) => (u || "").split("?")[0].replace(/\/$/, "");
  slots.forEach((el) => {
    const link = key(el.dataset.link);
    if (el.dataset.source === "feed") {
      const p = posts.find((x) => key(x.link) === link);
      el.innerHTML = p ? postCard(p).replace(/\s*<span class="more">[^<]*<\/span>/, "") : "";
    } else {
      const c = clips.find((x) => key(x.link) === link);
      el.innerHTML = c ? clipCard(c) : "";
    }
  });
}

/* Portfolio tabs: one story at a time; the address (#price-of-access etc.) remembers which */
function setupTabs() {
  const list = document.querySelector(".pf-tabs");
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {   // replay the card's slide-in from the right
        const card = panel.querySelector("[data-portfolio-story]");
        card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
      }
    });
    if (focus) tab.focus();
    history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
    observeReveals();
  };
  list.addEventListener("click", (e) => { const t = e.target.closest('[role="tab"]'); if (t) show(t); });
  list.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show(tabs[(next + tabs.length) % tabs.length], true);
  });
  const fromHash = tabs.find((t) => "#" + t.getAttribute("aria-controls") === location.hash);
  const first = fromHash || tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
  if (fromHash) show(fromHash);
  else document.getElementById(first.getAttribute("aria-controls")).querySelector("[data-portfolio-story]").classList.add("pop");
}

/* ---------- Indie Interstate playlists ----------
   Paste a playlist's Spotify link into "url" to turn its tile into a player. */
const PLAYLISTS = [
  { name: "5 under 50k", url: "https://open.spotify.com/playlist/4w1fdvNM2iosRavfty4CBT" },
  { name: "listen up.", url: "https://open.spotify.com/playlist/07KPRtWY5yU6iyxk7C2uu3" },
  { name: "stargazing", url: "https://open.spotify.com/playlist/4foFIyXlwe6XIMLMN1EFpy" },
  { name: "concert prep 101: the 4411, west 22nd", url: "https://open.spotify.com/playlist/4Wn1gqvGghk2LEh8su74hO" },
];

function renderPlaylists() {
  const el = document.querySelector("[data-playlists]");
  if (!el) return;
  el.innerHTML = PLAYLISTS.map((p) => {
    const id = (p.url.match(/playlist\/([A-Za-z0-9]+)/) || [])[1];
    return id
      ? `<iframe src="https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0" title="${esc(p.name)} playlist on Spotify" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`
      : `<div class="playlist-tile"><span>Playlist</span><strong>${esc(p.name)}</strong></div>`;
  }).join("");
}

/* ---------- intro video ---------- */
function setupVideo() {
  document.querySelectorAll(".video-card").forEach((card) => {
    const video = card.querySelector("video");
    const btn = card.querySelector(".play");
    if (!video || !btn) return;
    const start = () => {
      if (card.classList.contains("played")) return;
      card.classList.add("played");
      video.setAttribute("controls", "");
      video.play();
    };
    btn.addEventListener("click", start);
    video.addEventListener("click", start);
  });
}

/* ---------- typewriter heading ---------- */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function typewriter() {
  if (reduceMotion) return;
  document.querySelectorAll(".typewriter").forEach((h) => {
    const text = h.textContent;
    // Every letter is laid out from the start (just invisible), so nothing below the heading jumps.
    h.innerHTML = [...text].map((c) => `<span class="tw-char" aria-hidden="true">${esc(c)}</span>`).join("");
    const chars = h.querySelectorAll(".tw-char");
    const caret = document.createElement("span");
    caret.className = "tw-caret";
    caret.setAttribute("aria-hidden", "true");
    h.prepend(caret);
    let i = 0;
    const step = () => {
      if (i < chars.length) {
        chars[i].classList.add("on");
        chars[i].after(caret);
        const c = chars[i].textContent;
        i++;
        setTimeout(step, c === "," || c === "." ? 260 : 70 + Math.random() * 60);
      } else {
        setTimeout(() => caret.classList.add("done"), 2400);
      }
    };
    setTimeout(step, 450);
  });
}

/* ---------- scrollytelling ----------
   Sections and cards rise into place as they scroll into view, a progress line
   tracks how far down the page you are, and the intro video drifts gently. */
const REVEAL = [
  ".hero .kicker", ".hero .lede", ".hero .tags li", ".hero-actions", ".video-card",
  ".section-head", ".page-hero .wrap > *", ".card", ".facts li", ".portrait",
  ".about-grid .lede", ".about-grid p", ".resume-img", ".subscribe-box", ".ii-photo", ".ii-hero .bio p",
  ".ii-hero .hero-actions", ".playlists iframe", ".feed-status",
].join(",");
let revealObserver;

function observeReveals() {
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  revealObserver ||= new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealObserver.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  document.querySelectorAll(REVEAL).forEach((el) => {
    if (el.classList.contains("reveal")) return;
    if (el.closest("[data-clips-list], [data-portfolio-story]")) return;   // News Reporting stories appear without animation
    // Stagger siblings that arrive together (cards in a row, skill tags, facts).
    const sibs = [...el.parentElement.children].filter((c) => c.matches(REVEAL));
    const n = sibs.indexOf(el);
    el.style.setProperty("--d", `${Math.min(n, 6) * 90}ms`);
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
}

function scrollEffects() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const video = document.querySelector(".hero .video-card");
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (video && !reduceMotion && innerWidth > 860) {
      video.style.translate = `0 ${Math.min(scrollY, 700) * -0.12}px`;
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

document.addEventListener("DOMContentLoaded", () => {
  if (!reduceMotion) document.documentElement.classList.add("motion");
  renderChrome();
  setupVideo();
  typewriter();
  renderPlaylists();
  setupTabs();
  scrollEffects();
  observeReveals();
  renderFeeds().then(observeReveals);
  renderClips().then(observeReveals);
  renderPortfolio().then(observeReveals);
  document.querySelectorAll("[data-ii-logo]").forEach((el) => (el.innerHTML = II_LOGO));
});
