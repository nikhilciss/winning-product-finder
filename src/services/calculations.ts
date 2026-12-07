import type { Product } from "../data/products";
export const score = (p: Product, weights: number[]) =>
  Math.round(p.criteria.reduce((a, v, i) => a + (v * weights[i]) / 100, 0));
export const money = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(n);
export const percentMargin = (p: Product) =>
  Math.round(((p.price - p.cost) / p.price) * 100);
export const classification = (s: number) =>
  s >= 85
    ? "High-Potential Opportunity"
    : s >= 70
      ? "Emerging Opportunity"
      : s >= 50
        ? "Further Research"
        : "Low Potential";
export const downloadCSV = (name: string, rows: (string | number)[][]) => {
  const file = new Blob(
    [
      rows
        .map((row) =>
          row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
        )
        .join("\n"),
    ],
    { type: "text/csv;charset=utf-8;" },
  );
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  URL.revokeObjectURL(url);
};

export const estimatedContribution = (p: Product) =>
  p.price - p.cost - p.shipping - 1.2 - 10 - p.price * 0.069;
