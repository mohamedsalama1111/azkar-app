const ICONS = {
  sun: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.4M12 19.1v2.4M21.5 12h-2.4M4.9 12H2.5M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3L5.6 5.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  "moon-crescent": '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M14.5 3.5a8.5 8.5 0 1 0 6 15A9.5 9.5 0 0 1 14.5 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  star: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3.5l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.9l-5 2.7 1.2-5.5-4.2-3.8 5.6-.6L12 3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  sunrise: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 17h16M6.5 17a5.5 5.5 0 0 1 11 0M12 8.5V4M7 7.5l1.7 1.7M17 7.5l-1.7 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  hands: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M6 21c-1.4 0-2.5-1.4-2.5-3.2V9.6c0-.7.5-1.3 1.1-1.3s1.1.6 1.1 1.3v4.3M9 21c-1.4 0-2.5-1.4-2.5-3.2V7.2c0-.7.5-1.3 1.1-1.3s1.1.6 1.1 1.3v6.7M9.6 9V4.9c0-.7.5-1.3 1.1-1.3s1.1.6 1.1 1.3V13M12 13V6.4c0-.7.5-1.3 1.1-1.3s1.1.6 1.1 1.3v9.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  collection: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="4.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="3.5" y="14.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="14.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.7"/></svg>',
  star_fill: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.9l-5 2.7 1.2-5.5-4.2-3.8 5.6-.6L12 3.5Z"/></svg>',
  star_line: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3.5l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.9l-5 2.7 1.2-5.5-4.2-3.8 5.6-.6L12 3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
};

const STORE_KEY = "zikr_state_v1";

function todayKey() {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}

function loadState() {
  let raw;
  try {
    raw = JSON.parse(localStorage.getItem(STORE_KEY));
  } catch (e) {
    raw = null;
  }
  const base = {
    day: todayKey(),
    progress: {},
    favorites: [],
    tasbihTotal: 0,
    tasbihTarget: 0,
    vibrate: true
  };
  if (!raw) return base;
  if (raw.day !== todayKey()) {
    raw.day = todayKey();
    raw.progress = {};
  }
  return Object.assign(base, raw);
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function getRemaining(categoryId, itemId, total) {
  const key = categoryId + ":" + itemId;
  if (!(key in state.progress)) {
    state.progress[key] = total;
  }
  return state.progress[key];
}

function setRemaining(categoryId, itemId, value) {
  const key = categoryId + ":" + itemId;
  state.progress[key] = value;
  saveState();
}

function categoryDoneCount(cat) {
  const items = ZIKR_DATA[cat.id];
  let done = 0;
  items.forEach(function (item) {
    const remaining = getRemaining(cat.id, item.id, item.count);
    if (remaining <= 0) done++;
  });
  return { done: done, total: items.length };
}

function showToast(text) {
  const toast = document.getElementById("zikrToast");
  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 1800);
}

function currentSuggestedCategory() {
  const hour = new Date().getHours();
  let best = null;
  ZIKR_CATEGORIES.forEach(function (cat) {
    if (!cat.time.length) return;
    const [start, end] = cat.time;
    if (hour >= start && hour < end) best = cat;
  });
  return best || ZIKR_CATEGORIES[0];
}

function renderHero() {
  const cat = currentSuggestedCategory();
  const hour = new Date().getHours();
  let greeting = "اطمئنانك يبدأ بذكر قلبك، اختر وردك وابدأ";
  if (hour >= 4 && hour < 12) greeting = "صباحك ذكر ونور، هذا وقت أذكار الصباح";
  else if (hour >= 12 && hour < 15) greeting = "استعن بذكر الله في وسط يومك";
  else if (hour >= 15 && hour < 19) greeting = "مساؤك ذكر وسكينة، هذا وقت أذكار المساء";
  else greeting = "قبل أن تنام، اختم يومك بذكر الله";
  document.getElementById("heroGreeting").textContent = greeting;
  const btn = document.getElementById("heroSuggested");
  btn.textContent = cat.title;
  btn.onclick = function () {
    openCategory(cat.id);
  };
}

function renderCategoryGrid() {
  const grid = document.getElementById("categoryGrid");
  grid.innerHTML = "";
  const suggested = currentSuggestedCategory();
  ZIKR_CATEGORIES.forEach(function (cat) {
    const progress = categoryDoneCount(cat);
    const pct = Math.round((progress.done / progress.total) * 100);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "category-card" + (cat.id === suggested.id ? " is-suggested" : "");
    card.innerHTML =
      '<div class="cat-icon">' + ICONS[cat.icon] + '</div>' +
      '<h3>' + cat.title + '</h3>' +
      '<p>' + cat.subtitle + '</p>' +
      '<div class="cat-progress"><span class="cat-track"><span class="cat-fill" style="width:' + pct + '%"></span></span><span>' + progress.done + '/' + progress.total + '</span></div>';
    card.addEventListener("click", function () {
      openCategory(cat.id);
    });
    grid.appendChild(card);
  });
}

