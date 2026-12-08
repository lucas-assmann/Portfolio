// Grafo de tecnologias: cada tecnologia se liga aos projetos em que foi usada.
// Para incluir um projeto novo, acrescente-o em PROJECTS e marque o id dele nas tecnologias.

const PROJECTS = [
  { id: "newest", name: "Newest" },
  { id: "food", name: "Food Explorer" },
];

const TECHS = [
  { name: "TypeScript", icon: "typescript", in: ["newest"] },
  { name: "React", icon: "react", in: ["newest", "food"] },
  { name: "Next.js", icon: "nextdotjs", in: ["newest"] },
  { name: "Tailwind CSS", icon: "tailwindcss", in: ["newest"] },
  { name: "React Query", icon: "reactquery", in: ["newest"] },
  { name: "Vite", icon: "vite", in: ["food"] },
  { name: "styled-components", icon: "styledcomponents", in: ["food"] },
  { name: "NestJS", icon: "nestjs", in: ["newest"] },
  { name: "Node.js", icon: "nodedotjs", in: ["newest", "food"] },
  { name: "Express", icon: "express", in: ["food"] },
  { name: "Prisma", icon: "prisma", in: ["newest"] },
  { name: "PostgreSQL", icon: "postgresql", in: ["newest"] },
  { name: "Knex", icon: "knexdotjs", in: ["food"] },
  { name: "SQLite", icon: "sqlite", in: ["food"] },
  { name: "JWT", icon: "jsonwebtokens", in: ["newest", "food"] },
  { name: "Zod", icon: "zod", in: ["newest"] },
  { name: "Jest", icon: "jest", in: ["newest", "food"] },
  { name: "Vitest", icon: "vitest", in: ["newest"] },
  { name: "GitHub Actions", icon: "githubactions", in: ["newest"] },
  { name: "Git", icon: "git", in: ["newest", "food"] },
  { name: "Vercel", icon: "vercel", in: ["newest"] },
  { name: "Render", icon: "render", in: ["newest", "food"] },
  { name: "Netlify", icon: "netlify", in: ["food"] },
];

let W = 1000;
let H = 600;
const narrow = () => window.innerWidth < 720;
const SVG_NS = "http://www.w3.org/2000/svg";

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

/** Com dois projetos: cada um é um "sol" com as tecnologias só dele em órbita,
 *  e as tecnologias usadas nos dois ficam numa coluna entre eles. */
function orbitLayout() {
  const portrait = narrow();
  const pos = portrait
    ? { a: [300, 290], b: [300, 815], ra: 235, rb: 175, arcA: [160, 380], arcB: [-28, 208] }
    : { a: [330, 300], b: [735, 300], ra: 225, rb: 170, arcA: [68, 292], arcB: [-75, 75] };
  const [a, b] = PROJECTS.map((p, i) => {
    const [x, y] = i === 0 ? pos.a : pos.b;
    return { ...p, kind: "project", x, y };
  });
  const projects = [a, b];
  const byId = { [a.id]: a, [b.id]: b };
  const techs = TECHS.map((t) => ({ ...t, kind: "tech", links: t.in.map((id) => byId[id]) }));

  const only = (p) => techs.filter((t) => t.links.length === 1 && t.links[0] === p);
  const shared = techs.filter((t) => t.links.length > 1);

  const arc = (list, center, radius, [from, to]) => {
    list.forEach((t, i) => {
      const angle = ((from + ((to - from) * (i + 0.5)) / list.length) * Math.PI) / 180;
      t.x = center.x + Math.cos(angle) * radius;
      t.y = center.y + Math.sin(angle) * radius;
    });
  };
  arc(only(a), a, pos.ra, pos.arcA);
  arc(only(b), b, pos.rb, pos.arcB);
  shared.forEach((t, i) => {
    const k = i - (shared.length - 1) / 2;
    if (portrait) {
      t.x = 300 + k * 92;
      t.y = 610;
    } else {
      t.x = (a.x + b.x) / 2 + 10;
      t.y = H / 2 + k * 84;
    }
  });
  const orbits = [
    { x: a.x, y: a.y, r: pos.ra },
    { x: b.x, y: b.y, r: pos.rb },
  ];
  return { projects, techs, orbits };
}

