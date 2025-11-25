let allBrands = [];
let featuredBrands = [];
let topPicks = [];
let newBrands = [];
let currentBrand = null;
let currentBrandVideos = [];

const views = {
  home: document.getElementById("home-view"),
  add: document.getElementById("add-view"),
  brands: document.getElementById("brands-view"),
  favorites: document.getElementById("favorites-view"),
  profile: document.getElementById("profile-view"),
  brand: document.getElementById("brand-view"),
};

const splash = document.getElementById("splash-screen");
const mainSearchInput = document.getElementById("globalSearchInput");
const brandsSearchInput = document.getElementById("brandsSearchInput");
const featuredCarousel = document.getElementById("featuredCarousel");
const recentlyViewedRow = document.getElementById("recentlyViewedRow");
const topPicksGrid = document.getElementById("topPicksGrid");
const newBrandsGrid = document.getElementById("newBrandsGrid");
const allBrandsList = document.getElementById("allBrandsList");

const brandHeaderEl = document.getElementById("brandHeader");
const brandInfoEl = document.getElementById("brandInfo");
const reviewListEl = document.getElementById("reviewList");
const ratingSummaryEl = document.getElementById("brandRatingSummary");
const videoGridEl = document.getElementById("videoGrid");
const backToHomeBtn = document.getElementById("backToHomeBtn");
const favoriteBrandBtn = document.getElementById("favoriteBrandBtn");

const filterTypeEl = document.getElementById("filterType");
const filterTextureEl = document.getElementById("filterTexture");
const filterColorEl = document.getElementById("filterColor");
const filterLengthEl = document.getElementById("filterLength");

const brandReviewsPanel = document.getElementById("brandReviewsPanel");
const brandVideosPanel = document.getElementById("brandVideosPanel");
const brandTabs = document.querySelectorAll(".brand-tab");

const navItems = document.querySelectorAll(".bottom-nav .nav-item");
const headerAddVideoBtn = document.getElementById("headerAddVideoBtn");

function hideSplash() {
  if (!splash) return;
  splash.style.opacity = "0";
  setTimeout(() => splash.remove(), 400);
}

setTimeout(hideSplash, 1400);

/* View navigation */

function setActiveView(name) {
  Object.entries(views).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle("active-view", key === name);
  });

  navItems.forEach((btn) => {
    const view = btn.getAttribute("data-view");
    btn.classList.toggle("nav-item-active", view === name);
  });
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.getAttribute("data-view");
    setActiveView(view);
  });
});

if (headerAddVideoBtn) {
  headerAddVideoBtn.addEventListener("click", () => {
    setActiveView("add");
  });
}

if (backToHomeBtn) {
  backToHomeBtn.addEventListener("click", () => {
    setActiveView("home");
  });
}

/* Helpers */

function getInitials(name) {
  if (!name) return "?";
  return name.trim().charAt(0).toUpperCase();
}

function formatRating(r) {
  if (r == null) return "No rating yet";
  return r.toFixed(1) + "★";
}

function getStarEmojis(rating) {
  if (rating == null) return "☆☆☆☆☆";
  const rounded = Math.round(rating);
  return "★★★★★"
    .split("")
    .map((s, idx) => (idx < rounded ? "★" : "☆"))
    .join("");
}

function getRecentlyViewedIds() {
  try {
    const raw = localStorage.getItem("hairrevs_recent");
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr;
    return [];
  } catch {
    return [];
  }
}

function addRecentlyViewed(id) {
  const existing = getRecentlyViewedIds();
  const filtered = existing.filter((x) => x !== id);
  filtered.unshift(id);
  const trimmed = filtered.slice(0, 10);
  localStorage.setItem("hairrevs_recent", JSON.stringify(trimmed));
}

