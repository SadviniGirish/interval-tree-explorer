// Interval Tree Explorer
// This demo uses an unbalanced BST ordered by each interval's low endpoint.
// Each node stores max = maximum high endpoint in its subtree.

class IntervalNode {
  constructor(low, high) {
    this.low = low;
    this.high = high;
    this.max = high;
    this.left = null;
    this.right = null;
  }
}

class IntervalTree {
  constructor() { this.root = null; }

  insert(low, high) {
    const node = new IntervalNode(low, high);
    if (!this.root) {
      this.root = node;
      return;
    }
    let current = this.root;
    while (true) {
      if (low < current.low || (low === current.low && high < current.high)) {
        if (!current.left) { current.left = node; break; }
        current = current.left;
      } else {
        if (!current.right) { current.right = node; break; }
        current = current.right;
      }
    }
    this.recalculateMax(this.root);
  }

  recalculateMax(node) {
    if (!node) return -Infinity;
    const leftMax = this.recalculateMax(node.left);
    const rightMax = this.recalculateMax(node.right);
    node.max = Math.max(node.high, leftMax, rightMax);
    return node.max;
  }

  searchOverlaps(queryLow, queryHigh) {
    const matches = [];
    const visited = [];
    const visit = (node) => {
      if (!node) return;
      visited.push(node);
      if (node.low <= queryHigh && queryLow <= node.high) matches.push(node);
      // A left subtree cannot overlap if its largest endpoint is below queryLow.
      if (node.left && node.left.max >= queryLow) visit(node.left);
      // All nodes in the right subtree have low >= this node's low.
      if (node.right && node.low <= queryHigh) visit(node.right);
    };
    visit(this.root);
    return { matches, visited };
  }

  inOrder() {
    const result = [];
    const walk = (node) => {
      if (!node) return;
      walk(node.left); result.push(node); walk(node.right);
    };
    walk(this.root);
    return result;
  }
}

const tree = new IntervalTree();
const initialIntervals = [[15, 20], [10, 30], [17, 19], [5, 20], [12, 15], [30, 40]];
let highlighted = new Set();
let latestQuery = null;

const $ = (id) => document.getElementById(id);
const fmt = (n) => Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3)));
const intervalText = (node) => `[${fmt(node.low)}, ${fmt(node.high)}]`;

function buildTreeNode(node) {
  if (!node) return null;
  const wrap = document.createElement("div");
  wrap.className = "tree-node-wrap";
  const card = document.createElement("div");
  card.className = "tree-node" + (highlighted.has(node) ? " match" : "");
  card.innerHTML = `<span>${intervalText(node)}</span><small>max = <span class="max-value">${fmt(node.max)}</span></small>`;
  wrap.appendChild(card);
  const children = document.createElement("div");
  children.className = "tree-children";
  let hasChild = false;
  [node.left, node.right].forEach((child) => {
    if (child) { children.appendChild(buildTreeNode(child)); hasChild = true; }
    else if (node.left || node.right) {
      const placeholder = document.createElement("div");
      placeholder.className = "tree-node-wrap";
      placeholder.style.visibility = "hidden";
      placeholder.innerHTML = '<div class="tree-node">empty</div>';
      children.appendChild(placeholder);
    }
  });
  if (hasChild) wrap.appendChild(children);
  return wrap;
}

function renderTree() {
  const container = $("tree-container");
  container.innerHTML = "";
  if (!tree.root) {
    container.innerHTML = '<p class="empty-state">No intervals yet. Insert one to build your tree.</p>';
    return;
  }
  const root = document.createElement("div");
  root.className = "tree";
  root.appendChild(buildTreeNode(tree.root));
  container.appendChild(root);
}

function renderList() {
  $("interval-list").innerHTML = "";
  tree.inOrder().forEach((node) => {
    const chip = document.createElement("span");
    chip.className = "interval-chip";
    chip.textContent = intervalText(node);
    $("interval-list").appendChild(chip);
  });
}

function renderTimeline() {
  const intervals = tree.inOrder();
  const timeline = $("timeline");
  timeline.innerHTML = "";
  if (!intervals.length) return;
  const values = intervals.flatMap(n => [n.low, n.high]);
  if (latestQuery) values.push(latestQuery.low, latestQuery.high);
  let min = Math.min(...values), max = Math.max(...values);
  if (min === max) max = min + 1;
  const span = max - min;
  const addRow = (label, low, high, match) => {
    const row = document.createElement("div"); row.className = "time-row";
    const name = document.createElement("span"); name.textContent = label;
    const track = document.createElement("div"); track.className = "time-track";
    const bar = document.createElement("div"); bar.className = "time-bar" + (match ? " match" : "");
    bar.style.left = `${((low - min) / span) * 100}%`;
    bar.style.width = `${Math.max(1, ((high - low) / span) * 100)}%`;
    track.appendChild(bar); row.append(name, track); timeline.appendChild(row);
  };
  intervals.forEach((n, i) => addRow(intervalText(n), n.low, n.high, highlighted.has(n)));
  if (latestQuery) addRow(`Query [${fmt(latestQuery.low)}, ${fmt(latestQuery.high)}]`, latestQuery.low, latestQuery.high, true);
}

