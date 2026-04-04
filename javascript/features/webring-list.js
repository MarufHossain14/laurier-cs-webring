import {formatUrl} from "../helpers.js";
export function renderWebringList({
    container,
    sites,
    matchedSiteIndices,
    isSearching,
}) {
    container.innerHTML = "";

    //If we're searching and there are no matches, show a message
    if (isSearching && matchedSiteIndices.length === 0) {
        const empty = document.createElement("p");
      empty.className = "font-latinMonoRegular text-plum-400/60 py-6 text-center text-sm";
        empty.textContent = "No sites found...";
        container.appendChild(empty);
        return;
    }

      let firstHighlightedItem = null;

      // Loop through all sites and create list items
    sites.forEach((site, index) => {
    const displayUrl = formatUrl(site.website);
    const isMatch = matchedSiteIndices.includes(index);
    const isDimmed = isSearching && !isMatch;
    // const isOdd = index % 2 === 1;

    const listItem = document.createElement("a");
    listItem.href = site.website;
    listItem.target = "_blank";
    listItem.rel = "noopener";
    listItem.className =
      "grid grid-cols-12 sm:grid-cols-6 gap-3 sm:gap-6 py-3 px-3 rounded-2xl border border-transparent transition-all duration-150 no-underline bg-white/65 backdrop-blur-sm shadow-[0_8px_18px_rgba(59,10,120,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-400";

    if (isSearching && isMatch) {
      listItem.className += " bg-plum-500 text-white shadow-[0_14px_26px_rgba(59,10,120,0.22)] border-plum-500/20";
    } else if (!isSearching) {
      listItem.className += " hover:bg-lilac-50 hover:border-lilac-100";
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
      name.className += " text-white";
    } else {
      name.className += " text-plum-500";
    }

    const year = document.createElement("span");
    year.className = "col-span-2 sm:col-span-1 text-right font-latinRoman";
    year.style.fontVariantNumeric = "tabular-nums";
    year.textContent = site.year;
    if (isSearching && isMatch) {
      year.className += " text-white";
    } else {
      year.className += " text-plum-400";
    }

    const url = document.createElement("span");
    url.className =
      "col-span-5 sm:col-span-3 font-latinMonoRegular underline truncate";
    url.title = site.website;
    url.textContent = displayUrl;
    if (isSearching && isMatch) {
      url.className += " text-white/90";
    } else {
      url.className += " text-plum-400";
    }

    listItem.appendChild(name);
    listItem.appendChild(year);
    listItem.appendChild(url);
    container.appendChild(listItem);
  });

  if (firstHighlightedItem) {
    setTimeout(() => {
      firstHighlightedItem.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  }

}



  