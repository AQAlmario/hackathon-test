/* ---------------------------------------------------------------
   palette. — a random color palette generator
   Generates *harmonious* 5-color palettes using color-theory
   schemes (analogous, complementary, triadic, etc.) so every
   click looks intentional instead of noisy.
----------------------------------------------------------------*/

const SWATCH_COUNT = 5;
const paletteEl = document.getElementById("palette");
const generateBtn = document.getElementById("generate");
const toastEl = document.getElementById("toast");

/* ---- color math ---- */
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

function rand(min, max) { return Math.random() * (max - min) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/* relative luminance → choose black/white text */
function isLight(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.5;
}

/* approximate a friendly color name from hue + lightness */
function colorName(h, s, l) {
  if (l < 12) return "Near Black";
  if (l > 92 && s < 12) return "Off White";
  if (s < 12) return l < 45 ? "Charcoal" : "Stone";
  const hues = [
    [0, "Red"], [16, "Coral"], [32, "Orange"], [45, "Amber"],
    [58, "Yellow"], [78, "Lime"], [105, "Green"], [150, "Emerald"],
    [175, "Teal"], [195, "Cyan"], [215, "Sky"], [235, "Blue"],
    [260, "Indigo"], [280, "Violet"], [300, "Purple"], [325, "Magenta"],
    [345, "Pink"], [360, "Red"],
  ];
  let name = "Red";
  for (const [deg, n] of hues) { if (h >= deg) name = n; }
  const tone = l > 72 ? "Light " : l < 32 ? "Deep " : "";
  return tone + name;
}

/* ---- scheme generator ---- */
const SCHEMES = [
  { name: "Analogous",     offsets: [-40, -20, 0, 20, 40] },
  { name: "Complementary", offsets: [0, 25, 50, 180, 205] },
  { name: "Triadic",       offsets: [0, 30, 120, 150, 240] },
  { name: "Split Comp",    offsets: [0, 20, 160, 180, 200] },
  { name: "Monochrome",    offsets: [0, 0, 0, 0, 0] },
];

function generatePalette() {
  const scheme = pick(SCHEMES);
  const baseHue = rand(0, 360);
  const baseSat = rand(55, 90);
  const mono = scheme.name === "Monochrome";

  return scheme.offsets.map((off, i) => {
    const h = (baseHue + off + 360) % 360;
    // vary saturation & lightness a touch for life
    const s = mono ? baseSat : Math.min(95, Math.max(35, baseSat + rand(-12, 12)));
    const l = mono
      ? 18 + i * 16                                   // light ramp for monochrome
      : Math.min(82, Math.max(28, rand(40, 70)));
    return { hex: hslToHex(h, s, l), name: colorName(h, s, l) };
  });
}

/* ---- render ---- */
function render(colors) {
  paletteEl.innerHTML = "";
  colors.forEach((c, i) => {
    const light = isLight(c.hex);
    const fg = light ? "#0b0b0f" : "#ffffff";

    const swatch = document.createElement("button");
    swatch.className = "swatch";
    swatch.style.background = c.hex;
    swatch.style.color = fg;
    swatch.style.animationDelay = `${i * 70}ms`;
    swatch.setAttribute("aria-label", `Copy ${c.hex} (${c.name})`);
    swatch.innerHTML = `
      <span class="copy-hint" style="color:${fg}">click to copy</span>
      <span class="info">
        <span class="hex">${c.hex}</span>
        <span class="name">${c.name}</span>
      </span>`;

    swatch.addEventListener("click", () => copyColor(c.hex, swatch));
    paletteEl.appendChild(swatch);
  });
  // keep the URL in sync so palettes are shareable
  syncURL(colors);
}

/* ---- copy ---- */
async function copyColor(hex, swatch) {
  try {
    await navigator.clipboard.writeText(hex);
  } catch {
    // fallback for older browsers / insecure contexts
    const t = document.createElement("textarea");
    t.value = hex; document.body.appendChild(t); t.select();
    document.execCommand("copy"); t.remove();
  }
  swatch.classList.remove("copied");
  void swatch.offsetWidth; // restart animation
  swatch.classList.add("copied");
  showToast(`Copied ${hex}`);
}

let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
}

/* ---- shareable URL (?c=hex,hex,...) ---- */
function syncURL(colors) {
  const code = colors.map((c) => c.hex.slice(1)).join(",");
  history.replaceState(null, "", `?c=${code}`);
}

function paletteFromURL() {
  const code = new URLSearchParams(location.search).get("c");
  if (!code) return null;
  const hexes = code.split(",").filter((h) => /^[0-9a-fA-F]{6}$/.test(h));
  if (hexes.length !== SWATCH_COUNT) return null;
  return hexes.map((h) => {
    const hex = `#${h.toUpperCase()}`;
    return { hex, name: "" };
  });
}

/* ---- wire up ---- */
function newPalette() { render(generatePalette()); }

generateBtn.addEventListener("click", newPalette);

document.addEventListener("keydown", (e) => {
  // spacebar = new palette (ignore when typing somewhere)
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    newPalette();
  }
});

// boot: restore from URL if present, else fresh palette
render(paletteFromURL() || generatePalette());