function createBrandCard(brand) {
  const card = document.createElement("article");
  card.className = "brand-card";

  const logoContent = brand.logo
    ? `<img src="${brand.logo}" alt="${brand.name} logo" />`
    : `<span>${getInitials(brand.name)}</span>`;

  card.innerHTML = `
    <div class="brand-card-top">
      <div class="brand-card-logo">
        ${logoContent}
      </div>
    </div>
    <div class="brand-card-content">
      <div class="brand-card-name">${brand.name}</div>
      <div class="brand-card-rating">${formatRating(brand.rating)}</div>
      <div class="brand-card-meta">
        <span>${brand.reviews.length || 0} reviews</span>
        <span class="tag-pill">${brand.videos.length || 0} videos</span>
      </div>
    </div>
  `;
  card.addEventListener("click", () => openBrand(brand.id));
  return card;
}

function createBrandPillCard(brand) {
  const card = document.createElement("article");
  card.className = "brand-pill-card";
  const logoContent = brand.logo
    ? `<img src="${brand.logo}" alt="${brand.name} logo" />`
    : `<span>${getInitials(brand.name)}</span>`;
  card.innerHTML = `
    <div class="brand-pill-header">
      <div class="brand-pill-logo">
        ${logoContent}
      </div>
      <div>
        <div class="brand-pill-name">${brand.name}</div>
        <div class="brand-pill-rating">${formatRating(brand.rating)}</div>
      </div>
    </div>
    <div class="brand-pill-footer">
      <span>${brand.reviews.length || 0} reviews</span>
      <span class="heart-badge">♡</span>
    </div>
  `;
  card.addEventListener("click", () => openBrand(brand.id));
  return card;
}

function createBrandListItem(brand) {
  const li = document.createElement("div");
  li.className = "brand-list-item";
  li.innerHTML = `
    <div class="brand-list-logo">
      <span>${getInitials(brand.name)}</span>
    </div>
    <div class="brand-list-text">
      <div class="brand-list-name">${brand.name}</div>
      <div class="brand-list-meta">${formatRating(brand.rating)} • ${brand.reviews.length || 0} reviews</div>
    </div>
  `;
  li.addEventListener("click", () => openBrand(brand.id));
  return li;
}

/* Populate main views */

function populateHome() {
  if (!allBrands.length) return;

  featuredBrands = allBrands.slice(0, 8);
  topPicks = allBrands
    .filter((b) => typeof b.rating === "number" && b.rating >= 4)
    .slice(0, 6);
  newBrands = allBrands.slice(-6);

  featuredCarousel.innerHTML = "";
  featuredBrands.forEach((b) => featuredCarousel.appendChild(createBrandPillCard(b)));

  topPicksGrid.innerHTML = "";
  topPicks.forEach((b) => topPicksGrid.appendChild(createBrandCard(b)));

  newBrandsGrid.innerHTML = "";
  newBrands.forEach((b) => newBrandsGrid.appendChild(createBrandCard(b)));

  renderRecentlyViewed();
}

function renderRecentlyViewed() {
  const ids = getRecentlyViewedIds();
  recentlyViewedRow.innerHTML = "";
  const section = document.getElementById("recentlyViewedSection");
  if (!ids.length) {
    if (section) section.style.display = "none";
    return;
  }
  if (section) section.style.display = "block";
  ids.forEach((id) => {
    const brand = allBrands.find((b) => b.id === id);
    if (!brand) return;
    recentlyViewedRow.appendChild(createBrandPillCard(brand));
  });
}

function populateAllBrandsList(filterTerm = "") {
  const term = filterTerm.trim().toLowerCase();
  allBrandsList.innerHTML = "";
  allBrands
    .filter((b) => !term || b.name.toLowerCase().includes(term))
    .forEach((b) => allBrandsList.appendChild(createBrandListItem(b)));
}

/* Brand detail */