/** Com mais projetos: projetos em linha e tecnologias acomodadas por molas e repulsão. */
function forceLayout() {
  const projects = PROJECTS.map((p, i) => ({
    ...p,
    kind: "project",
    x: (W * (i + 1)) / (PROJECTS.length + 1),
    y: H / 2,
  }));
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

  const techs = TECHS.map((t, i) => {
    const linked = t.in.map((id) => byId[id]);
    const cx = linked.reduce((s, p) => s + p.x, 0) / linked.length;
    const angle = (i / TECHS.length) * Math.PI * 2;
    return { ...t, kind: "tech", x: cx + Math.cos(angle) * 160, y: H / 2 + Math.sin(angle) * 160, links: linked };
  });

  const nodes = [...projects, ...techs];
  for (let step = 0; step < 500; step++) {
    const cool = 1 - step / 500;
    for (const a of techs) {
      let fx = 0;
      let fy = 0;
      for (const b of nodes) {
        if (a === b) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = Math.max(dx * dx + dy * dy, 100);
        const push = (b.kind === "project" ? 26000 : 9000) / d2;
        const d = Math.sqrt(d2);
        fx += (dx / d) * push;
        fy += (dy / d) * push;
      }
      for (const p of a.links) {
        const dx = p.x - a.x;
        const dy = p.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const pull = (d - 175) * 0.06;
        fx += (dx / d) * pull;
        fy += (dy / d) * pull;
      }
      fy += (H / 2 - a.y) * 0.004;
      a.x += Math.max(-12, Math.min(12, fx)) * cool;
      a.y += Math.max(-12, Math.min(12, fy)) * cool;
      a.x = Math.max(60, Math.min(W - 60, a.x));
      a.y = Math.max(40, Math.min(H - 50, a.y));
    }
  }
  return { projects, techs, orbits: [] };
}

function layout() {
  if (PROJECTS.length === 2 && narrow()) [W, H] = [600, 1040];
  else [W, H] = [1000, 600];
  return PROJECTS.length === 2 ? orbitLayout() : forceLayout();
}

function whereUsed(tech) {
  const names = tech.links.map((p) => p.name);
  if (names.length === 1) return `${tech.name}: usado no ${names[0]}`;
  return `${tech.name}: usado no ${names.slice(0, -1).join(", no ")} e no ${names.at(-1)}`;
}

