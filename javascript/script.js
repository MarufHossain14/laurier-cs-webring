import { webringData } from "../data/sites.js";
import { repoUrl } from "../data/site-config.js";
import {
  getMatchedSiteIndices,
  getRingNavigationTarget,
  parseHashFragment,
} from "./domain/sites.js";
import { initRingCharts } from "./features/ring-chart.js";
import { renderWebringList } from "./features/webring-list.js";

function logConsoleMessage() {
  console.log(
    "%c\u{1F44B} Hey there" +
      "\n\n%cLooks like you're poking around in the console. Why not add your site to the webring?" +
      `\n\n%c\u2192 ${repoUrl}`,
    "font-size: 18px; font-weight: bold; color: #FF3366;",
    "font-size: 14px; color: #00FF00;",
    "font-size: 14px; color: #3399FF; text-decoration: underline;"
  );
}

let debounceTimer = null;
function debounce(fn, ms) {
  return (...args) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fn(...args), ms);
  };
}

function updateSearchUI(inputId, term, matchedCount, totalCount) {
  const countEl = document.getElementById(
    inputId === "search" ? "search-count" : "search-count-mobile"
  );
  const clearBtn = document.getElementById(
    inputId === "search" ? "search-clear" : "search-clear-mobile"
  );

  if (term.length > 0) {
    countEl.textContent = `${matchedCount}/${totalCount}`;
    countEl.hidden = false;
    clearBtn.hidden = false;
  } else {
    countEl.hidden = true;
    clearBtn.hidden = true;
  }
}

function setInputValues(value) {
  ["search", "search-mobile"].forEach((inputId) => {
    const input = document.getElementById(inputId);
    if (input && input.value !== value) {
      input.value = value;
    }
  });
}

function filterWebring(searchTerm) {
  const isSearching = searchTerm.length > 0;
  const matchedSiteIndices = getMatchedSiteIndices(webringData.sites, searchTerm);

  renderWebringList({
    container: document.getElementById("webring-list"),
    sites: webringData.sites,
    matchedSiteIndices,
    isSearching,
  });

  return matchedSiteIndices;
}

function applySearch(value, chartController) {
  const matchedSiteIndices = filterWebring(value);
  const totalCount = webringData.sites.length;

  ["search", "search-mobile"].forEach((inputId) => {
    updateSearchUI(inputId, value, matchedSiteIndices.length, totalCount);
  });

  chartController.updateSearch(value);
}

function renderDefaultState() {
  filterWebring("");

  ["search", "search-mobile"].forEach((inputId) => {
    updateSearchUI(inputId, "", webringData.sites.length, webringData.sites.length);
  });
}

const debouncedSearch = debounce((value, chartController) => {
  applySearch(value, chartController);
}, 120);

function clearSearch(inputId, chartController) {
  const input = document.getElementById(inputId);
  input.value = "";
  input.focus();
  setInputValues("");
  applySearch("", chartController);
}

function navigateWebring() {
  const targetSite = getRingNavigationTarget(
    webringData.sites,
    parseHashFragment()
  );

  if (!targetSite) return;

  const redirectEl = document.querySelector("main") || document.body;
  redirectEl.textContent = "";
  const msg = document.createElement("p");
  msg.className = "p-6 font-latinMonoCondOblique text-mustard-100";
  msg.textContent = "Redirecting\u2026";
  msg.setAttribute("role", "status");
  msg.setAttribute("aria-live", "polite");
  redirectEl.appendChild(msg);

  window.location.href = targetSite.website;
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.location.hash.includes("?nav=")) {
    navigateWebring();
    return;
  }

  const desktopInput = document.getElementById("search");
  const mobileInput = document.getElementById("search-mobile");
  const getSearchTerm = () => desktopInput?.value || mobileInput?.value || "";
  const chartController = initRingCharts({
    sites: webringData.sites,
    getSearchTerm,
  });

  logConsoleMessage();
  renderDefaultState();

  const initialFragment = parseHashFragment();
  if (initialFragment) {
    setInputValues(initialFragment);
    applySearch(initialFragment, chartController);
  }

  desktopInput.addEventListener("input", (e) => {
    setInputValues(e.target.value);
    debouncedSearch(e.target.value, chartController);
  });
  mobileInput.addEventListener("input", (e) => {
    setInputValues(e.target.value);
    debouncedSearch(e.target.value, chartController);
  });

  document
    .getElementById("search-clear")
    .addEventListener("click", () => clearSearch("search", chartController));
  document
    .getElementById("search-clear-mobile")
    .addEventListener("click", () =>
      clearSearch("search-mobile", chartController)
    );

  window.addEventListener("hashchange", () => {
    if (window.location.hash.includes("?nav=")) {
      navigateWebring();
      return;
    }

    const fragment = parseHashFragment();
    setInputValues(fragment);
    applySearch(fragment, chartController);
  });
});
