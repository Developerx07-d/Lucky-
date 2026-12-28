/* ============================================================
   Sakura — Anime Social  ·  app.js
   Data + interactions: stories, feed, likes, comments,
   profiles, create-post, themes, petals & sounds.
   ============================================================ */
"use strict";

/* ---------- Tiny helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const grad = (a, b) => `linear-gradient(135deg, ${a}, ${b})`;
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Audio: subtle synth pops (no assets) ---------- */
let soundOn = true;
let actx = null;
function blip(freq = 520, dur = 0.07, type = "sine", vol = 0.05) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch (e) {}
}
const sLike    = () => { blip(660, .08, "sine", .06); setTimeout(() => blip(990, .1, "sine", .05), 60); };
const sTap     = () => blip(440, .05, "triangle", .04);
const sSave    = () => blip(880, .12, "square", .04);
const sOpen    = () => blip(330, .12, "sine", .05);

/* ---------- Data ---------- */
const GENRES = ["All", "Shonen", "Shojo", "Mecha", "Isekai", "Slice of Life", "Horror", "Sports"];

const GRAD_PAIRS = [
  ["#ff2e88", "#7c4dff"], ["#00e5ff", "#a855f7"], ["#ff7849", "#ff3d77"],
  ["#39ff14", "#00ffd5"], ["#ffd166", "#ff5fa2"], ["#5b8cff", "#a855f7"],
  ["#ff6ec7", "#ffb347"], ["#22d3ee", "#3b82f6"], ["#f87171", "#fb7185"],
  ["#34d399", "#10b981"],
];

const ME = { name: "You (Senpai)", handle: "@senpai_07", ava: "🦊", bio: "Part-time anime binger 🍜 · wannabe mangaka · <b>#GojoSimp</b>" };

