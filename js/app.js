const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const toast = document.querySelector("#toast");
let toastTimer;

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
  const response = await fetch(url, { cache: "no-cache" });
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
    const [publicationItems, fdpItems, careerItems] = await Promise.all([
      loadData("./data/publications.json"),
      loadData("./data/fdps.json"),
      loadData("./data/career.json"),
    ]);
    renderPublications(publicationItems);
    renderFdps(fdpItems);
    renderCareer(careerItems);
  } catch (error) {
    console.error("Portfolio content could not be loaded:", error);
    document.querySelectorAll("#publications-grid, #fdps-grid, #career-timeline").forEach((container) => {
      showMessage(container, "Some portfolio content could not be loaded. Please refresh the page or check the JSON data files.", true);
    });
  }
}

initializePortfolio();
