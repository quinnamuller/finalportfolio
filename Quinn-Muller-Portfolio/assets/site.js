/* Quinn Muller — shared header, footer, links and the live Indie Interstate feed.
   Edit the LINKS below to change what shows on the Home page. */

const SUBSTACK = "https://indieinterstate.substack.com";

const LINKS = {
  quinn: {
    linktree: "https://linktr.ee/quinnmuller",
    groups: [
      { label: "Data & investigative reporting", items: [
        ["The Price of Access", "https://cnsmaryland.org/2026/05/18/the-price-of-access", "CNS Maryland"],
        ["Bills proposed by Maryland Democrats are 72% more likely to pass both chambers", "https://cnsmaryland.org/2026/05/08/bills-proposed-by-maryland-democrats-are-72-more-likely-to-pass-through-both-chambers", "CNS Maryland"],
      ]},
      { label: "Local news", items: [
        ["Chief of staff runs to fill Prince George’s County Council District 1 seat", "https://www.thesentinel.com/communities/chief-of-staff-runs-to-fill-prince-george-s-county-council-district-1-seat/article_05ebde21-203f-4983-bcfb-ca10050d1e29.html", "The Sentinel"],
        ["County Council aims to reduce ER wait times", "https://streetcarsuburbs.news/county-council-aims-to-reduce-er-wait-times/", "Streetcar Suburbs"],
      ]},
      { label: "Giving back", items: [
        ["Donate to the Walk to End Alzheimer’s — Washington, DC", "https://act.alz.org/site/SPageServer?pagename=walk_homepage#searchbox", "alz.org"],
      ]},
    ],
  },
  indie: {
    linktree: "https://linktr.ee/indieinterstate",
    groups: [
      { label: "Playlists", items: [
        ["5 under 50k", "https://open.spotify.com/playlist/4w1fdvNM2iosRavfty4CBT", "Spotify"],
        ["listen up.", "https://open.spotify.com/playlist/07KPRtWY5yU6iyxk7C2uu3", "Spotify"],
        ["stargazing", "https://open.spotify.com/playlist/4foFIyXlwe6XIMLMN1EFpy", "Spotify"],
      ]},
    ],
  },
};

const SOCIAL = [
  ["Instagram", "https://www.instagram.com/quinnamuller_pro/", '<path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>'],
  ["LinkedIn", "https://www.linkedin.com/in/quinn-muller-8a10b3261/", '<path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.1zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.4H3.5V9h3.6v11.4z"/>'],
  ["X", "https://x.com/quinnamuller", '<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>'],
  ["Email", "mailto:quinnamuller@gmail.com", '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.4 7H4v.6l8 5.5 8-5.5V7h-.4L12 12.2z"/>'],
];

const PAGES = [
  ["index.html", "Home"],
  ["work.html", "News Reporting"],
  ["indie-interstate.html", "Indie Interstate"],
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
        <div>
          <img src="images/sign.png" alt="Quinn Muller signature logo">
          <p>Student journalist at the University of Maryland, Class of 2027.</p>
          <div class="socials">${SOCIAL.map(([n, h, p]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${n}"><svg viewBox="0 0 24 24">${p}</svg></a>`).join("")}</div>
        </div>
        <div>
          <h4>Pages</h4>
          <ul>${PAGES.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Elsewhere</h4>
          <ul>
            <li><a href="${LINKS.quinn.linktree}" target="_blank" rel="noopener">My Linktree</a></li>
            <li><a href="${LINKS.indie.linktree}" target="_blank" rel="noopener">Indie Interstate Linktree</a></li>
            <li><a href="${SUBSTACK}" target="_blank" rel="noopener">Indie Interstate on Substack</a></li>
            <li><a href="mailto:quinnamuller@gmail.com">quinnamuller@gmail.com</a></li>
          </ul>
        </div>
        <div class="fine">© ${new Date().getFullYear()} Quinn Muller</div>
      </div>`;
  }
}

/* ---------- Linktree cards ---------- */
function linkList(groups, extra = "") {
  return groups.map((g) => `
    <div class="group">${esc(g.label)}</div>
    <ul>${g.items.map(([t, h, src]) => `<li><a href="${h}" target="_blank" rel="noopener"><span>${esc(t)}</span><span>${esc(src)} ↗</span></a></li>`).join("")}</ul>`).join("") + extra;
}

async function renderLinktrees() {
  const me = document.querySelector("[data-linktree='quinn']");
  if (me) {
    me.innerHTML = `
      <div class="who"><img class="avatar" src="images/profile.jpg" alt="Quinn Muller">
        <div><small>linktr.ee/quinnmuller</small><h3>Quinn Muller</h3></div></div>
      <p style="margin:0;color:var(--muted)">UMD ’27 · Student journalist. Clips, resume and news design samples.</p>
      ${linkList(LINKS.quinn.groups)}
      <a class="btn" href="${LINKS.quinn.linktree}" target="_blank" rel="noopener">Open my full Linktree ↗</a>`;
  }
  const ii = document.querySelector("[data-linktree='indie']");
  if (ii) {
    const posts = (await loadPosts()).slice(0, 2);
    const latest = posts.length ? {
      label: "Latest posts (updates automatically)",
      items: posts.map((p) => [p.title, p.link, fmtDate(p.date)]),
    } : null;
    ii.innerHTML = `
      <div class="who">${II_LOGO}
        <div><small>linktr.ee/indieinterstate</small><h3>Indie Interstate</h3></div></div>
      <p style="margin:0;color:rgba(255,255,255,.7)">A D.C.-based music blog: concert reporting, artist profiles and playlists.</p>
      ${linkList([...(latest ? [latest] : []), ...LINKS.indie.groups])}
      <a class="btn light" href="${LINKS.indie.linktree}" target="_blank" rel="noopener">Open the Indie Interstate Linktree ↗</a>`;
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
    else el.innerHTML = posts.slice(0, Number(mode) || 3).map((p) => postCard(p)).join("");
  });
  const status = document.querySelector("[data-feed-status]");
  if (status) status.textContent = `${posts.length} posts · newest ${fmtDate(posts[0].date)} · updates automatically when a new post is published`;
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

document.addEventListener("DOMContentLoaded", () => {
  renderChrome();
  setupVideo();
  renderFeeds();
  renderLinktrees();
  document.querySelectorAll("[data-ii-logo]").forEach((el) => (el.innerHTML = II_LOGO));
});