let posts = [
  {
    id: "p1", user: { name: "Gojo Satoru", handle: "@the_honored_one", ava: "😎", badge: "VERIFIED" },
    anime: "Jujutsu Kaisen", genre: "Shonen", emoji: "👁️", grad: GRAD_PAIRS[0],
    caption: "Bored. Think I'll go flex the <b>Infinite Void</b> on some curses later. Who's coming? 🔵",
    tags: ["#shonen", "#gojo", "#jujutsukaisen"], likes: 12840, liked: false, saved: false, following: false,
    time: "2h", comments: [
      { u: "Megumi 🐺", e: "🐺", t: "Sensei please stop posting and teach us", time: "1h" },
      { u: "Yuta 💙", e: "💙", t: "the blindfold look is fire ngl", time: "47m" },
    ],
  },
  {
    id: "p2", user: { name: "Nezuko 🌸", handle: "@sleepy_demon", ava: "🌸", badge: "" },
    anime: "Demon Slayer", genre: "Shonen", emoji: "🎍", grad: GRAD_PAIRS[6],
    caption: "Bamboo hours. Don't talk to me until sunset. 🎋💤",
    tags: ["#shonen", "#nezuko", "#kimetsu"], likes: 9321, liked: true, saved: true, following: true,
    time: "4h", comments: [
      { u: "Tanjiro 🪓", e: "🪓", t: "I got you mochi 🍡", time: "3h" },
    ],
  },
  {
    id: "p3", user: { name: "Frieren ✨", handle: "@mage_of_ages", ava: "🧙‍♀️", badge: "" },
    anime: "Frieren", genre: "Slice of Life", emoji: "🌟", grad: GRAD_PAIRS[4],
    caption: "Collected another spell today. The world is quiet and that's enough. ☄️",
    tags: ["#sliceoflife", "#frieren", "#cozy"], likes: 6710, liked: false, saved: false, following: false,
    time: "6h", comments: [
      { u: "Fern 🌿", e: "🌿", t: "you forgot your cloak again master", time: "5h" },
      { u: "Stark ⚡", e: "⚡", t: "cool magic!!", time: "4h" },
    ],
  },
  {
    id: "p4", user: { name: "Luffy 🏴‍☠️", handle: "@future_pirate_king", ava: "🍖", badge: "VERIFIED" },
    anime: "One Piece", genre: "Shonen", emoji: "⚓", grad: GRAD_PAIRS[1],
    caption: "MEAT!!! 🍖🍖🍖 Also we found the road poneglyph lol. Onward to Laugh Tale! 🏴‍☠️",
    tags: ["#shonen", "#onepiece", "#nakama"], likes: 22130, liked: false, saved: false, following: true,
    time: "8h", comments: [
      { u: "Zoro 🗡️", e: "🗡️", t: "you're lost again aren't you", time: "7h" },
      { u: "Nami 💰", e: "💰", t: "save some meat money for the ship!!", time: "6h" },
    ],
  },
  {
    id: "p5", user: { name: "Asuka 🤖", handle: "@not_your_doll", ava: "🩷", badge: "" },
    anime: "Neon Genesis Evangelion", genre: "Mecha", emoji: "🤖", grad: GRAD_PAIRS[7],
    caption: "Piloted Unit-02 today. Anta baka? I'm the best pilot, obviously. 😤✨",
    tags: ["#mecha", "#evangelion", "#asuka"], likes: 8840, liked: false, saved: false, following: false,
    time: "11h", comments: [
      { u: "Rei 👁️", e: "👁️", t: "...", time: "10h" },
    ],
  },
  {
    id: "p6", user: { name: "Rimuru 🟢", handle: "@slime_reincarnated", ava: "🟢", badge: "" },
    anime: "That Time I Got Reincarnated as a Slime", genre: "Isekai", emoji: "🌀", grad: GRAD_PAIRS[3],
    caption: "Built a whole nation from nothing. Isekai cheat skills go brrr 🌀🏰 Anyone want to join Tempest?",
    tags: ["#isekai", "#rimuru", "#opmc"], likes: 15020, liked: true, saved: false, following: false,
    time: "14h", comments: [
      { u: "Shuna 🌸", e: "🌸", t: "Welcome travelers! 🍵", time: "13h" },
    ],
  },
  {
    id: "p7", user: { name: "Hinata 🏐", handle: "@king_of_court", ava: "🏐", badge: "VERIFIED" },
    anime: "Haikyuu!!", genre: "Sports", emoji: "🏐", grad: GRAD_PAIRS[8],
    caption: "Decoy. Toss. SPIKE. We're going to nationals and nothing's stopping us!! 🔥🏐",
    tags: ["#sports", "#haikyuu", "#karasuno"], likes: 11200, liked: false, saved: true, following: true,
    time: "1d", comments: [
      { u: "Kageyama 🧊", e: "🧊", t: "set was perfect. don't let it go to your head", time: "22h" },
    ],
  },
  {
    id: "p8", user: { name: "Mai ☕", handle: "@coffee_and_curses", ava: "☕", badge: "" },
    anime: "Jujutsu Kaisen", genre: "Shonen", emoji: "🩹", grad: GRAD_PAIRS[9],
    caption: "Cursed energy levels: caffeinated. ☕✨ Study session with the first-years who keep almost dying.",
    tags: ["#shonen", "#jujutsukaisen", "#mai"], likes: 5400, liked: false, saved: false, following: false,
    time: "1d", comments: [],
  },
];

let stories = [
  { name: "Your Story", ava: "🦊", me: true, slides: [
    { emoji: "🌸", grad: GRAD_PAIRS[4], cap: "Day 1 of my anime arc. Wish me luck senpai 🌸" },
  ]},
  { name: "Gojo", ava: "😎", slides: [
    { emoji: "👁️", grad: GRAD_PAIRS[0], cap: "Blue is just a color. I am the standard. 🔵" },
    { emoji: "🍮", grad: GRAD_PAIRS[4], cap: "Pudding break between exorcisms 🍮" },
  ]},
  { name: "Nezuko", ava: "🌸", slides: [
    { emoji: "🎍", grad: GRAD_PAIRS[6], cap: "🎋💤 (translated: good morning, maybe)" },
  ]},
  { name: "Luffy", ava: "🍖", slides: [
    { emoji: "🍖", grad: GRAD_PAIRS[1], cap: "MEAT FESTIVAL on the Sunny!! 🍖🏴‍☠️" },
    { emoji: "⚓", grad: GRAD_PAIRS[7], cap: "Next stop: adventure! ⚓" },
  ]},
  { name: "Frieren", ava: "🧙‍♀️", slides: [
    { emoji: "🌟", grad: GRAD_PAIRS[4], cap: "A quiet spell under a quiet sky. ☄️" },
  ]},
  { name: "Asuka", ava: "🩷", slides: [
    { emoji: "🤖", grad: GRAD_PAIRS[7], cap: "Unit-02 sortie. Anta baka? 😤" },
  ]},
  { name: "Rimuru", ava: "🟢", slides: [
    { emoji: "🌀", grad: GRAD_PAIRS[3], cap: "Tempest is open for business 🏰🌀" },
  ]},
];