function isFavorite(categoryId, itemId) {
  return state.favorites.indexOf(categoryId + ":" + itemId) !== -1;
}

function toggleFavorite(categoryId, itemId) {
  const key = categoryId + ":" + itemId;
  const idx = state.favorites.indexOf(key);
  if (idx === -1) {
    state.favorites.push(key);
    showToast("أُضيف إلى المفضلة");
  } else {
    state.favorites.splice(idx, 1);
    showToast("أُزيل من المفضلة");
  }
  saveState();
}

const RING_RADIUS = 32;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

function buildZikrCard(cat, item) {
  const remaining = getRemaining(cat.id, item.id, item.count);
  const wrap = document.createElement("article");
  wrap.className = "zikr-card" + (remaining <= 0 ? " is-done" : "");

  const body = document.createElement("div");
  body.className = "zikr-body";
  const textEl = document.createElement("p");
  textEl.className = "zikr-text";
  textEl.textContent = item.text;
  body.appendChild(textEl);
  if (item.note) {
    const noteEl = document.createElement("p");
    noteEl.className = "zikr-note";
    noteEl.textContent = item.note;
    body.appendChild(noteEl);
  }

  const side = document.createElement("div");
  side.className = "zikr-side";

  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "zikr-fav" + (isFavorite(cat.id, item.id) ? " is-active" : "");
  favBtn.innerHTML = isFavorite(cat.id, item.id) ? ICONS.star_fill : ICONS.star_line;
  favBtn.setAttribute("aria-label", "إضافة إلى المفضلة");
  favBtn.addEventListener("click", function () {
    toggleFavorite(cat.id, item.id);
    favBtn.classList.toggle("is-active");
    favBtn.innerHTML = isFavorite(cat.id, item.id) ? ICONS.star_fill : ICONS.star_line;
    if (document.getElementById("view-favorites").classList.contains("is-active")) {
      renderFavorites();
    }
  });

  const counter = document.createElement("div");
  counter.className = "zikr-counter";
  counter.innerHTML =
    '<svg viewBox="0 0 76 76"><circle class="ring-track" cx="38" cy="38" r="' + RING_RADIUS + '"/><circle class="ring-fill" cx="38" cy="38" r="' + RING_RADIUS + '" stroke-dasharray="' + RING_CIRC + '"/></svg>' +
    '<button type="button" aria-label="اضغط للعد"><span class="count-remaining"></span><span class="count-target">من ' + item.count + '</span></button>';

  const countEl = counter.querySelector(".count-remaining");
  const ringFill = counter.querySelector(".ring-fill");
  const tapBtn = counter.querySelector("button");

  function refresh() {
    const rem = getRemaining(cat.id, item.id, item.count);
    countEl.textContent = rem;
    const doneRatio = (item.count - rem) / item.count;
    ringFill.style.strokeDashoffset = RING_CIRC * (1 - doneRatio);
    wrap.classList.toggle("is-done", rem <= 0);
  }

  tapBtn.addEventListener("click", function () {
    const rem = getRemaining(cat.id, item.id, item.count);
    const next = rem > 0 ? rem - 1 : item.count;
    setRemaining(cat.id, item.id, next);
    refresh();
    if (next === 0) {
      showToast("تم إكمال هذا الذكر");
    }
    if (navigator.vibrate && state.vibrate) navigator.vibrate(12);
    updateCategoryProgressUI(cat);
  });

  refresh();

  side.appendChild(favBtn);
  side.appendChild(counter);
  wrap.appendChild(body);
  wrap.appendChild(side);
  return wrap;
}

function updateCategoryProgressUI(cat) {
  const progress = categoryDoneCount(cat);
  const pct = Math.round((progress.done / progress.total) * 100);
  const fill = document.getElementById("categoryProgressFill");
  const label = document.getElementById("categoryProgressLabel");
  if (fill) fill.style.width = pct + "%";
  if (label) label.textContent = progress.done + " من " + progress.total + " أذكار مكتملة اليوم";
}