function render() { renderTree(); renderList(); renderTimeline(); draw3DTree(); }

function reset() {
  tree.root = null; highlighted = new Set(); latestQuery = null;
  initialIntervals.forEach(([low, high]) => tree.insert(low, high));
  $("result-panel").className = "result-panel";
  $("result-panel").innerHTML = "<strong>Example tree loaded</strong><p>Try searching for [14, 16] or add your own interval.</p>";
  render();
}

$("insert-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const low = Number($("low-input").value), high = Number($("high-input").value);
  if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) {
    alert("Please enter valid endpoints where low is less than or equal to high."); return;
  }
  tree.insert(low, high); highlighted = new Set(); latestQuery = null;
  $("result-panel").className = "result-panel";
  $("result-panel").innerHTML = `<strong>Inserted [${fmt(low)}, ${fmt(high)}]</strong><p>The tree and subtree maximum values have been updated.</p>`;
  render();
});

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const low = Number($("query-low").value), high = Number($("query-high").value);
  if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) {
    alert("Please enter a valid query where low is less than or equal to high."); return;
  }
  latestQuery = { low, high };
  const { matches, visited } = tree.searchOverlaps(low, high);
  highlighted = new Set(matches);
  const panel = $("result-panel");
  panel.className = "result-panel" + (matches.length ? " success" : "");
  if (matches.length) {
    panel.innerHTML = `<strong>${matches.length} overlapping interval${matches.length === 1 ? "" : "s"} found</strong><p>${matches.map(intervalText).join(", ")} · Visited ${visited.length} node(s).</p>`;
  } else {
    panel.innerHTML = `<strong>No overlapping intervals found</strong><p>Visited ${visited.length} node(s). Try a different query range.</p>`;
  }
  render();
});

$("reset-button").addEventListener("click", reset);
$("year").textContent = new Date().getFullYear();
reset();


// ---------- Interactive 3D tree renderer (no external library required) ----------
const canvas3d = $("tree-3d");
const ctx3d = canvas3d.getContext("2d");
let cameraYaw = -0.55;
let cameraPitch = 0.28;
let cameraZoom = 1;
let dragging3d = false;
let lastPointer3d = { x: 0, y: 0 };

function collect3DNodes() {
  const nodes = [];
  const place = (node, depth, minX, maxX, parent = null) => {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const z = depth % 2 === 0 ? 0 : (depth % 4 === 1 ? -1 : 1);
    const item = { node, x, y: -depth * 1.35, z, parent };
    nodes.push(item);
    place(node.left, depth + 1, minX, x - 0.12, item);
    place(node.right, depth + 1, x + 0.12, maxX, item);
  };
  if (tree.root) place(tree.root, 0, -5, 5);
  return nodes;
}

