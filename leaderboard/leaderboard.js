// Displayed scores are sample values scaled for the selected time period.
const periodMultipliers = {
  week: 1,
  month: 0.72,
  all: 2.35
};

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const themeLabel = document.querySelector(".theme-label");

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  localStorage.setItem("leaderboard-theme", theme);
  themeToggle?.setAttribute("aria-pressed", String(isDark));
  themeToggle?.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  if (themeIcon) themeIcon.textContent = isDark ? "☀" : "☾";
  if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#171915" : "#f1f0e9");
}

// The HTML sets the initial theme before paint; this syncs the control and storage.
const initialTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
setTheme(initialTheme);

themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

const tabs = document.querySelectorAll(".tab");
const scoreElements = document.querySelectorAll("[data-base-score]");

function formatPoints(value) {
  return Math.round(value).toLocaleString("en-US");
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    const multiplier = periodMultipliers[tab.dataset.period];
    scoreElements.forEach((element) => {
      const baseScore = Number(element.dataset.baseScore);
      element.firstChild.textContent = `${formatPoints(baseScore * multiplier)} `;
    });
  });
});

const search = document.querySelector("#player-search");

// Search both the main list and podium without changing the displayed rankings.
search?.addEventListener("input", () => {
  const query = search.value.trim().toLowerCase();
  document.querySelectorAll(".rank-row").forEach((row) => {
    row.classList.toggle("hidden", !row.dataset.name.toLowerCase().includes(query));
  });

  document.querySelectorAll(".podium-card").forEach((card) => {
    const name = card.querySelector("h2").textContent.toLowerCase();
    card.style.display = name.includes(query) || !query ? "" : "none";
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