function openCategory(categoryId) {
  const cat = ZIKR_CATEGORIES.find(function (c) { return c.id === categoryId; });
  if (!cat) return;
  document.getElementById("categoryTitle").textContent = cat.title;
  document.getElementById("categorySubtitle").textContent = cat.subtitle;
  const list = document.getElementById("zikrList");
  list.innerHTML = "";
  ZIKR_DATA[cat.id].forEach(function (item) {
    list.appendChild(buildZikrCard(cat, item));
  });
  updateCategoryProgressUI(cat);
  navigateTo("category");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderFavorites() {
  const list = document.getElementById("favoritesList");
  const empty = document.getElementById("favoritesEmpty");
  list.innerHTML = "";
  if (!state.favorites.length) {
    empty.classList.add("is-visible");
    return;
  }
  empty.classList.remove("is-visible");
  state.favorites.forEach(function (key) {
    const [catId, itemId] = key.split(":");
    const cat = ZIKR_CATEGORIES.find(function (c) { return c.id === catId; });
    if (!cat) return;
    const item = ZIKR_DATA[catId].find(function (i) { return i.id === itemId; });
    if (!item) return;
    list.appendChild(buildZikrCard(cat, item));
  });
}

const views = ["home", "category", "tasbih", "favorites"];

function navigateTo(name) {
  views.forEach(function (v) {
    document.getElementById("view-" + v).classList.toggle("is-active", v === name);
  });
  document.querySelectorAll(".nav-link").forEach(function (link) {
    link.classList.toggle("is-active", link.dataset.nav === name || (name === "category" && link.dataset.nav === "home"));
  });
  document.getElementById("mobileNav").classList.remove("is-open");
  if (name === "favorites") renderFavorites();
  if (name === "home") {
    renderHero();
    renderCategoryGrid();
  }
  window.location.hash = name === "home" ? "" : name;
}

function initNav() {
  document.querySelectorAll("[data-nav]").forEach(function (el) {
    el.addEventListener("click", function () {
      navigateTo(el.dataset.nav);
    });
  });
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  menuToggle.addEventListener("click", function () {
    const open = mobileNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

function initTasbih() {
  const dial = document.getElementById("tasbihDial");
  const countEl = document.getElementById("tasbihCount");
  const ringFill = document.getElementById("tasbihRingFill");
  const totalEl = document.getElementById("tasbihTotal");
  const vibrateBtn = document.getElementById("tasbihVibrate");
  const resetBtn = document.getElementById("tasbihReset");
  const targetLabel = document.getElementById("tasbihTargetLabel");
  const chips = document.querySelectorAll("#tasbihTargets .chip");

  let count = 0;
  const RADIUS = 98;
  const CIRC = 2 * Math.PI * RADIUS;
  ringFill.setAttribute("stroke-dasharray", CIRC);
  ringFill.style.strokeDashoffset = CIRC;

  function refreshVibrateLabel() {
    vibrateBtn.textContent = "الاهتزاز: " + (state.vibrate ? "مفعّل" : "متوقف");
  }
  refreshVibrateLabel();

  function updateRing() {
    if (state.tasbihTarget > 0) {
      const ratio = Math.min(count / state.tasbihTarget, 1);
      ringFill.style.strokeDashoffset = CIRC * (1 - ratio);
    } else {
      ringFill.style.strokeDashoffset = CIRC;
    }
  }

  function refresh() {
    countEl.textContent = count;
    updateRing();
    totalEl.textContent = "إجمالي التسبيح المسجل: " + state.tasbihTotal;
  }

  dial.addEventListener("click", function () {
    count++;
    state.tasbihTotal++;
    if (navigator.vibrate && state.vibrate) navigator.vibrate(10);
    if (state.tasbihTarget > 0 && count === state.tasbihTarget) {
      showToast("بلغت هدفك: " + state.tasbihTarget);
      if (navigator.vibrate && state.vibrate) navigator.vibrate([15, 60, 15]);
    }
    saveState();
    refresh();
  });

  resetBtn.addEventListener("click", function () {
    count = 0;
    refresh();
  });

  vibrateBtn.addEventListener("click", function () {
    state.vibrate = !state.vibrate;
    saveState();
    refreshVibrateLabel();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      state.tasbihTarget = parseInt(chip.dataset.target, 10);
      saveState();
      targetLabel.textContent = state.tasbihTarget > 0
        ? "الهدف الحالي " + state.tasbihTarget + " تسبيحة"
        : "العدّاد بلا حدود، اختر هدفًا أو سبّح كما شئت";
      updateRing();
    });
  });

  refresh();
}

function initFromHash() {
  const hash = window.location.hash.replace("#", "");
  if (views.indexOf(hash) !== -1 && hash !== "category") {
    navigateTo(hash);
  } else {
    navigateTo("home");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  initNav();
  initTasbih();
  initFromHash();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
});
