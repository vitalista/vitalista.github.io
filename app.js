"use strict";

const PROJECTS = [
  {
    id: "megamanpower",
    title: "Mega Manpower",
    category: "full-stack",
    year: "2025",
    image: "megamanpower.png",
    url: "https://megamanpower.app",
    summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.",
    outcome: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    tags: ["Lorem", "Ipsum", "Dolor", "Sit"]
  },
  {
    id: "timeman",
    title: "Time M.A.N.",
    category: "full-stack",
    year: "2025",
    image: "timeman.png",
    url: "https://timeman.works",
    summary: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla.",
    outcome: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    tags: ["Amet", "Consectetur", "Elit", "Tempor"]
  },
  {
    id: "checkapp",
    title: "CheckApp",
    category: "full-stack",
    year: "2026",
    image: "checkapp.png",
    url: "https://checkapp.now",
    summary: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.",
    outcome: "Totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt.",
    tags: ["Labore", "Dolore", "Magna"]
  }
];

const CATEGORY_LABELS = {
  "full-stack": "Full-Stack",
  backend: "Backend",
  frontend: "Frontend"
};

/**
 * Create a DOM element with optional class name and text content.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createElement(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

/**
 * Build a single project card element without using innerHTML.
 * @param {object} project
 * @param {(project: object) => void} onSelect
 * @returns {HTMLElement}
 */
function buildProjectCard(project, onSelect) {
  const card = createElement("article", "project-card");

  const thumb = createElement("img", "project-thumb");
  thumb.src = project.image;
  thumb.alt = `${project.title} screenshot`;
  thumb.loading = "lazy";

  const meta = createElement("div", "project-meta");
  const categoryLabel = CATEGORY_LABELS[project.category] || project.category;
  meta.append(
    createElement("span", "", categoryLabel),
    createElement("span", "", project.year)
  );

  const title = createElement("h3", "project-title", project.title);
  const summary = createElement("p", "project-desc", project.summary);

  const tagList = createElement("ul", "tag-list");
  project.tags.forEach((tagText) => {
    tagList.appendChild(createElement("li", "tag", tagText));
  });

  const actions = createElement("div", "card-actions");

  const actionBtn = createElement("button", "card-action", "View Details");
  actionBtn.type = "button";
  actionBtn.addEventListener("click", () => onSelect(project));

  const visitLink = createElement("a", "card-link", "Visit Site");
  visitLink.href = project.url;
  visitLink.target = "_blank";
  visitLink.rel = "noopener noreferrer";

  actions.append(actionBtn, visitLink);

  const body = createElement("div");
  body.append(thumb, meta, title, summary, tagList);

  card.append(body, actions);
  return card;
}

const THEME_STORAGE_KEY = "portfolio-theme";

/**
 * Resolve and apply the initial theme, then wire the dark mode toggle button.
 */
function initTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) {
    return;
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let currentTheme = savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : (prefersDark ? "dark" : "light");

  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    toggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
  };

  applyTheme(currentTheme);

  toggleBtn.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(currentTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
  });
}

/**
 * Initialize portfolio interactions once DOM is ready.
 */
function initPortfolio() {
  initTheme();
  const grid = document.getElementById("project-grid");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const dialog = document.getElementById("project-dialog");
  const dialogClose = document.getElementById("dialog-close");
  const yearEl = document.getElementById("current-year");

  if (!grid || !dialog || !dialogClose) {
    return;
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  let lastTrigger = null;

  const openProjectDialog = (project) => {
    lastTrigger = document.activeElement;
    document.getElementById("dialog-category").textContent =
      `${CATEGORY_LABELS[project.category] || project.category} · ${project.year}`;
    document.getElementById("dialog-title").textContent = project.title;
    const dialogImage = document.getElementById("dialog-image");
    dialogImage.src = project.image;
    dialogImage.alt = `${project.title} screenshot`;
    document.getElementById("dialog-summary").textContent = project.summary;
    document.getElementById("dialog-outcome").textContent = project.outcome;
    document.getElementById("dialog-link").href = project.url;

    const dialogTags = document.getElementById("dialog-tags");
    dialogTags.replaceChildren();
    project.tags.forEach((tagText) => {
      dialogTags.appendChild(createElement("li", "tag", tagText));
    });

    dialog.showModal();
  };

  const renderProjects = () => {
    grid.replaceChildren();
    PROJECTS.forEach((project) => {
      grid.appendChild(buildProjectCard(project, openProjectDialog));
    });
  };

  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
  });

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  renderProjects();
}

document.addEventListener("DOMContentLoaded", initPortfolio);
