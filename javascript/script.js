import { fuzzyMatch, formatUrl } from "./helpers.js";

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

let createWebringList = (matchedSiteIndices, isSearching) => {
  const webringList = document.getElementById("webring-list");
  webringList.innerHTML = "";

  if (isSearching && matchedSiteIndices.length === 0) {
    const empty = document.createElement("p");
    empty.className = "font-latinMonoRegular text-mustard-500/50 py-6 text-center text-sm";
    empty.textContent = "No sites found\u2026";
    empty.setAttribute("role", "status");
    webringList.appendChild(empty);
    return;
  }

  let firstHighlightedItem = null;

  webringData.sites.forEach((site, index) => {
    const displayUrl = formatUrl(site.website);
    const isMatch = matchedSiteIndices.includes(index);
    const isDimmed = isSearching && !isMatch;
    const isOdd = index % 2 === 1;

    const listItem = document.createElement("a");
    listItem.href = site.website;
    listItem.target = "_blank";
    listItem.rel = "noopener";
    listItem.className =
      "grid grid-cols-12 sm:grid-cols-6 gap-3 sm:gap-6 py-1 -mx-1 px-1 rounded-sm transition-colors duration-150 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mustard-500";

    if (isSearching && isMatch) {
      listItem.className += " bg-mustard-500";
    } else if (!isSearching) {
      listItem.className += " hover:bg-mustard-500/20";
      if (isOdd) {
        listItem.className += " bg-mustard-500/5";
      }
    }

    if (isDimmed) {
      listItem.className += " webring-item-dimmed";
    }

    if (firstHighlightedItem === null && isSearching && isMatch) {
      firstHighlightedItem = listItem;
    }

    const name = document.createElement("span");
    name.className = "col-span-5 sm:col-span-2 font-latinRomanCaps truncate";
    name.title = site.name;
    name.textContent = site.name;
    if (isSearching && isMatch) {
      name.className += " text-burgundy-500";
    } else {
      name.className += " text-mustard-500";
    }

    const year = document.createElement("span");
    year.className = "col-span-2 sm:col-span-1 text-right font-latinRoman";
    year.style.fontVariantNumeric = "tabular-nums";
    year.textContent = site.year;
    if (isSearching && isMatch) {
      year.className += " text-burgundy-500";
    }

    const url = document.createElement("span");
    url.className =
      "col-span-5 sm:col-span-3 font-latinMonoRegular underline truncate";
    url.title = site.website;
    url.textContent = displayUrl;
    if (isSearching && isMatch) {
      url.className += " text-burgundy-500";
    } else {
      url.className += " text-mustard-400";
    }

    listItem.appendChild(name);
    listItem.appendChild(year);
    listItem.appendChild(url);
    webringList.appendChild(listItem);
  });

  if (firstHighlightedItem) {
    setTimeout(() => {
      firstHighlightedItem.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  }
};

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

  createWebringList(
    isSearching ? matchedSiteIndices : webringData.sites.map((_, i) => i),
    isSearching
  );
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
  createWebringList(
    webringData.sites.map((_, i) => i),
    false
  );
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
