import { fuzzyMatch, formatUrl } from "./helpers.js";
import { webringData } from "../data/sites.js";
import { renderWebringList } from "./features/webring-list.js";


let logConsoleMessage = () => {
  console.log(
    "%c\u{1F44B} Hey there" +
      "\n\n%cLooks like you're poking around in the console. Why not add your site to the webring?" +
      "\n\n%c\u2192 https://github.com/your-org/laurier-webring",
    "font-size: 18px; font-weight: bold; color: #FF3366;",
    "font-size: 14px; color: #00FF00;",
    "font-size: 14px; color: #3399FF; text-decoration: underline;"
  );
};

function siteMatches(site, term) {
  return (
    site.name.toLowerCase().includes(term) ||
    fuzzyMatch(site.website.toLowerCase(), term) ||
    site.year.toString().includes(term)
  );
}

let debounceTimer = null;
function debounce(fn, ms) {
  return (...args) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fn(...args), ms);
  };
}

function updateSearchUI(inputId, term) {
  const countEl = document.getElementById(
    inputId === "search" ? "search-count" : "search-count-mobile"
  );
  const clearBtn = document.getElementById(
    inputId === "search" ? "search-clear" : "search-clear-mobile"
  );

  if (term.length > 0) {
    const total = webringData.sites.length;
    const matched = webringData.sites.filter((s) =>
      siteMatches(s, term.toLowerCase())
    ).length;
    countEl.textContent = `${matched}/${total}`;
    countEl.hidden = false;
    clearBtn.hidden = false;
  } else {
    countEl.hidden = true;
    clearBtn.hidden = true;
  }
}




function handleUrlFragment(searchInput) {
  const fragment = window.location.hash.slice(1);
  if (fragment) {
    searchInput.value = decodeURIComponent(fragment);
    filterWebring(fragment);
    const searchEvent = new Event("input");
    searchInput.dispatchEvent(searchEvent);
  }
}

function filterWebring(searchTerm) {
  const searchLower = searchTerm.toLowerCase();
  const isSearching = searchTerm.length > 0;
  const matchedSiteIndices = [];

  webringData.sites.forEach((site, index) => {
    if (!isSearching || siteMatches(site, searchLower)) {
      matchedSiteIndices.push(index);
    }
  });

  renderWebringList({
    container: document.getElementById("webring-list"),
    sites: webringData.sites,
    matchedSiteIndices: isSearching
      ? matchedSiteIndices
      : webringData.sites.map((_, i) => i),
    isSearching,
  });
}


 


function clearSearch(inputId) {
  const input = document.getElementById(inputId);
  input.value = "";
  input.focus();
  onSearchInput("", inputId);
}

function syncInputs(value, sourceId) {
  const otherId = sourceId === "search" ? "search-mobile" : "search";
  const otherInput = document.getElementById(otherId);
  if (otherInput && otherInput.value !== value) {
    otherInput.value = value;
    updateSearchUI(otherId, value);
  }
}

function onSearchInput(value, sourceId) {
  filterWebring(value);
  updateSearchUI(sourceId, value);
  syncInputs(value, sourceId);

  if (typeof window.highlightChartNodes === "function") {
    window.highlightChartNodes(value);
  }
}

const debouncedSearch = debounce((value, sourceId) => {
  onSearchInput(value, sourceId);
}, 120);

let navigateWebring = () => {
  const fragment = window.location.hash.slice(1);
  if (!fragment.includes("?")) return;

  const [currentSite, query] = fragment.split("?");
  const params = new URLSearchParams(query);
  const nav = params.get("nav");
  const navTrimmed = nav ? nav.replace(/\/+$/, "").trim() : "";
  if (!nav || !["next", "prev"].includes(navTrimmed)) return;

  const match = webringData.sites.filter((site) =>
    fuzzyMatch(currentSite, site.website)
  );
  if (match.length === 0) return;
  if (match.length > 1) {
    throw new Error(
      `Cannot calculate navigation state because multiple URLs matched ${currentSite}`
    );
  }

  const currIndex = webringData.sites.findIndex((site) =>
    fuzzyMatch(currentSite, site.website)
  );
  const increment = navTrimmed === "next" ? 1 : -1;
  let newIndex = (currIndex + increment) % webringData.sites.length;
  if (newIndex < 0) newIndex = webringData.sites.length - 1;
  if (!webringData.sites[newIndex]) return;

  const redirectEl = document.querySelector("main") || document.body;
  redirectEl.textContent = "";
  const msg = document.createElement("p");
  msg.className = "p-6 font-latinMonoCondOblique text-mustard-100";
  msg.textContent = "Redirecting\u2026";
  msg.setAttribute("role", "status");
  msg.setAttribute("aria-live", "polite");
  redirectEl.appendChild(msg);

  window.location.href = webringData.sites[newIndex].website;
};

document.addEventListener("DOMContentLoaded", () => {
  if (window.location.hash.includes("?nav=")) {
    navigateWebring();
  }
  const desktopInput = document.getElementById("search");
  const mobileInput = document.getElementById("search-mobile");

  logConsoleMessage();
  renderWebringList({
  container: document.getElementById("webring-list"),
  sites: webringData.sites,
  matchedSiteIndices: webringData.sites.map((_, i) => i),
  isSearching: false,
});

  handleUrlFragment(desktopInput);
  handleUrlFragment(mobileInput);

  desktopInput.addEventListener("input", (e) => {
    debouncedSearch(e.target.value, "search");
  });
  mobileInput.addEventListener("input", (e) => {
    debouncedSearch(e.target.value, "search-mobile");
  });

  document
    .getElementById("search-clear")
    .addEventListener("click", () => clearSearch("search"));
  document
    .getElementById("search-clear-mobile")
    .addEventListener("click", () => clearSearch("search-mobile"));

  window.addEventListener("hashchange", () => {
    handleUrlFragment(desktopInput);
    handleUrlFragment(mobileInput);
  });
  window.addEventListener("hashchange", navigateWebring);


});