function openBrand(id) {
  const brand = allBrands.find((b) => b.id === id);
  if (!brand) return;
  currentBrand = brand;
  currentBrandVideos = brand.videos || [];
  addRecentlyViewed(id);
  renderRecentlyViewed();

  const logoContent = brand.logo
    ? `<img src="${brand.logo}" alt="${brand.name} logo" />`
    : `<span>${getInitials(brand.name)}</span>`;

  brandHeaderEl.innerHTML = `
    <div class="brand-header-logo">
      ${logoContent}
    </div>
    <div class="brand-header-main">
      <h2 class="brand-header-name">${brand.name}</h2>
      <div class="brand-header-rating">${getStarEmojis(brand.rating)}<span>${formatRating(brand.rating)}</span></div>
      <div class="brand-header-count">${brand.reviews.length || 0} review(s) • ${brand.videos.length || 0} video(s)</div>
    </div>
  `;

  const infoParts = [];
  if (brand.website) {
    infoParts.push(`<div>Website: <a href="${brand.website}" target="_blank" rel="noopener noreferrer">${brand.website}</a></div>`);
  }
  if (brand.email) {
    infoParts.push(`<div>Email: <a href="mailto:${brand.email}">${brand.email}</a></div>`);
  }
  if (!infoParts.length) {
    infoParts.push("<div>Brand contact details coming soon.</div>");
  }
  brandInfoEl.innerHTML = infoParts.join("");

  renderReviews(brand);
  initVideoFilters(brand);
  applyVideoFilters();

  setActiveBrandTab("reviews");
  setActiveView("brand");
}

if (favoriteBrandBtn) {
  favoriteBrandBtn.addEventListener("click", () => {
    alert("Favorites will be saved in a future version of HairRevs.");
  });
}

function renderReviews(brand) {
  reviewListEl.innerHTML = "";
  if (!brand.reviews.length) {
    reviewListEl.innerHTML = '<div class="empty-state">No reviews yet. Be the first to share your experience.</div>';
    ratingSummaryEl.textContent = "";
    return;
  }

  const ratings = brand.reviews
    .map((r) => r.rating)
    .filter((r) => typeof r === "number");

  if (ratings.length) {
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    ratingSummaryEl.textContent = `Average rating ${avg.toFixed(1)}★ from ${ratings.length} review(s).`;
  } else {
    ratingSummaryEl.textContent = "";
  }

  brand.reviews.forEach((r) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.innerHTML = `
      <div class="review-stars">${getStarEmojis(r.rating)}</div>
      <div class="review-text">${r.text || ""}</div>
    `;
    reviewListEl.appendChild(card);
  });
}

/* Video filters - dynamic */

function initVideoFilters(brand) {
  currentBrandVideos = brand.videos || [];
  filterTypeEl.value = "";
  filterTextureEl.value = "";
  filterColorEl.value = "";
  filterLengthEl.value = "";

  updateFilterOptions();
}

function updateFilterOptions() {
  const v = currentBrandVideos || [];
  const selType = filterTypeEl.value;
  const selTexture = filterTextureEl.value;
  const selColor = filterColorEl.value;
  const selLength = filterLengthEl.value;

  function fillSelect(select, values, label, selectedValue) {
    const oldVal = selectedValue || select.value;
    select.innerHTML = "";
    const optAll = document.createElement("option");
    optAll.value = "";
    optAll.textContent = label;
    select.appendChild(optAll);
    const sorted = Array.from(values).sort();
    sorted.forEach((val) => {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = val;
      select.appendChild(o);
    });
    if (oldVal && values.has(oldVal)) {
      select.value = oldVal;
    } else {
      select.value = "";
    }
  }

  function collectValues(key, ignoreSelectKey) {
    return new Set(
      v
        .filter((video) => {
          if (ignoreSelectKey !== "type" && selType && video.type !== selType) return false;
          if (ignoreSelectKey !== "texture" && selTexture && video.texture !== selTexture) return false;
          if (ignoreSelectKey !== "color" && selColor && video.color !== selColor) return false;
          if (ignoreSelectKey !== "length" && selLength && video.length !== selLength) return false;
          return true;
        })
        .map((video) => video[key])
        .filter(Boolean)
    );
  }

  const types = collectValues("type", "type");
  const textures = collectValues("texture", "texture");
  const colors = collectValues("color", "color");
  const lengths = collectValues("length", "length");

  fillSelect(filterTypeEl, types, "All types", selType);
  fillSelect(filterTextureEl, textures, "All textures", selTexture);
  fillSelect(filterColorEl, colors, "All colors", selColor);
  fillSelect(filterLengthEl, lengths, "All lengths", selLength);
}

