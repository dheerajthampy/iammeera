const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const toast = document.querySelector("#toast");
let toastTimer;
let videos = [];

function getPreferredTheme() {
  const savedTheme = localStorage.getItem("meera-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setTheme(theme) {
  root.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.title = `Switch to ${nextTheme} mode`;
}

setTheme(getPreferredTheme());

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("meera-portfolio-theme", nextTheme);
  setTheme(nextTheme);
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  }
});

function element(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showMessage(container, message, isError = false) {
  container.replaceChildren(element("p", isError ? "error-message" : "loading-message", message));
}

async function loadData(path) {
  const url = new URL(path, document.baseURI);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url.pathname}: HTTP ${response.status}`);
  return response.json();
}

function makeCopyButton(label, content, format) {
  const button = element("button", "copy-button");
  button.type = "button";
  button.dataset.copy = content;
  button.dataset.format = format;
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3M5 8h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z");
  icon.append(path);
  button.append(icon, document.createTextNode(label));
  return button;
}

function renderVideos(items) {
  const container = document.querySelector("#videos-grid");
  if (!items.length) {
    container.replaceChildren(element("p", "empty-message", "No videos in this category yet."));
    return;
  }

  const cards = items.map((video) => {
    const article = element("article", "video-card");
    const frame = document.createElement("iframe");
    frame.className = "video-frame";
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}`;
    frame.title = video.title;
    frame.loading = "lazy";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;

    const info = element("div", "video-info");
    info.append(element("span", "card-kicker", video.categoryLabel));
    info.append(element("h3", "", video.title));
    info.append(element("p", "", video.description));
    if (video.placeholder) info.append(element("small", "placeholder-note", video.note));
    article.append(frame, info);
    return article;
  });
  container.replaceChildren(...cards);
}

function renderPublications(items) {
  const container = document.querySelector("#publications-grid");
  if (!items.length) {
    showMessage(container, "No research items have been added yet.");
    return;
  }
  const cards = items.map((item) => {
    const article = element("article", "publication-card");
    article.append(element("span", "card-kicker", item.type));
    article.append(element("h3", "", item.title));
    const metadata = [item.venue, item.date].filter(Boolean).join(" · ");
    if (metadata) article.append(element("p", "publication-meta", metadata));
    article.append(element("p", "", item.summary));

    const actions = element("div", "publication-actions");
    actions.append(makeCopyButton("Copy citation", item.citation, "citation"));
    if (item.bibtex) actions.append(makeCopyButton("Copy BibTeX", item.bibtex, "BibTeX"));
    article.append(actions);
    return article;
  });
  container.replaceChildren(...cards);
}

function renderFdps(items) {
  const container = document.querySelector("#fdps-grid");
  if (!items.length) {
    showMessage(container, "No faculty development activities have been added yet.");
    return;
  }
  const cards = items.map((item) => {
    const article = element("article", "fdp-card");
    article.append(element("span", "card-kicker", item.type));
    article.append(element("h3", "", item.title));
    if (item.organizer) article.append(element("p", "", item.organizer));
    const meta = element("div", "fdp-meta");
    meta.append(element("span", "", item.date));
    if (item.duration) meta.append(element("span", "", item.duration));
    article.append(meta);
    return article;
  });
  container.replaceChildren(...cards);
}

function renderCareer(items) {
  const container = document.querySelector("#career-timeline");
  if (!items.length) {
    showMessage(container, "No career history has been added yet.");
    return;
  }
  const entries = items.map((item) => {
    const article = element("article", "timeline-entry");
    article.append(element("span", "timeline-marker"));
    article.firstElementChild.setAttribute("aria-hidden", "true");
    article.append(element("div", "timeline-period", item.period));

    const details = element("div", "timeline-details");
    details.append(element("h3", "", item.role));
    details.append(element("p", "", item.organization));
    if (item.detail) details.append(element("span", "timeline-location", item.detail));
    article.append(details);
    if (item.current) article.append(element("span", "current-badge", "Current"));
    return article;
  });
  container.replaceChildren(...entries);
}

document.querySelector(".filter-bar").addEventListener("click", (event) => {
  const button = event.target.closest("[data-video-filter]");
  if (!button) return;
  const category = button.dataset.videoFilter;
  document.querySelectorAll("[data-video-filter]").forEach((filterButton) => {
    const selected = filterButton === button;
    filterButton.classList.toggle("is-active", selected);
    filterButton.setAttribute("aria-pressed", String(selected));
  });
  renderVideos(category === "all" ? videos : videos.filter((video) => video.category === category));
});

async function copyText(text) {
  if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable in this browser context.");
  await navigator.clipboard.writeText(text);
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  button.disabled = true;
  try {
    await copyText(button.dataset.copy);
    showToast(`${button.dataset.format} copied to clipboard.`);
  } catch (error) {
    console.error("Copy action failed:", error);
    showToast(`Could not copy ${button.dataset.format}. Check clipboard permissions.`);
  } finally {
    button.disabled = false;
  }
});

async function initializePortfolio() {
  try {
    const [videoItems, publicationItems, fdpItems, careerItems] = await Promise.all([
      loadData("./data/videos.json"),
      loadData("./data/publications.json"),
      loadData("./data/fdps.json"),
      loadData("./data/career.json"),
    ]);
    videos = videoItems;
    renderVideos(videos);
    renderPublications(publicationItems);
    renderFdps(fdpItems);
    renderCareer(careerItems);
  } catch (error) {
    console.error("Portfolio content could not be loaded:", error);
    document.querySelectorAll("#videos-grid, #publications-grid, #fdps-grid, #career-timeline").forEach((container) => {
      showMessage(container, "Some portfolio content could not be loaded. Please refresh the page or check the JSON data files.", true);
    });
  }
}

initializePortfolio();
