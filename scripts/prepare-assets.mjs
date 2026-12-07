import fs from "node:fs/promises";
import sharp from "sharp";
const dir = "public/assets";
for (const file of await fs.readdir(dir + "/products")) {
  if (!file.endsWith(".webp")) continue;
  const input = await fs.readFile(dir + "/products/" + file);
  if ((await sharp(input).metadata()).format === "webp") continue;
  await fs.writeFile(
    dir + "/products/" + file,
    await sharp(input)
      .resize(640, 640, { fit: "cover" })
      .webp({ quality: 83 })
      .toBuffer(),
  );
}
for (const file of await fs.readdir(dir + "/illustrations")) {
  if (!file.endsWith(".webp")) continue;
  const input = await fs.readFile(dir + "/illustrations/" + file);
  if ((await sharp(input).metadata()).format === "webp") continue;
  await fs.writeFile(
    dir + "/illustrations/" + file,
    await sharp(input).resize(420, 420).webp({ quality: 85 }).toBuffer(),
  );
}
await fs.writeFile(
  dir + "/logo.webp",
  await sharp(await fs.readFile(dir + "/logo.webp"))
    .resize(160, 160)
    .webp({ quality: 90 })
    .toBuffer(),
);
const svg = (body, h = 600) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${h}"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f5f8ff"/><stop offset="1" stop-color="#f5f2fd"/></linearGradient><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="#a7b9df" stroke-width="1.5"/></marker></defs><rect width="1000" height="${h}" rx="20" fill="url(#bg)"/>${body}</svg>`;
const text = (x, y, t, size = 15, color = "#7789aa", weight = 500) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${color}" font-weight="${weight}">${t}</text>`;
const box = (x, y, w, h, title, sub = "", color = "#e8effd") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="white" stroke="#dfe7f6"/><rect x="${x + 14}" y="${y + 14}" width="5" height="${h - 28}" rx="2" fill="${color}"/>${text(x + w / 2, y + h / 2 + (sub ? -3 : 5), title, 15, "#6880ad")}${sub ? text(x + w / 2, y + h / 2 + 18, sub, 10, "#a1aec5") : ""}`;
const line = (x, y, x2, y2) =>
  `<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="#bac9e6" stroke-width="1.5" marker-end="url(#arrow)"/>`;
const title = (t, s) =>
  text(500, 48, t, 25, "#5e77a4", 600) + text(500, 74, s, 12, "#9aaac4");
let integration = title(
  "Connected by design",
  "Proposed production data flow · All services simulated in this demo",
);
["Amazon", "Walmart", "Google", "CJdropshipping", "YouTube"].forEach((n, i) => {
  integration += box(
    33 + i * 194,
    110,
    174,
    65,
    n,
    i === 4 ? "Supplementary research" : "Marketplace signals",
    ["#f1c385", "#9dbdea", "#a9c5a1", "#e8b4a5", "#e5a7ac"][i],
  );
  if (i < 4) integration += line(120 + i * 194, 175, 120 + i * 194, 206);
});
integration +=
  '<path d="M120 206H702" stroke="#bac9e6" fill="none"/>' +
  line(411, 206, 411, 235);
[
  ["API integration layer", "Provider access and request orchestration"],
  [
    "Collection &amp; normalization",
    "Consistent product identities and local records",
  ],
  ["Product discovery engine", "Demand · competition · supplier economics"],
  [
    "AI analysis &amp; custom scoring",
    "Eight weighted criteria + separate confidence",
  ],
  ["User &amp; Admin dashboards", "From signals to an informed next step"],
].forEach(([t, s], i) => {
  integration += box(
    223,
    235 + i * 95,
    378,
    70,
    t,
    s,
    i % 2 ? "#c8b6ed" : "#acc7ef",
  );
  if (i < 4) integration += line(411, 305 + i * 95, 411, 329 + i * 95);
});
integration +=
  line(896, 175, 896, 420) +
  line(896, 420, 700, 420) +
  box(
    650,
    440,
    290,
    80,
    "Consumer research workspace",
    "Excluded from core product score",
    "#e8b5b9",
  );
await fs.writeFile(
  dir + "/architecture/integrations.svg",
  svg(integration, 760),
);
let system = title(
  "A platform built to connect the dots",
  "Proposed production architecture · These services do not run in this static demo",
);
system +=
  box(
    190,
    115,
    280,
    65,
    "User Portal",
    "Product research &amp; discovery",
    "#a4bfef",
  ) +
  box(
    530,
    115,
    280,
    65,
    "Admin Portal",
    "Data &amp; platform management",
    "#bca7e2",
  ) +
  line(330, 180, 330, 210) +
  line(670, 180, 670, 210) +
  '<path d="M330 210H670" stroke="#bac9e6"/>' +
  line(500, 210, 500, 238) +
  box(
    330,
    238,
    340,
    65,
    "React frontend",
    "Static demo: local data + localStorage",
    "#a6c4f2",
  ) +
  line(500, 303, 500, 340) +
  box(
    330,
    340,
    340,
    65,
    "Proposed Node.js backend",
    "Authentication · business logic · APIs",
    "#c6b5e8",
  );
["Python processing", "PostgreSQL", "Redis &amp; jobs"].forEach((n, i) => {
  system +=
    line(500, 405, 200 + i * 300, 455) +
    box(
      65 + i * 300,
      455,
      270,
      65,
      n,
      "Proposed production service",
      ["#b1d7c4", "#abc8f0", "#e8cf9f"][i],
    );
});
system +=
  box(
    65,
    560,
    270,
    65,
    "External API layer",
    "Marketplace data providers",
    "#e7bca9",
  ) +
  box(
    365,
    560,
    270,
    65,
    "OpenAI analysis",
    "Product research &amp; insights",
    "#b8d7c7",
  ) +
  box(
    665,
    560,
    270,
    65,
    "Custom scoring",
    "Transparent weighted criteria",
    "#c9b8e8",
  ) +
  text(
    500,
    680,
    "Proposed infrastructure: AWS / Azure · Production architecture concept",
    13,
    "#99aac5",
  );
await fs.writeFile(dir + "/architecture/system.svg", svg(system, 720));
let discovery = title(
  "From a product signal to a possibility",
  "Automated product discovery workflow · Proposed production process",
);
const steps = [
  "Product discovery",
  "Marketplace data collection",
  "Product matching &amp; normalization",
  "Demand &amp; trend analysis",
  "Competition &amp; saturation",
  "Supplier &amp; profitability",
  "AI product evaluation",
  "Winning product score",
  "Product recommendations",
];
steps.forEach((t, i) => {
  const col = i % 3,
    row = Math.floor(i / 3),
    x = 40 + col * 325,
    y = 125 + row * 155;
  discovery += box(
    x,
    y,
    270,
    83,
    t,
    "Step " + (i + 1),
    ["#a9c4f0", "#cab7e8", "#b0d7c3"][row],
  );
  if (col < 2) discovery += line(x + 270, y + 42, x + 319, y + 42);
  if (col === 2 && row < 2)
    discovery += `<path d="M${x + 135} ${y + 83}V${y + 115}H175V${y + 149}" fill="none" stroke="#bac9e6" marker-end="url(#arrow)"/>`;
});
await fs.writeFile(dir + "/architecture/discovery.svg", svg(discovery, 620));
let evaluation = title(
  "Eight perspectives. One thoughtful score.",
  "Opportunity is weighted. Data confidence is a separate research indicator.",
);
const criteria = [
  "Market demand · 15%",
  "Problem solving · 20%",
  "Early trend growth · 20%",
  "Low saturation · 15%",
  "Profitability · 15%",
  "Brand potential · 5%",
  "Supplier availability · 5%",
  "Shipping feasibility · 5%",
];
criteria.forEach((n, i) => {
  const left = i < 4,
    x = left ? 35 : 700,
    y = 130 + (i % 4) * 97;
  evaluation +=
    box(x, y, 265, 65, n, "Research criterion", i % 2 ? "#c8b7e9" : "#a8c6ef") +
    line(left ? 300 : 700, y + 32, left ? 405 : 595, 325);
});
evaluation +=
  '<circle cx="500" cy="325" r="98" fill="white" stroke="#c3d7f4" stroke-width="9"/>' +
  text(500, 320, "94", 55, "#79aa95", 600) +
  text(500, 352, "Opportunity score", 14, "#94a9c5") +
  box(
    365,
    480,
    270,
    65,
    "Data confidence · 94%",
    "Separate from opportunity score",
    "#b9addf",
  );
await fs.writeFile(dir + "/architecture/evaluation.svg", svg(evaluation, 600));
await fs.writeFile(
  dir + "/favicon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#2563eb"/><circle cx="30" cy="35" r="17" fill="none" stroke="white" stroke-width="5"/><path d="M18 46L43 21M31 21H43V33" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
);
const categories = [
  "Pet Care",
  "Home & Kitchen",
  "Fitness & Wellness",
  "Beauty & Personal Care",
  "Automotive Accessories",
  "Travel Accessories",
  "Outdoor & Gardening",
  "Office & Productivity",
  "Baby & Parenting",
  "Cleaning & Organization",
  "Smart Accessories",
  "Lifestyle Products",
];
for (let i = 0; i < categories.length; i++) {
  await fs.writeFile(
    dir + "/categories/" + i + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="30" fill="${["#eff4ff", "#f3eefd", "#ecf7f1"][i % 3]}"/><circle cx="80" cy="70" r="35" fill="${["#b4c9ed", "#cdbcea", "#b3d9c5"][i % 3]}"/><path d="M53 71L73 91L109 53" fill="none" stroke="white" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><text x="80" y="134" text-anchor="middle" fill="#8a9cb6" font-family="Arial" font-size="10">${categories[i].replaceAll("&", "&amp;")}</text></svg>`,
  );
}
for (let i = 0; i < 20; i++)
  await fs.writeFile(
    dir + "/avatars/" + i + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${["#e7ebf5", "#e5f0ea", "#f0e8f7", "#f4eadd"][i % 4]}"/><circle cx="40" cy="29" r="13" fill="${["#a4b4d2", "#9fbeae", "#bba4cc", "#c8b29a"][i % 4]}"/><path d="M14 76C14 42 66 42 66 76" fill="${["#a4b4d2", "#9fbeae", "#bba4cc", "#c8b29a"][i % 4]}"/></svg>`,
  );
for (let i = 0; i < 8; i++)
  await fs.writeFile(
    dir + "/integrations/" + i + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="20" fill="${["#fdf0de", "#eaf1fe", "#f0eafa", "#eaf1fe", "#e5f2fc", "#fcebe5", "#fbeaea", "#e7f3ec"][i]}"/><text x="40" y="54" text-anchor="middle" font-family="Arial" font-size="40" font-weight="700" fill="${["#d1a058", "#7d9bd0", "#ab94d5", "#7d9bd0", "#7ba8d1", "#d7a491", "#cf9090", "#8db59e"][i]}">${["a", "G", "↗", "G", "✳", "CJ", "▶", "✺"][i]}</text></svg>`,
  );
for (const file of await fs.readdir(dir + "/products")) {
  if (file.endsWith(".webp") && !file.includes("-gallery"))
    await fs.copyFile(dir + "/products/" + file, dir + "/thumbnails/" + file);
}
console.log(
  "Prepared local catalog, thumbnail, brand, illustration, and architecture assets.",
);
