const svg = document.getElementById("map");
const WORLD = [0, 0, 360, 150];
const $ = id => document.getElementById(id);
let view = WORLD, frame;

function zoomTo(target) {
  cancelAnimationFrame(frame);
  const from = view, start = performance.now();
  const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 700;
  (function step(now) {
    const t = Math.max(0, Math.min(1, (now - start) / time));
    const e = 1 - Math.pow(1 - t, 3);
    view = from.map((v, i) => v + (target[i] - v) * e);
    svg.setAttribute("viewBox", view.join(" "));
    if (t < 1) frame = requestAnimationFrame(step);
  })(start);
}

// Frame the biggest landmass (so France does not zoom out to French Guiana)
function boxFor(polygons) {
  const boxes = polygons.map(p => {
    const x = p[0].map(c => c[0] + 180), y = p[0].map(c => 90 - c[1]);
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  });
  const [x1, y1, x2, y2] = boxes.sort((a, b) =>
    (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0];
  const w = Math.max((x2 - x1) * 1.5, (y2 - y1) * 1.5 * 2.4, 45);
  return [(x1 + x2 - w) / 2, (y1 + y2 - w / 2.4) / 2, w, w / 2.4];
}

function show(country) {
  document.querySelector("#map .selected")?.classList.remove("selected");
  country.path.classList.add("selected");
  zoomTo(boxFor(country.polygons));
  const body = document.querySelector("#shelf tbody");
  body.replaceChildren();
  (country.row || []).forEach(r => {
    const tr = body.insertRow();
    [[r.photo, r.author, r.about_author, "face"], [r.cover, r.book, r.about_book, "jacket"]].forEach(([src, name, text, kind]) => {
      const td = tr.insertCell();
      if (src) { const i = document.createElement("img"); i.src = src; i.alt = name; i.className = kind; td.append(i); }
      const b = document.createElement("strong"); b.textContent = name;
      const p = document.createElement("p"); p.textContent = text || "";
      td.append(b, p);
    });
  });
  $("country").textContent = country.name;
  $("note").textContent = country.row ? "" : "No books from here yet.";
  $("shelf").hidden = !country.row;
  $("reset").hidden = false;
}

$("reset").addEventListener("click", () => {
  document.querySelector("#map .selected")?.classList.remove("selected");
  zoomTo(WORLD);
  $("country").textContent = "Choose a country";
  $("note").textContent = "Its shelf will show up here.";
  $("shelf").hidden = $("reset").hidden = true;
});

fetch("content/shelf.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(); return r.json(); })
  .then(data => {
  const geo = window.WORLD_GEO;
  geo.features.forEach(({ properties: p, geometry: g }) => {
    const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", polygons.flat().map(ring =>
      "M" + ring.map(([x, y]) => `${x + 180},${90 - y}`).join("L") + "Z").join(""));
    // The CSV may use 2-letter or 3-letter country codes
    const books = (data.items || []).filter(r => r.country === p.a2);
    const row = books.length ? books : null;
    const country = { name: p.name, row, path, polygons };
    const title = document.createElementNS(path.namespaceURI, "title");
    title.textContent = country.name;
    path.append(title);
    path.addEventListener("click", () => show(country));
    svg.append(path);
    if (row) {
      path.classList.add("has-books");
      const chip = document.createElement("button");
      chip.textContent = country.name;
      chip.addEventListener("click", () => show(country));
      $("chips").append(chip);
    }
  });
}).catch(() => {
  $("note").textContent = "The map could not load. Please refresh the page.";
});