function draw3DTree() {
  if (!canvas3d || !ctx3d) return;
  const rect = canvas3d.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
  if (canvas3d.width !== Math.round(width * dpr) || canvas3d.height !== Math.round(height * dpr)) {
    canvas3d.width = Math.round(width * dpr);
    canvas3d.height = Math.round(height * dpr);
  }
  ctx3d.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx3d.clearRect(0, 0, width, height);

  const nodes = collect3DNodes();
  if (!nodes.length) {
    ctx3d.fillStyle = "#8993a5";
    ctx3d.font = "13px system-ui";
    ctx3d.textAlign = "center";
    ctx3d.fillText("Insert an interval to build the 3D tree", width / 2, height / 2);
    return;
  }

  const cosY = Math.cos(cameraYaw), sinY = Math.sin(cameraYaw);
  const cosX = Math.cos(cameraPitch), sinX = Math.sin(cameraPitch);
  const scale = Math.min(width / 11, height / 7) * cameraZoom;
  const cx = width / 2, cy = height * 0.56;

  const project = (p) => {
    const rx = p.x * cosY - p.z * sinY;
    const rz = p.x * sinY + p.z * cosY;
    const ry = p.y * cosX - rz * sinX;
    const depth = p.y * sinX + rz * cosX;
    const perspective = 1 / (1 + (depth + 5) * 0.035);
    return { x: cx + rx * scale * perspective, y: cy - ry * scale * perspective, depth, perspective };
  };

  // Subtle floor grid gives the tree a 3D reference plane.
  ctx3d.save();
  ctx3d.strokeStyle = "rgba(111, 105, 180, 0.10)";
  ctx3d.lineWidth = 1;
  for (let i = -5; i <= 5; i++) {
    const a = project({ x: i, y: -5.2, z: -4 });
    const b = project({ x: i, y: -5.2, z: 4 });
    const c = project({ x: -5, y: -5.2, z: i });
    const d = project({ x: 5, y: -5.2, z: i });
    ctx3d.beginPath(); ctx3d.moveTo(a.x, a.y); ctx3d.lineTo(b.x, b.y); ctx3d.stroke();
    ctx3d.beginPath(); ctx3d.moveTo(c.x, c.y); ctx3d.lineTo(d.x, d.y); ctx3d.stroke();
  }
  ctx3d.restore();

  // Draw parent-child branches first.
  nodes.forEach(item => {
    if (!item.parent) return;
    const a = project(item.parent), b = project(item);
    ctx3d.beginPath();
    ctx3d.moveTo(a.x, a.y);
    ctx3d.lineTo(b.x, b.y);
    ctx3d.strokeStyle = "rgba(104, 91, 190, 0.58)";
    ctx3d.lineWidth = 2;
    ctx3d.stroke();
  });

  // Draw back-to-front so nearer nodes sit visually on top.
  nodes.map(item => ({ ...item, p: project(item) }))
    .sort((a, b) => a.p.depth - b.p.depth)
    .forEach(item => {
      const { x, y, perspective } = item.p;
      const radius = Math.max(12, 18 * perspective);
      const matched = highlighted.has(item.node);
      ctx3d.save();
      ctx3d.shadowColor = matched ? "rgba(23,169,149,.25)" : "rgba(81,64,202,.20)";
      ctx3d.shadowBlur = 12;
      ctx3d.beginPath(); ctx3d.arc(x, y, radius, 0, Math.PI * 2);
      ctx3d.fillStyle = matched ? "#17a995" : "#6957e8";
      ctx3d.fill();
      ctx3d.shadowBlur = 0;
      ctx3d.lineWidth = 2;
      ctx3d.strokeStyle = "#ffffff";
      ctx3d.stroke();
      ctx3d.fillStyle = "#ffffff";
      ctx3d.textAlign = "center";
      ctx3d.textBaseline = "middle";
      ctx3d.font = `bold ${Math.max(9, 10 * perspective)}px system-ui`;
      ctx3d.fillText(fmt(item.node.low), x, y);
      ctx3d.restore();

      // Label below each sphere: interval and subtree maximum.
      ctx3d.font = `${Math.max(9, 10 * perspective)}px system-ui`;
      ctx3d.textAlign = "center";
      ctx3d.textBaseline = "top";
      ctx3d.fillStyle = "#34405a";
      ctx3d.fillText(intervalText(item.node), x, y + radius + 4);
      ctx3d.fillStyle = "#a45a1b";
      ctx3d.fillText(`max ${fmt(item.node.max)}`, x, y + radius + 16);
    });

  ctx3d.fillStyle = "#8993a5";
  ctx3d.font = "10px system-ui";
  ctx3d.textAlign = "left";
  ctx3d.fillText("Root", 12, 18);
}

if (canvas3d) {
  canvas3d.addEventListener("pointerdown", (event) => {
    dragging3d = true;
    lastPointer3d = { x: event.clientX, y: event.clientY };
    canvas3d.setPointerCapture(event.pointerId);
  });
  canvas3d.addEventListener("pointermove", (event) => {
    if (!dragging3d) return;
    const dx = event.clientX - lastPointer3d.x;
    const dy = event.clientY - lastPointer3d.y;
    cameraYaw += dx * 0.008;
    cameraPitch = Math.max(-1.05, Math.min(1.05, cameraPitch + dy * 0.006));
    lastPointer3d = { x: event.clientX, y: event.clientY };
    draw3DTree();
  });
  const stopDrag = () => { dragging3d = false; };
  canvas3d.addEventListener("pointerup", stopDrag);
  canvas3d.addEventListener("pointercancel", stopDrag);
  canvas3d.addEventListener("wheel", (event) => {
    event.preventDefault();
    cameraZoom = Math.max(0.55, Math.min(1.8, cameraZoom * (event.deltaY < 0 ? 1.08 : 0.92)));
    draw3DTree();
  }, { passive: false });
  $("reset-camera").addEventListener("click", () => {
    cameraYaw = -0.55; cameraPitch = 0.28; cameraZoom = 1; draw3DTree();
  });
  window.addEventListener("resize", draw3DTree);
}
