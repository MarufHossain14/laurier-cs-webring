import { formatUrl, siteMatches } from "../domain/sites.js";

const MOBILE_BREAKPOINT = 640;

function getAnimationDuration(prefersReducedMotion) {
  return prefersReducedMotion.matches ? 0 : 750;
}

function createChartNodes(sites, containerId) {
  return sites.map((site, index) => ({
    ...site,
    id: `${containerId}-node-${index}`,
  }));
}

function createRingChart({ container, sites }) {
  if (!container) {
    return null;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  let width = container.clientWidth;
  let height = container.clientHeight;

  const nodeRadius = 8;
  const defaultNodeColor = "#D4C0FF";
  const highlightedNodeColor = "#3B0A78";
  const defaultEdgeColor = "#CDB7F3";

  const nodes = createChartNodes(sites, container.id);
  const links = nodes.map((site, index) => ({
    source: site.id,
    target: nodes[(index + 1) % nodes.length].id,
  }));

  const svg = d3
    .select(container)
    .append("svg")
    .attr("width", "100%")
    .attr("height", "100%")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "graphics-document")
    .attr(
      "aria-label",
      "Interactive webring graph - drag to rearrange, click nodes to visit sites"
    )
    .style("background-color", "rgba(255, 255, 255, 0.72)")
    .style("cursor", "move");

  const g = svg.append("g");

  const zoom = d3
    .zoom()
    .scaleExtent([0.1, 4])
    .on("zoom", (event) => {
      g.attr("transform", event.transform);
    });

  svg.call(zoom);

  const simulation = d3
    .forceSimulation(nodes)
    .force(
      "link",
      d3
        .forceLink(links)
        .id((d) => d.id)
        .distance(100)
    )
    .force("charge", d3.forceManyBody().strength(-100))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collision", d3.forceCollide().radius(nodeRadius * 2))
    .alphaDecay(0.02)
    .velocityDecay(0.4);

  const link = g
    .append("g")
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("stroke", defaultEdgeColor)
    .attr("stroke-opacity", 1)
    .attr("stroke-width", 1);

  const node = g
    .append("g")
    .selectAll("g")
    .data(nodes)
    .enter()
    .append("g")
    .attr("tabindex", "0")
    .attr("role", "link")
    .attr("aria-label", (d) => `${d.name} (${d.year}) - ${d.website}`)
    .call(
      d3
        .drag()
        .on("start", dragStarted)
        .on("drag", dragged)
        .on("end", dragEnded)
    );

  node
    .append("circle")
    .attr("r", nodeRadius)
    .attr("fill", defaultNodeColor)
    .style("transition", "fill 0.15s ease")
    .on("mouseover", handleMouseOver)
    .on("mouseout", handleMouseOut)
    .on("click", handleClick);

  node
    .on("keydown", function onKeyDown(event, d) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        window.open(d.website, "_blank", "noopener");
      }
    })
    .on("focus", function onFocus(event, d) {
      d3.select(this).select("circle").attr("fill", highlightedNodeColor);
      d3.select(this).select("text").attr("font-weight", "600");
    })
    .on("blur", function onBlur(event, d) {
      d3.select(this).select("circle").attr("fill", getNodeColor(d, ""));
      d3.select(this).select("text").attr("font-weight", null);
    });

  node
    .append("text")
    .attr("class", "font-latinMonoCondOblique")
    .attr("dx", 12)
    .attr("dy", 4)
    .text((d) => formatUrl(d.website))
    .attr("fill", "#330072")
    .style("font-size", "12px")
    .style("pointer-events", "none");

  const statsDisplay = svg
    .append("text")
    .attr("class", "font-latinMonoCondOblique italic")
    .attr("id", "stats-display")
    .attr("x", 10)
    .attr("y", height - 13)
    .attr("fill", "#3B0A78")
    .attr("font-size", "1rem");

  const statsBackground = svg
    .append("rect")
    .attr("id", "stats-background")
    .attr("fill", "#FFFDF9")
    .attr("opacity", 0.85)
    .attr("x", 5)
    .attr("y", height - 30)
    .attr("rx", 5)
    .attr("ry", 5);

  statsBackground.raise();
  statsDisplay.raise();

  let currentSearchTerm = "";

  function updateStats(highlightedNodes) {
    const totalNodes = nodes.length;
    const statsText = currentSearchTerm
      ? `Sites: ${totalNodes} | Highlighted: ${highlightedNodes}`
      : `Sites: ${totalNodes}`;

    statsDisplay.text(statsText);

    const textWidth = statsDisplay.node().getComputedTextLength();
    statsBackground.attr("width", textWidth + 20).attr("height", 25);
  }

  function fitToView(targetNodes = nodes, scalePadding = 0.7) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    targetNodes.forEach((entry) => {
      minX = Math.min(minX, entry.x);
      minY = Math.min(minY, entry.y);
      maxX = Math.max(maxX, entry.x);
      maxY = Math.max(maxY, entry.y);
    });

    const padding = 50;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    const scale = Math.min(width / (maxX - minX), height / (maxY - minY)) * scalePadding;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const transform = d3.zoomIdentity
      .translate(width / 2, height / 2)
      .scale(scale)
      .translate(-centerX, -centerY);

    const duration = getAnimationDuration(prefersReducedMotion);
    if (duration > 0) {
      svg.transition().duration(duration).call(zoom.transform, transform);
    } else {
      svg.call(zoom.transform, transform);
    }
  }

  function ticked() {
    link
      .attr("x1", (d) => d.source.x)
      .attr("y1", (d) => d.source.y)
      .attr("x2", (d) => d.target.x)
      .attr("y2", (d) => d.target.y);

    node.attr("transform", (d) => `translate(${d.x},${d.y})`);
  }

  function dragStarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();

    svg.style("cursor", "grabbing");
    document.body.style.userSelect = "none";
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragEnded(event, d) {
    if (!event.active) simulation.alphaTarget(0);

    svg.style("cursor", "grab");
    document.body.style.userSelect = "";
    d.fx = null;
    d.fy = null;
  }

  function handleMouseOver() {
    d3.select(this).attr("fill", highlightedNodeColor);
    svg.style("cursor", "pointer");
  }

  function handleMouseOut(event, d) {
    d3.select(this).attr("fill", getNodeColor(d, currentSearchTerm));
    svg.style("cursor", "move");
  }

  function handleClick(event, d) {
    window.open(d.website, "_blank", "noopener");
  }

  function getNodeColor(d, searchTerm) {
    if (!searchTerm) {
      return defaultNodeColor;
    }

    return siteMatches(d, searchTerm) ? highlightedNodeColor : defaultNodeColor;
  }

  function getMatchingNodes(searchTerm) {
    const normalizedSearchTerm = searchTerm.toLowerCase();

    return normalizedSearchTerm
      ? nodes.filter((entry) => siteMatches(entry, normalizedSearchTerm))
      : [];
  }

  function syncSearchState(searchTerm) {
    currentSearchTerm = searchTerm.toLowerCase();

    node
      .selectAll("circle")
      .attr("fill", (d) => getNodeColor(d, currentSearchTerm));
  }

  function updateSearch(searchTerm) {
    syncSearchState(searchTerm);
    const matchingNodes = getMatchingNodes(searchTerm);
    updateStats(matchingNodes.length);

    if (matchingNodes.length > 0) {
      fitToView(matchingNodes, 0.9);
    } else {
      fitToView();
    }
  }

  simulation.on("tick", () => {
    ticked();

    if (simulation.alpha() < 0.1) {
      simulation.alphaTarget(0);
      fitToView();
      simulation.on("tick", ticked);
    }
  });

  function handleResize() {
    width = container.clientWidth;
    height = container.clientHeight;

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    statsDisplay.attr("y", height - 13);
    statsBackground.attr("y", height - 30);

    simulation.force("center", d3.forceCenter(width / 2, height / 2));
    simulation.alpha(0.3).restart();
  }

  window.addEventListener("resize", handleResize);
  updateStats(0);

  return {
    updateSearch,
    destroy() {
      window.removeEventListener("resize", handleResize);
      simulation.stop();
      svg.remove();
    },
  };
}

export function initRingCharts({ sites, getSearchTerm }) {
  let activeChart = null;
  let activeMode = null;

  function getMode() {
    return window.innerWidth < MOBILE_BREAKPOINT ? "mobile" : "desktop";
  }

  function buildChart(searchTerm = "") {
    const mode = getMode();
    if (mode === activeMode && activeChart) {
      activeChart.updateSearch(searchTerm);
      return;
    }

    activeChart?.destroy();

    const containerId =
      mode === "mobile" ? "chart-container-mobile" : "chart-container";
    const container = document.getElementById(containerId);

    activeChart = createRingChart({ container, sites });
    activeMode = mode;

    if (searchTerm) {
      activeChart?.updateSearch(searchTerm);
    }
  }

  function handleResize() {
    buildChart(getSearchTerm());
  }

  buildChart(getSearchTerm());
  window.addEventListener("resize", handleResize);

  return {
    updateSearch(searchTerm) {
      buildChart(searchTerm);
    },
    destroy() {
      window.removeEventListener("resize", handleResize);
      activeChart?.destroy();
    },
  };
}
