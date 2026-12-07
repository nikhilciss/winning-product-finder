import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { StoreProvider } from "../context/Store";
import { seedProducts, defaultWeights, productHistory } from "../data/products";
import { score } from "../services/calculations";
function open(path: string, authenticated = true) {
  if (authenticated && !localStorage.getItem("wpf-session")) {
    localStorage.setItem(
      "wpf-session",
      JSON.stringify({
        role: path.startsWith("/admin") ? "admin" : "user",
        loggedIn: true,
      }),
    );
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <StoreProvider>
        <App />
      </StoreProvider>
    </MemoryRouter>,
  );
}
describe("dashboard login", () => {
  it("opens the main URL on login even with a saved session", () => {
    open("/");
    expect(screen.getByRole("combobox", { name: "Login as" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Log in to User Dashboard" }),
    ).toBeTruthy();
  });
  it("requires a new visitor to log in before opening a dashboard", () => {
    open("/app/dashboard", false);
    expect(screen.getByRole("combobox", { name: "Login as" })).toBeTruthy();
    expect(document.querySelector(".app-shell")).toBeNull();
  });
  it("logs in to the user dashboard with the selected demo account", () => {
    open("/login", false);
    fireEvent.click(
      screen.getByRole("button", { name: "Log in to User Dashboard" }),
    );
    expect(
      screen.getByRole("heading", {
        name: "A little insight. Your next big opportunity.",
      }),
    ).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("wpf-session")!)).toEqual({
      role: "user",
      loggedIn: true,
    });
  });
  it("prefills admin credentials and opens the admin dashboard", () => {
    open("/login", false);
    fireEvent.change(screen.getByRole("combobox", { name: "Login as" }), {
      target: { value: "admin" },
    });
    expect(
      (screen.getByLabelText("Email address") as HTMLInputElement).value,
    ).toBe("admin@winningproductfinder.com");
    expect((screen.getByLabelText("Password") as HTMLInputElement).value).toBe(
      "Admin@123",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Log in to Admin Dashboard" }),
    );
    expect(
      screen.getByRole("heading", {
        name: "Everything connected. Everything in view.",
      }),
    ).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("wpf-session")!)).toEqual({
      role: "admin",
      loggedIn: true,
    });
  });
  it("rejects credentials that do not match the selected dashboard", () => {
    open("/login", false);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "admin@winningproductfinder.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Admin@123" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Log in to User Dashboard" }),
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "selected User Dashboard",
    );
    expect(JSON.parse(localStorage.getItem("wpf-session")!).loggedIn).toBe(
      false,
    );
  });
});
describe("product intelligence", () => {
  it("uses distinct, reproducible histories with selectable periods", () => {
    const a = productHistory(seedProducts[0], 90),
      b = productHistory(seedProducts[1], 90);
    expect(a).toHaveLength(90);
    expect(productHistory(seedProducts[0], 7)).toEqual(a.slice(-7));
    expect(a).not.toEqual(b);
    expect(a[89].day).toBe("Dec 7");
    expect(a.every((point) => point.price > 0 && point.rank > 0)).toBe(true);
  });
  it("does not mistake popularity for opportunity", () => {
    const popular = seedProducts.find((p) => p.name === "Portable Blender")!;
    const emerging = seedProducts[0];
    expect(popular.growth).toBeGreaterThan(emerging.growth);
    expect(score(popular, defaultWeights)).toBeLessThan(50);
    expect(score(emerging, defaultWeights)).toBeGreaterThan(85);
    expect(new Set(seedProducts.map((p) => p.id)).size).toBe(36);
  });
  it("finds a specific product and filters it out when price assumptions change", () => {
    open("/app/finder");
    fireEvent.change(
      screen.getByRole("textbox", { name: "Search products..." }),
      { target: { value: "shoe dryer" } },
    );
    expect(
      screen.getByRole("heading", { name: "Portable Electric Shoe Dryer" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: "Reusable Pet Hair Remover" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More filters" }));
    fireEvent.change(screen.getByLabelText("Price to ($)"), {
      target: { value: "30" },
    });
    expect(
      screen.getByRole("heading", { name: "No products match those filters." }),
    ).toBeTruthy();
  });
  it("saves watchlist changes and preserves them across remounts", () => {
    const view = open("/app/finder");
    const before = JSON.parse(localStorage.getItem("wpf-watchlist")!);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Add to watchlist" })[0],
    );
    const after = JSON.parse(localStorage.getItem("wpf-watchlist")!);
    expect(after.length).toBe(before.length + 1);
    view.unmount();
    open("/app/watchlist");
    expect(
      screen.getAllByRole("button", { name: "Remove from watchlist" }).length,
    ).toBe(after.length);
  });
  it("shows a different contribution when acquisition costs increase", () => {
    open("/app/calculator");
    expect(
      document.querySelector(".contribution-card>strong")?.textContent,
    ).toContain("$19.64");
    fireEvent.change(screen.getByLabelText("Advertising CPA"), {
      target: { value: "20" },
    });
    expect(
      document.querySelector(".contribution-card>strong")?.textContent,
    ).toContain("$9.64");
  });
  it("rejects scoring weights that do not total 100 and applies valid edits", () => {
    open("/admin/scoring");
    const save = screen.getByRole("button", { name: "Save & recalculate" });
    expect((save as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(
      screen.getByRole("spinbutton", { name: "Market demand weight" }),
      { target: { value: "25" } },
    );
    expect((save as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(
      screen.getByRole("spinbutton", {
        name: "Problem-solving ability weight",
      }),
      { target: { value: "10" } },
    );
    expect((save as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(save);
    expect(JSON.parse(localStorage.getItem("wpf-weights")!)).toEqual([
      25, 10, 20, 15, 15, 5, 5, 5,
    ]);
  });
  it("updates the same product dataset from the admin portal", () => {
    const view = open("/admin/products");
    const row = screen.getByText("Portable Electric Shoe Dryer").closest("tr")!;
    fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Retail price ($)"), {
      target: { value: "59.99" },
    });
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Save product" }),
    );
    expect(JSON.parse(localStorage.getItem("wpf-products")!)[0].price).toBe(
      59.99,
    );
    view.unmount();
    open("/app/products/1");
    expect(screen.getByText("$59.99")).toBeTruthy();
  });
  it("finishes simulated integration sync and records a local log", async () => {
    vi.useFakeTimers();
    open("/admin/integrations");
    fireEvent.click(screen.getAllByRole("button", { name: "Sync" })[0]);
    await act(async () => {
      vi.advanceTimersByTime(1200);
    });
    expect(
      screen.getByText(/Amazon: 148 simulated records processed/),
    ).toBeTruthy();
    const logs = JSON.parse(localStorage.getItem("wpf-logs")!);
    expect(logs[0].source).toBe("Amazon");
    expect(logs[0].records).toBe(148);
    expect(logs[0].message).toContain("synchronization completed");
  });
  it("returns product-specific local research and terminates typing", async () => {
    vi.useFakeTimers();
    open("/app/assistant");
    fireEvent.click(
      screen.getByRole("button", {
        name: "Find high-potential products under $50",
      }),
    );
    await act(async () => {
      vi.advanceTimersByTime(1200);
    });
    expect(
      screen.getByText(/Here’s where I’d focus your research/),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    expect(
      screen.getAllByText("Portable Electric Shoe Dryer").length,
    ).toBeGreaterThan(0);
  });
});
const routes = [
  "/app/dashboard",
  "/app/finder",
  "/app/explorer",
  "/app/trends",
  "/app/products/1",
  "/app/products/19",
  "/app/assistant",
  "/app/intelligence",
  "/app/competition",
  "/app/calculator",
  "/app/suppliers",
  "/app/comparison",
  "/app/markets",
  "/app/youtube",
  "/app/watchlist",
  "/app/reports",
  "/app/notifications",
  "/app/settings",
  "/admin/dashboard",
  "/admin/users",
  "/admin/products",
  "/admin/categories",
  "/admin/integrations",
  "/admin/jobs",
  "/admin/ai",
  "/admin/scoring",
  "/admin/markets",
  "/admin/usage",
  "/admin/reports",
  "/admin/logs",
  "/admin/notifications",
  "/admin/settings",
  "/login",
];
describe("route rendering", () => {
  it.each(routes)("renders %s without a runtime failure", (path) => {
    open(path);
    expect(document.querySelector("h1,h2")).toBeTruthy();
    expect(document.body.textContent).not.toContain("undefined");
  });
});
describe("completed research flows", () => {
  it("opens and closes an accessible product quick preview", () => {
    open("/app/finder");
    fireEvent.click(screen.getAllByRole("button", { name: "Quick look" })[0]);
    const dialog = screen.getByRole("dialog", { name: "A closer look" });
    expect(
      within(dialog).getByRole("heading", {
        name: "Portable Electric Shoe Dryer",
      }),
    ).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("finishes a market scan with actual recommended products", async () => {
    vi.useFakeTimers();
    open("/app/dashboard");
    fireEvent.click(screen.getByRole("button", { name: "Run AI market scan" }));
    expect(
      screen.getByLabelText("Analysing product opportunities"),
    ).toBeTruthy();
    await act(async () => {
      vi.advanceTimersByTime(2400);
    });
    const dialog = screen.getByRole("dialog", { name: "AI market scan" });
    expect(
      within(dialog).getByText("Your next opportunity is waiting."),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole("heading", {
        name: "Portable Electric Shoe Dryer",
      }),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole("button", { name: "Continue exploring" }),
    ).toBeTruthy();
  });
  it("preserves the four-product comparison limit", () => {
    open("/app/finder");
    const buttons = screen.getAllByRole("button", {
      name: "Add to comparison",
    });
    for (let i = 0; i < 5; i++) fireEvent.click(buttons[i]);
    expect(JSON.parse(localStorage.getItem("wpf-compare")!).length).toBe(4);
    expect(
      screen.getByText("You can compare up to four products"),
    ).toBeTruthy();
  });
  it("renders every product analysis tab", () => {
    open("/app/products/1");
    for (const name of [
      "AI Analysis",
      "Demand & Trends",
      "Competition",
      "Profitability",
      "Suppliers",
      "Brand Potential",
      "Customer Pain Points",
      "Market Sources",
      "Overview",
    ]) {
      fireEvent.click(screen.getByRole("button", { name }));
      expect(document.body.textContent).not.toContain("undefined");
    }
  });
  it("handles an empty catalog in research and scoring screens", () => {
    localStorage.setItem("wpf-products", "[]");
    const first = open("/app/competition");
    expect(
      screen.getByText("Add a product to explore the competitive landscape."),
    ).toBeTruthy();
    first.unmount();
    open("/admin/scoring");
    expect(
      screen.getByText("Add a product to preview its score."),
    ).toBeTruthy();
  });
});