const DECOS = ["✨", "⭐", "💫", "🌟", "❄️", "🔥", "🌸", "💠"];
let activeGenre = "All";
let searchTerm = "";

/* ---------- Petals ---------- */
function spawnPetals() {
  const wrap = $("#petals");
  const glyphs = ["🌸", "🌸", "💮", "🌸", "✿"];
  setInterval(() => {
    if (document.hidden) return;
    const p = el("span", "petal", glyphs[Math.floor(Math.random() * glyphs.length)]);
    p.style.left = Math.random() * 100 + "vw";
    p.style.fontSize = 12 + Math.random() * 16 + "px";
    p.style.setProperty("--drift", (Math.random() * 120 - 60) + "px");
    p.style.animationDuration = 7 + Math.random() * 7 + "s";
    wrap.appendChild(p);
    setTimeout(() => p.remove(), 15000);
  }, 900);
}

/* ---------- Toast ---------- */
function toast(msg, icon = "🌸") {
  const t = el("div", "toast", `${icon} <span>${esc(msg)}</span>`);
  $("#toastWrap").appendChild(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, 2200);
}

/* ---------- Number format ---------- */
const fmt = (n) => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : "" + n;

/* ---------- Render: chips ---------- */
function renderChips() {
  const root = $("#chips"); root.innerHTML = "";
  GENRES.forEach(g => {
    const c = el("button", "chip" + (g === activeGenre ? " active" : ""), g);
    c.onclick = () => { activeGenre = g; renderChips(); renderFeed(); sTap(); };
    root.appendChild(c);
  });
}

/* ---------- Render: stories ---------- */
function renderStories() {
  const root = $("#storiesTrack"); root.innerHTML = "";
  stories.forEach((s, i) => {
    const node = el("div", "story" + (s.me ? " me" : ""));
    node.innerHTML = `
      <div class="story-ring"><div class="story-ava">${s.me ? '<span class="story-add">＋</span>' : s.ava}</div></div>
      <div class="story-name">${s.me ? "Add" : esc(s.name)}</div>`;
    node.onclick = () => s.me ? openCreate() : openStory(i);
    root.appendChild(node);
  });
}

/* ---------- Render: feed ---------- */
function renderFeed() {
  const feed = $("#feed"); feed.innerHTML = "";
  const term = searchTerm.toLowerCase();
  const visible = posts.filter(p => {
    const okG = activeGenre === "All" || p.genre === activeGenre;
    const okT = !term || (p.caption + " " + p.anime + " " + p.tags.join(" ") + " " + p.user.name + " " + p.user.handle).toLowerCase().includes(term);
    return okG && okT;
  });
  if (!visible.length) {
    feed.appendChild(el("div", "feed-end", "🔍 No posts match · try another genre or search"));
    return;
  }
  visible.forEach((p, idx) => feed.appendChild(buildPost(p, idx)));
}