function applyVideoFilters() {
  const videos = currentBrandVideos || [];
  const tFilter = filterTypeEl.value;
  const txFilter = filterTextureEl.value;
  const cFilter = filterColorEl.value;
  const lFilter = filterLengthEl.value;

  const filtered = videos.filter((v) => {
    if (tFilter && v.type !== tFilter) return false;
    if (txFilter && v.texture !== txFilter) return false;
    if (cFilter && v.color !== cFilter) return false;
    if (lFilter && v.length !== lFilter) return false;
    return true;
  });

  videoGridEl.innerHTML = "";

  if (!filtered.length) {
    videoGridEl.innerHTML = '<div class="empty-state">No videos match these filters yet.</div>';
    return;
  }

  filtered.forEach((v) => {
    const card = document.createElement("article");
    card.className = "video-card";

    let embedUrl = v.url;
    const ytWatch = v.url.match(/v=([\w-]+)/);
    const ytShort = v.url.match(/youtu\.be\/([\w-]+)/);
    if (ytWatch) {
      embedUrl = `https://www.youtube.com/embed/${ytWatch[1]}`;
    } else if (ytShort) {
      embedUrl = `https://www.youtube.com/embed/${ytShort[1]}`;
    }

    const metaParts = [];
    if (v.type) metaParts.push(v.type);
    if (v.texture) metaParts.push(v.texture);
    if (v.length) metaParts.push(v.length);
    if (v.color) metaParts.push(v.color);

    card.innerHTML = `
      <div class="video-frame-wrap">
        <iframe src="${embedUrl}" allowfullscreen loading="lazy" title="${v.title || ""}"></iframe>
      </div>
      <div class="video-card-body">
        <p class="video-title">${v.title || "Video"}</p>
        <p class="video-meta">${metaParts.join(" • ")}</p>
      </div>
    `;
    videoGridEl.appendChild(card);
  });
}

[filterTypeEl, filterTextureEl, filterColorEl, filterLengthEl].forEach((el) => {
  el.addEventListener("change", () => {
    updateFilterOptions();
    applyVideoFilters();
  });
});

/* Tabs */

function setActiveBrandTab(tabName) {
  brandTabs.forEach((btn) => {
    const tab = btn.getAttribute("data-tab");
    btn.classList.toggle("brand-tab-active", tab === tabName);
  });
  if (tabName === "reviews") {
    brandReviewsPanel.classList.remove("brand-tab-panel-hidden");
    brandVideosPanel.classList.add("brand-tab-panel-hidden");
  } else {
    brandVideosPanel.classList.remove("brand-tab-panel-hidden");
    brandReviewsPanel.classList.add("brand-tab-panel-hidden");
  }
}

brandTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.getAttribute("data-tab");
    setActiveBrandTab(tab);
  });
});

/* Search */

if (mainSearchInput) {
  mainSearchInput.addEventListener("input", () => {
    const term = mainSearchInput.value.trim().toLowerCase();
    if (!term) {
      populateHome();
      return;
    }

    const filtered = allBrands.filter((b) => b.name.toLowerCase().includes(term));
    topPicksGrid.innerHTML = "";
    filtered.forEach((b) => topPicksGrid.appendChild(createBrandCard(b)));
  });
}

if (brandsSearchInput) {
  brandsSearchInput.addEventListener("input", () => {
    populateAllBrandsList(brandsSearchInput.value);
  });
}

/* See-all buttons */

document.querySelectorAll(".see-all-button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-target-view");
    if (target === "brands") {
      setActiveView("brands");
    }
  });
});

/* Add view buttons */

document.querySelectorAll(".primary-button").forEach((btn) => {
  btn.addEventListener("click", () => {
    alert("Uploading videos, brands, and reviews is coming soon in a future update!");
  });
});

/* Data loading */

async function loadData() {
  try {
    const res = await fetch("data/brands.json");
    const data = await res.json();
    allBrands = data.brands || [];

    populateHome();
    populateAllBrandsList();
  } catch (err) {
    console.error("Failed to load data", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setActiveView("home");
  loadData();
});