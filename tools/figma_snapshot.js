// Lists the design tokens and every visible layer in the three final frames. Read-only.
// Run it with the Figma connector's use_figma tool, saving the result to a file,
// then compare that file with the last sync: python3 tools/figma_diff.py <file>
const FRAMES = ["270:6806", "270:7356", "270:9398"];
await figma.setCurrentPageAsync(await figma.getNodeByIdAsync("0:1"));
const R = Math.round, out = ["# Design tokens"];
const hex = c => "#" + [c.r, c.g, c.b].map(v => R(v * 255).toString(16).padStart(2, "0")).join("");

const vars = await figma.variables.getLocalVariablesAsync(), varName = new Map(vars.map(v => [v.id, v.name]));
const styles = await figma.getLocalTextStylesAsync(), styleName = new Map(styles.map(s => [s.id, s.name]));
const pct = v => v.unit === "PERCENT" ? +v.value.toFixed(2) + "%" : v.unit === "AUTO" ? "auto" : +v.value.toFixed(2) + "px";
for (const s of styles) out.push(`style ${s.name}: ${s.fontName.style} ${s.fontSize} / ${pct(s.lineHeight)} / ${pct(s.letterSpacing)}`);
for (const v of vars) {
  const x = Object.values(v.valuesByMode)[0];
  out.push(`variable ${v.name}: ${x && x.r !== undefined ? hex(x) : x && x.id ? "= " + varName.get(x.id) : x}`);
}

// A color's variable name, or its hex when it isn't a variable
const paint = n => {
  if (!Array.isArray(n.fills)) return "";
  const f = n.fills.find(p => p.visible !== false);
  if (!f) return "";
  if (f.type !== "SOLID") return f.type;
  const id = f.boundVariables && f.boundVariables.color && f.boundVariables.color.id;
  return varName.get(id) || hex(f.color);
};
// Copy on one line, with ** around the bold parts of mixed text
const copy = n => {
  const mixed = typeof n.textStyleId !== "string";
  const t = mixed ? n.getStyledTextSegments(["fontName"]).map(s => /bold|medium/i.test(s.fontName.style) ? `**${s.characters}**` : s.characters).join("") : n.characters;
  return t.replace(/\s*[\n\u2028]+\s*/g, " / ");
};
// A short code that changes when anything inside a product image changes
const sum = nodes => {
  let h = 5381;
  for (const n of nodes) {
    const s = [n.type, n.visible, R(n.x), R(n.y), R(n.width), R(n.height), n.characters || "", paint(n), JSON.stringify(Array.isArray(n.fills) ? n.fills.map(f => f.imageHash || f.opacity) : "")].join("|");
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
};

const walk = (n, d, flow) => {
  if (!n.visible) return;
  const pad = "  ".repeat(d), size = `${R(n.width)}x${R(n.height)}`, at = flow ? "" : ` at ${R(n.x)},${R(n.y)}`;
  if (n.type === "TEXT") {
    const style = typeof n.textStyleId === "string" ? styleName.get(n.textStyleId) || `no style: ${n.fontName.style} ${String(n.fontSize)}` : "mixed";
    out.push(`${pad}text ${n.id} [${style}, ${paint(n)}]${at} ${copy(n)}`);
  } else if (n.type === "INSTANCE") {
    const words = n.findAllWithCriteria({ types: ["TEXT"] }).filter(t => t.visible).map(t => t.characters).join(" ");
    out.push(`${pad}instance ${n.id} ${n.name} at ${R(n.x)},${R(n.y)} ${size}: ${words}`);
  } else if (n.type === "FRAME" && /^(Image|roadmap)/.test(n.name)) {
    const inside = n.findAll(() => true);
    out.push(`${pad}image ${n.id} ${n.name} ${size} layers=${inside.length} content=${sum(inside)}`);
  } else if ("children" in n) {
    const auto = n.layoutMode && n.layoutMode !== "NONE";
    const box = auto ? ` ${n.layoutMode.toLowerCase()} gap=${R(n.itemSpacing)} pad=${[n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(R)}` : "";
    out.push(`${pad}${n.type.toLowerCase()} ${n.id} ${n.name} ${size}${box} ${paint(n)}`);
    const icon = !auto && n.width <= 48 && n.height <= 48;
    if (!icon) n.children.forEach(c => walk(c, d + 1, auto));
  } else out.push(`${pad}${n.type.toLowerCase()} ${n.id} ${n.name} at ${R(n.x)},${R(n.y)} ${size} ${paint(n)}`);
};
for (const id of FRAMES) {
  const f = await figma.getNodeByIdAsync(id);
  out.push("", `# ${f.name}`);
  walk(f, 0, true);
}
return out.join("\n");