function buildPost(p, idx) {
  const card = el("article", "post glass");
  const decoHTML = Array.from({ length: 5 }, (_, k) => {
    const top = 10 + Math.random() * 70, left = 6 + Math.random() * 86;
    return `<span class="scene-deco" style="top:${top}%;left:${left}%;animation-delay:${k * 0.5}s">${DECOS[k % DECOS.length]}</span>`;
  }).join("");

  const cmtCount = p.comments.length;
  const mini = p.comments.slice(0, 1).map(c =>
    `<div class="cmt-mini"><span class="e">${c.e}</span><span><span class="u">${esc(c.u)}</span> ${esc(c.t)}</span></div>`).join("");

  card.innerHTML = `
    <div class="post-head">
      <div class="p-ava">${p.user.ava}</div>
      <div class="p-meta">
        <div class="p-name">${esc(p.user.name)} ${p.user.badge ? `<span class="p-badge">${p.user.badge}</span>` : ""}</div>
        <div class="p-handle">${esc(p.user.handle)} · ${p.anime}</div>
      </div>
      <button class="follow-btn ${p.following ? "following" : ""}">${p.following ? "Following" : "Follow"}</button>
      <button class="p-more" title="More">⋯</button>
    </div>
    <div class="post-media" style="background:${grad(p.grad[0], p.grad[1])}">
      <span class="scene-genre">${p.genre}</span>
      ${decoHTML}
      <span class="scene-emoji">${p.emoji}</span>
    </div>
    <div class="post-actions">
      <button class="act like ${p.liked ? "liked" : ""}" title="Like">${p.liked ? "❤️" : "🤍"}</button>
      <button class="act comment" title="Comment">💬</button>
      <button class="act share" title="Share">↗️</button>
      <button class="act save ${p.saved ? "saved" : ""}" title="Save">${p.saved ? "🔖" : "📑"}</button>
    </div>
    <div class="post-body">
      <div class="p-likes">${fmt(p.likes)} likes</div>
      <div class="p-caption"><b>${esc(p.user.handle)}</b> ${esc(p.caption)}</div>
      <div class="p-tags">${p.tags.map(t => `<span class="p-tag">${esc(t)}</span>`).join("")}</div>
      ${cmtCount ? `<div class="p-comments-toggle">View all ${cmtCount} comment${cmtCount > 1 ? "s" : ""}</div>${mini}` : ""}
      <div class="p-time">${p.time} ago</div>
      <div class="add-cmt">
        <span>🦊</span>
        <input type="text" placeholder="Add a comment for ${esc(p.user.name.split(" ")[0])}…" />
        <button>Post</button>
      </div>
    </div>`;

  // Like button
  const likeBtn = $(".like", card);
  likeBtn.onclick = () => toggleLike(p, likeBtn);
  // Double tap to like
  const media = $(".post-media", card);
  let lastTap = 0;
  media.addEventListener("click", (e) => {
    const now = Date.now();
    if (now - lastTap < 320) { doubleTapLike(p, media, e); lastTap = 0; }
    else lastTap = now;
  });
  // Comment buttons
  $(".comment", card).onclick = () => openComments(p);
  $(".p-comments-toggle", card)?.addEventListener("click", () => openComments(p));
  // Share
  $(".share", card).onclick = () => { toast("Link copied to clipboard! ↗️", "🔗"); sSave(); };
  // Save
  const saveBtn = $(".save", card);
  saveBtn.onclick = () => {
    p.saved = !p.saved;
    saveBtn.classList.toggle("saved", p.saved);
    saveBtn.textContent = p.saved ? "🔖" : "📑";
    p.saved ? toast("Saved to collection 🔖", "🔖") : toast("Removed from saved", "📑");
    sSave();
  };
  // Follow
  const followBtn = $(".follow-btn", card);
  followBtn.onclick = () => {
    p.following = !p.following;
    followBtn.classList.toggle("following", p.following);
    followBtn.textContent = p.following ? "Following" : "Follow";
    p.following ? toast("Following " + p.user.name + " ✓", "➕") : toast("Unfollowed " + p.user.name, "➖");
    sTap();
  };
  // Tags -> search
  $$(".p-tag", card).forEach(t => t.onclick = () => { searchTerm = t.textContent.replace("#", ""); $("#searchInput").value = searchTerm; syncSearch(); renderFeed(); });
  // Add comment
  const cmtInput = $(".add-cmt input", card);
  const cmtBtn = $(".add-cmt button", card);
  const refresh = () => {
    p.comments.unshift({ u: ME.name.split(" ")[0], e: ME.ava, t: cmtInput.value.trim(), time: "now" });
    const newCard = buildPost(p, idx);
    card.replaceWith(newCard);
    toast("Comment posted 💬", "💬"); sTap();
  };
  cmtInput.addEventListener("input", () => cmtBtn.classList.toggle("ready", cmtInput.value.trim().length > 0));
  cmtBtn.onclick = () => { if (cmtInput.value.trim()) refresh(); };
  cmtInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && cmtInput.value.trim()) refresh(); });
  // More menu
  $(".p-more", card).onclick = () => toast("Report · Mute · Copy link", "⋯");
  // open profile on avatar/name
  $(".p-ava", card).onclick = () => openProfile(p.user);
  $(".p-name", card).onclick = () => openProfile(p.user);

  return card;
}

