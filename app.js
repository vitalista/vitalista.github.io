"use strict";

const PROJECTS = [
  {
    id: "inventory-ledger-api",
    title: "Lorem Ipsum Dolor",
    category: "backend",
    year: "2026",
    summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.",
    outcome: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    tags: ["Lorem", "Ipsum", "Dolor", "Sit"]
  },
  {
    id: "clinic-booking-portal",
    title: "Consectetur Adipiscing Elit",
    category: "full-stack",
    year: "2025",
    summary: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla.",
    outcome: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    tags: ["Amet", "Consectetur", "Elit", "Tempor"]
  },
  {
    id: "invoice-tax-calculator",
    title: "Sed Do Eiusmod Tempor",
    category: "frontend",
    year: "2025",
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

  const actionBtn = createElement("button", "card-action", "View Details");
  actionBtn.type = "button";
  actionBtn.addEventListener("click", () => onSelect(project));

  const body = createElement("div");
  body.append(meta, title, summary, tagList);

  card.append(body, actionBtn);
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
  const resultsCount = document.getElementById("results-count");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const dialog = document.getElementById("project-dialog");
  const dialogClose = document.getElementById("dialog-close");
  const yearEl = document.getElementById("current-year");

  if (!grid || !resultsCount || !dialog || !dialogClose) {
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
    document.getElementById("dialog-summary").textContent = project.summary;
    document.getElementById("dialog-outcome").textContent = project.outcome;

    const dialogTags = document.getElementById("dialog-tags");
    dialogTags.replaceChildren();
    project.tags.forEach((tagText) => {
      dialogTags.appendChild(createElement("li", "tag", tagText));
    });

    dialog.showModal();
  };

  const renderProjects = (filter) => {
    const filtered = filter === "all"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === filter);

    grid.replaceChildren();
    filtered.forEach((project) => {
      grid.appendChild(buildProjectCard(project, openProjectDialog));
    });

    const label = filtered.length === 1 ? "project" : "projects";
    resultsCount.textContent = `Showing ${filtered.length} ${label}`;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter || "all";
      filterButtons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-pressed", String(isCurrent));
      });
      renderProjects(selectedFilter);
    });
  });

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

  renderProjects("all");
}

document.addEventListener("DOMContentLoaded", initPortfolio);
