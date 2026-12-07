import { describe, it, expect } from "vitest";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { seedProducts, defaultWeights } from "../data/products";
import { score } from "../services/calculations";
describe("local visual assets", () => {
  it("ships 36 distinct valid optimized product photos", async () => {
    const hashes = new Set<string>();
    for (const p of seedProducts) {
      const data = await fs.readFile("public" + p.image);
      const meta = await sharp(data).metadata();
      expect(meta.format).toBe("webp");
      expect(meta.width).toBe(640);
      expect(meta.height).toBe(640);
      hashes.add(createHash("sha256").update(data).digest("hex"));
    }
    expect(hashes.size).toBe(36);
  });
  it("provides an actual gallery for every top-ten opportunity", async () => {
    for (const p of [...seedProducts]
      .sort((a, b) => score(b, defaultWeights) - score(a, defaultWeights))
      .slice(0, 10)) {
      const data = await fs.readFile(
        `public/assets/products/${p.slug}-gallery.webp`,
      );
      expect((await sharp(data).metadata()).format).toBe("webp");
    }
  });
  it("includes the generated logo, assistant, empty state, font and video images", async () => {
    for (const path of [
      "logo.webp",
      "illustrations/assistant.webp",
      "illustrations/empty-state.webp",
    ]) {
      const meta = await sharp(
        await fs.readFile("public/assets/" + path),
      ).metadata();
      expect(meta.format).toBe("webp");
    }
    expect(
      (await fs.stat("public/assets/fonts/Inter.woff2")).size,
    ).toBeGreaterThan(10000);
    for (const p of seedProducts)
      expect(
        (await fs.stat(`public/assets/thumbnails/${p.slug}.webp`)).size,
      ).toBeGreaterThan(1000);
  });
  it("includes valid, original architecture diagrams", async () => {
    for (const filename of [
      "discovery",
      "system",
      "integrations",
      "evaluation",
    ]) {
      const source = await fs.readFile(
        `public/assets/architecture/${filename}.svg`,
        "utf8",
      );
      const doc = new DOMParser().parseFromString(source, "image/svg+xml");
      expect(doc.querySelector("parsererror")).toBeNull();
      expect(doc.querySelector("svg")).toBeTruthy();
    }
  });
});