function toggleLike(p, btn) {
  p.liked = !p.liked;
  p.likes += p.liked ? 1 : -1;
  btn.classList.toggle("liked", p.liked);
  btn.textContent = p.liked ? "❤️" : "🤍";
  $(".p-likes", btn.closest(".post")) && ($(".p-likes", btn.closest(".post")).textContent = fmt(p.likes) + " likes");
  if (p.liked) { sLike(); } else sTap();
}
function doubleTapLike(p, media, e) {
  if (!p.liked) { p.liked = true; p.likes++; }
  const heart = el("div", "like-burst", "❤️");
  const r = media.getBoundingClientRect();
  heart.style.left = (e.clientX - r.left) + "px";
  heart.style.top = (e.clientY - r.top) + "px";
  media.appendChild(heart);
  setTimeout(() => heart.remove(), 900);
  // sync button state
  const btn = $(".like", media.closest(".post"));
  btn.classList.add("liked"); btn.textContent = "❤️";
  $(".p-likes", media.closest(".post")).textContent = fmt(p.likes) + " likes";
  sLike(); toast("Liked with love ❤️", "❤️");
}

/* ---------- Story viewer ---------- */
let svState = { userIdx: 0, slide: 0, timer: null };
function openStory(userIdx) {
  svState = { userIdx, slide: 0, timer: null };
  const v = $("#storyViewer"); v.classList.remove("hidden"); v.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; sOpen();
  renderStory();
}
function renderStory() {
  clearTimeout(svState.timer);
  const s = stories[svState.userIdx];
  const slide = s.slides[svState.slide];
  const stage = $("#svStage");
  stage.innerHTML = `
    <div class="sv-bg" style="background:${grad(slide.grad[0], slide.grad[1])}"></div>
    <div class="sv-head">
      <div class="sv-ava">${s.ava}</div>
      <div><div class="sv-name">${esc(s.name)}</div><div class="sv-time">${svState.slide + 1}/${s.slides.length} · just now</div></div>
    </div>
    <div class="sv-content"><div class="sv-emoji">${slide.emoji}</div></div>
    <div class="sv-cap">${esc(slide.cap)}</div>`;
  // progress bars
  const prog = $("#svProgress"); prog.innerHTML = "";
  s.slides.forEach((_, i) => {
    const bar = el("div", "sv-bar" + (i < svState.slide ? " done" : i === svState.slide ? " active" : ""));
    bar.innerHTML = "<i></i>"; prog.appendChild(bar);
  });
  svState.timer = setTimeout(nextSlide, 4000);
}
function nextSlide() {
  const s = stories[svState.userIdx];
  if (svState.slide < s.slides.length - 1) { svState.slide++; renderStory(); }
  else if (svState.userIdx < stories.length - 1) { svState.userIdx++; svState.slide = 0; markSeen(svState.userIdx); renderStory(); }
  else closeStory();
}
function prevSlide() {
  clearTimeout(svState.timer);
  if (svState.slide > 0) { svState.slide--; renderStory(); }
  else if (svState.userIdx > 0) { svState.userIdx--; svState.slide = stories[svState.userIdx].slides.length - 1; renderStory(); }
  else renderStory();
}
function markSeen(i) { const node = $$(".story")[i]; if (node) node.classList.add("seen"); }
function closeStory() {
  clearTimeout(svState.timer);
  $("#storyViewer").classList.add("hidden");
  $("#storyViewer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  markSeen(svState.userIdx);
}
$("#svClose").onclick = closeStory;
$("#svNext").onclick = () => { clearTimeout(svState.timer); nextSlide(); };
$("#svPrev").onclick = prevSlide;
$("#svStage").onclick = (e) => {
  const w = $("#svStage").getBoundingClientRect().width;
  (e.clientX - $("#svStage").getBoundingClientRect().left > w / 2) ? nextSlide() : prevSlide();
};
document.addEventListener("keydown", (e) => {
  if ($("#storyViewer").classList.contains("hidden")) return;
  if (e.key === "Escape") closeStory();
  if (e.key === "ArrowRight") nextSlide();
  if (e.key === "ArrowLeft") prevSlide();
});

/* ---------- Comments sheet ---------- */
function openComments(p) {
  const sheet = $("#commentSheet");
  const listHTML = p.comments.map(c =>
    `<div class="cs-item"><div class="cs-ava">${c.e}</div><div><div><span class="cs-u">${esc(c.u)}</span></div><div class="cs-t">${esc(c.t)}</div><div class="cs-time">${c.time} ago</div></div></div>`
  ).join("");
  sheet.innerHTML = `
    <div class="cs-head"><span class="cs-title">Comments · ${fmt(p.likes)} likes</span></div>
    <div class="cs-list">${listHTML || '<div style="color:var(--muted);text-align:center;padding:20px">No comments yet · be the first 💬</div>'}</div>
    <div class="cs-input"><span>🦊</span><input type="text" placeholder="Add a comment…" /><button>Post</button></div>`;
  $("#commentModal").classList.remove("hidden");
  document.body.style.overflow = "hidden"; sOpen();
  const input = $(".cs-input input", sheet);
  const btn = $(".cs-input button", sheet);
  const post = () => {
    const val = input.value.trim(); if (!val) return;
    p.comments.unshift({ u: ME.name.split(" ")[0], e: ME.ava, t: val, time: "now" });
    input.value = ""; openComments(p); toast("Comment posted 💬", "💬"); sTap();
  };
  btn.onclick = post;
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") post(); });
  setTimeout(() => input.focus(), 100);
}
$("#commentScrim").onclick = () => { $("#commentModal").classList.add("hidden"); document.body.style.overflow = ""; };

/* ---------- Profile drawer ---------- */
function openProfile(user) {
  const drawer = $("#profileDrawer");
  const panel = $("#profilePanel");
  const myPosts = posts.filter(p => user.handle === ME.handle).slice(0, 9);
  const grid = (myPosts.length ? myPosts : posts.slice(0, 9)).map(p =>
    `<div class="prof-cell" style="background:${grad(p.grad[0], p.grad[1])}">${p.emoji}<span class="c-likes">❤️ ${fmt(p.likes)}</span></div>`
  ).join("");
  const isMe = user.handle === ME.handle;
  panel.innerHTML = `
    <div class="prof-cover">
      ${isMe ? '<button class="prof-edit">✏️ Edit profile</button>' : '<button class="prof-edit">＋ Follow</button>'}
    </div>
    <div class="prof-top">
      <div class="prof-ava">${user.ava}</div>
    </div>
    <div class="prof-name">${esc(user.name)}</div>
    <div class="prof-handle">${esc(user.handle)} · ${esc(user.anime || "Anime fan")}</div>
    <div class="prof-stats">
      <div class="prof-stat"><b>${isMe ? posts.length : Math.floor(20 + Math.random() * 80)}</b><span>Posts</span></div>
      <div class="prof-stat"><b>${(isMe ? 12.4 : (3 + Math.random() * 40)).toFixed(1)}k</b><span>Followers</span></div>
      <div class="prof-stat"><b>${isMe ? 312 : Math.floor(100 + Math.random() * 900)}</b><span>Following</span></div>
    </div>
    <div class="prof-bio">${isMe ? ME.bio : "Certified <b>" + esc(user.anime) + "</b> fan. Posting frames that live in my head rent-free. 🌸"}</div>
    <div class="prof-tabs"><div class="prof-tab active">📷 Posts</div><div class="prof-tab">🎞️ Reels</div><div class="prof-tab">🔖 Saved</div></div>
    <div class="prof-grid">${grid}</div>`;
  drawer.classList.remove("hidden");
  document.body.style.overflow = "hidden"; sOpen();
}
$("#profileScrim").onclick = () => { $("#profileDrawer").classList.add("hidden"); document.body.style.overflow = ""; };

/* ---------- Create post ---------- */
const EMOJIS = ["🌀", "👁️", "🌸", "🍖", "🤖", "🏐", "⚔️", "🔥", "🌟", "🐉", "🦊", "💀", "⚓", "🍜", "🗡️", "🌙"];
let createEmoji = "🌀";
function openCreate() {
  $("#createModal").classList.remove("hidden");
  document.body.style.overflow = "hidden"; sOpen();
}
function closeCreate() { $("#createModal").classList.add("hidden"); document.body.style.overflow = ""; }
function initCreate() {
  const row = $("#emojiRow"); row.innerHTML = "";
  EMOJIS.forEach((e, i) => {
    const o = el("button", "emoji-opt" + (i === 0 ? " active" : ""), e);
    o.onclick = () => { createEmoji = e; $("#createPreview").textContent = e; $$(".emoji-opt", row).forEach(x => x.classList.remove("active")); o.classList.add("active"); sTap(); };
    row.appendChild(o);
  });
  // genre select
  const sel = $("#cpGenre"); sel.innerHTML = GENRES.filter(g => g !== "All").map(g => `<option>${g}</option>`).join("");
  $("#createClose").onclick = closeCreate;
  $("#createScrim").onclick = closeCreate;
  $("#createForm").onsubmit = (e) => {
    e.preventDefault();
    const caption = $("#cpCaption").value.trim() || "Just dropped a new frame 🌸";
    const anime = $("#cpAnime").value.trim() || "Original";
    const genre = $("#cpGenre").value;
    const tags = $("#cpTags").value.split(",").map(t => t.trim()).filter(Boolean).map(t => t.startsWith("#") ? t : "#" + t);
    const gradPair = GRAD_PAIRS[Math.floor(Math.random() * GRAD_PAIRS.length)];
    const newPost = {
      id: "p" + Date.now(), user: { name: ME.name, handle: ME.handle, ava: ME.ava, badge: "" },
      anime, genre, emoji: createEmoji, grad: gradPair,
      caption, tags: tags.length ? tags : ["#original", "#anime"], likes: 0, liked: false, saved: false, following: true,
      time: "now", comments: [],
    };
    posts.unshift(newPost);
    renderFeed(); closeCreate();
    $("#createForm").reset(); $("#createPreview").textContent = "🌀";
    toast("Posted to your feed! 🌸", "✨"); sSave();
  };
}
$("#createBtn").onclick = openCreate;
$("#createBtn2").onclick = openCreate;

/* ---------- Search ---------- */
function syncSearch() {
  const v = $("#searchInput").value.trim();
  searchTerm = v;
  $("#searchInput").closest(".search").classList.toggle("has-text", !!v);
}
$("#searchInput").addEventListener("input", () => { syncSearch(); renderFeed(); });
$("#searchClear").onclick = () => { $("#searchInput").value = ""; syncSearch(); renderFeed(); $("#searchInput").focus(); };

/* ---------- Theme ---------- */
const THEMES = ["neon", "sakura", "otaku", "sunset"];
const THEME_ICON = { neon: "🎨", sakura: "🌸", otaku: "👾", sunset: "🌇" };
let themeIdx = 0;
$("#themeBtn").onclick = () => {
  themeIdx = (themeIdx + 1) % THEMES.length;
  document.body.dataset.theme = THEMES[themeIdx];
  sTap();
  toast("Theme: " + THEMES[themeIdx].toUpperCase(), THEME_ICON[THEMES[themeIdx]]);
};

/* ---------- Sound toggle ---------- */
$("#soundBtn").onclick = () => {
  soundOn = !soundOn;
  $("#soundBtn").textContent = soundOn ? "🔊" : "🔇";
  $("#soundBtn").classList.toggle("off", !soundOn);
  if (soundOn) sTap();
  toast(soundOn ? "Sound on 🔊" : "Sound off 🔇", soundOn ? "🔊" : "🔇");
};

/* ---------- Profile / brand buttons ---------- */
$("#meBtn").onclick = () => openProfile({ name: ME.name, handle: ME.handle, ava: ME.ava, anime: "" });
$("#meBtn2").onclick = () => openProfile({ name: ME.name, handle: ME.handle, ava: ME.ava, anime: "" });
$("#brandBtn").onclick = () => { window.scrollTo({ top: 0, behavior: "smooth" }); toast("Welcome back to Sakura 🌸", "🌸"); };

/* ---------- Bottom nav (cosmetic tabs that do something) ---------- */
$$(".bnav").forEach(b => b.onclick = () => {
  if (b.dataset.tab === "create") { openCreate(); return; }
  if (b.dataset.tab === "profile") { openProfile({ name: ME.name, handle: ME.handle, ava: ME.ava, anime: "" }); return; }
  $$(".bnav").forEach(x => x.classList.remove("active")); b.classList.add("active"); sTap();
  const map = { home: "🏠 Home feed", explore: "🧭 Explore · discover new anime", notif: "💬 Chats · 3 new messages" };
  toast(map[b.dataset.tab] || "🌸", "✨");
});

/* ---------- Boot ---------- */
function init() {
  renderChips();
  renderStories();
  renderFeed();
  initCreate();
  spawnPetals();
  setTimeout(() => toast("Welcome to Sakura 🌸 tap a post twice to love it", "🌸"), 700);
}
init();