function render() {
  const wrap = document.querySelector("[data-graph]");
  if (!wrap) return;
  const svg = wrap.querySelector("svg");
  const caption = wrap.querySelector(".graph-caption");
  const defaultCaption = caption.textContent;
  const { projects, techs, orbits } = layout();
  svg.querySelectorAll("g").forEach((g) => g.remove());
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.toggle("portrait", W < H);

  const orbitLayer = el("g", { class: "orbits" }, svg);
  for (const o of orbits) el("circle", { cx: o.x, cy: o.y, r: o.r, class: "orbit" }, orbitLayer);
  const edgesLayer = el("g", { class: "edges" }, svg);
  const nodesLayer = el("g", { class: "nodes" }, svg);

  const edges = [];
  for (const t of techs) {
    for (const p of t.links) {
      edges.push({ tech: t, project: p, line: el("line", { class: "edge" }, edgesLayer) });
    }
  }

  for (const t of techs) {
    const g = el("g", { class: "node tech", tabindex: "0", role: "button", "aria-label": whereUsed(t) }, nodesLayer);
    el("circle", { r: 24 }, g);
    const img = el("image", { href: `https://cdn.simpleicons.org/${t.icon}/e5e5e5`, width: 22, height: 22, x: -11, y: -11 }, g);
    img.addEventListener("error", () => {
      img.remove();
      el("text", { class: "initials", "text-anchor": "middle", dy: "0.35em" }, g).textContent = t.name.slice(0, 2);
    });
    el("text", { class: "label", "text-anchor": "middle", y: 40 }, g).textContent = t.name;
    t.g = g;
  }

  for (const p of projects) {
    const g = el("g", { class: "node project", tabindex: "0", role: "button" }, nodesLayer);
    const width = p.name.length * 10.5 + 40;
    el("rect", { x: -width / 2, y: -22, width, height: 44, rx: 22 }, g);
    el("text", { class: "project-name", "text-anchor": "middle", dy: "0.35em" }, g).textContent = p.name;
    const count = techs.filter((t) => t.links.includes(p)).length;
    g.setAttribute("aria-label", `${p.name}: ${count} tecnologias`);
    p.g = g;
  }

  const place = (offset = () => [0, 0]) => {
    for (const n of [...techs, ...projects]) {
      const [ox, oy] = offset(n);
      n.cx = n.x + ox;
      n.cy = n.y + oy;
      n.g.setAttribute("transform", `translate(${n.cx.toFixed(1)} ${n.cy.toFixed(1)})`);
    }
    for (const e of edges) {
      e.line.setAttribute("x1", e.tech.cx.toFixed(1));
      e.line.setAttribute("y1", e.tech.cy.toFixed(1));
      e.line.setAttribute("x2", e.project.cx.toFixed(1));
      e.line.setAttribute("y2", e.project.cy.toFixed(1));
    }
  };
  place();

  // Destaque: a tecnologia (ou o projeto) e tudo o que está ligado a ela.
  const highlight = (node) => {
    svg.classList.add("focused");
    const related = new Set([node]);
    for (const e of edges) {
      const on = e.tech === node || e.project === node;
      e.line.classList.toggle("on", on);
      if (on) {
        related.add(e.tech);
        related.add(e.project);
      }
    }
    for (const n of [...techs, ...projects]) n.g.classList.toggle("on", related.has(n));
    if (node.kind === "tech") caption.textContent = whereUsed(node);
    else caption.textContent = `${node.name}: ${[...related].filter((n) => n.kind === "tech").map((n) => n.name).join(", ")}`;
  };
  const clear = () => {
    svg.classList.remove("focused");
    for (const e of edges) e.line.classList.remove("on");
    for (const n of [...techs, ...projects]) n.g.classList.remove("on");
    caption.textContent = defaultCaption;
  };
  for (const n of [...techs, ...projects]) {
    n.g.addEventListener("mouseenter", () => highlight(n));
    n.g.addEventListener("focus", () => highlight(n));
    n.g.addEventListener("click", () => highlight(n));
    n.g.addEventListener("mouseleave", clear);
    n.g.addEventListener("blur", clear);
  }

  wrap.hidden = false;
  document.querySelector("[data-tools-list]")?.setAttribute("hidden", "");

  // Órbita lenta: cada tecnologia balança um pouco em volta do seu lugar.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let visible = false;
  render.observer?.disconnect();
  render.observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestAnimationFrame(tick);
  });
  render.observer.observe(svg);
  techs.forEach((t, i) => {
    t.phase = i * 1.7;
    t.speed = 0.00035 + (i % 5) * 0.00007;
  });
  function tick(time) {
    if (!visible) return;
    place((n) => (n.kind === "tech" ? [Math.cos(time * n.speed + n.phase) * 6, Math.sin(time * n.speed + n.phase) * 6] : [0, 0]));
    requestAnimationFrame(tick);
  }
}

function setupCopy() {
  for (const button of document.querySelectorAll("[data-copy]")) {
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copiado";
      } catch {
        button.textContent = "Não deu para copiar";
      }
      setTimeout(() => (button.textContent = "Copiar"), 2000);
    });
  }
}

render();
setupCopy();

// Ao cruzar a largura do celular, troca entre o desenho deitado e o em pé.
let wasNarrow = narrow();
window.addEventListener("resize", () => {
  if (narrow() !== wasNarrow) {
    wasNarrow = narrow();
    render();
  }
});
