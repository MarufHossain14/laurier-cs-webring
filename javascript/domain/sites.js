export function formatUrl(url) {
  return url
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/$/, "")
    .replace(/^www\./, "");
}

export function fuzzyMatchUrl(searchTerm, target) {
  const searchTermFormatted = formatUrl(searchTerm);
  const targetFormatted = formatUrl(target);

  return (
    searchTermFormatted.includes(targetFormatted) ||
    targetFormatted.includes(searchTermFormatted)
  );
}

export function siteMatches(site, term) {
  const normalizedTerm = term.toLowerCase();

  return (
    site.name.toLowerCase().includes(normalizedTerm) ||
    fuzzyMatchUrl(site.website.toLowerCase(), normalizedTerm) ||
    site.year.toString().includes(normalizedTerm)
  );
}

export function getMatchedSiteIndices(sites, searchTerm) {
  const normalizedTerm = searchTerm.toLowerCase();

  if (!normalizedTerm) {
    return sites.map((_, index) => index);
  }

  return sites.reduce((matches, site, index) => {
    if (siteMatches(site, normalizedTerm)) {
      matches.push(index);
    }

    return matches;
  }, []);
}

export function parseHashFragment(hash = window.location.hash) {
  const rawFragment = hash.startsWith("#") ? hash.slice(1) : hash;
  return decodeURIComponent(rawFragment);
}

export function getRingNavigationTarget(sites, fragment) {
  if (!fragment.includes("?")) {
    return null;
  }

  const [currentSite, query] = fragment.split("?");
  const params = new URLSearchParams(query);
  const nav = params.get("nav");
  const navTrimmed = nav ? nav.replace(/\/+$/, "").trim() : "";

  if (!nav || !["next", "prev"].includes(navTrimmed)) {
    return null;
  }

  const matches = sites.filter((site) => fuzzyMatchUrl(currentSite, site.website));
  if (matches.length === 0) {
    return null;
  }

  if (matches.length > 1) {
    throw new Error(
      `Cannot calculate navigation state because multiple URLs matched ${currentSite}`
    );
  }

  const currentIndex = sites.findIndex((site) =>
    fuzzyMatchUrl(currentSite, site.website)
  );
  const increment = navTrimmed === "next" ? 1 : -1;
  let nextIndex = (currentIndex + increment) % sites.length;

  if (nextIndex < 0) {
    nextIndex = sites.length - 1;
  }

  return sites[nextIndex] ?? null;
}
