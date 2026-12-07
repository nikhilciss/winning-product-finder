import { useState, useMemo, useEffect } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import {
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Plus,
  ScanLine,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Bookmark,
  Boxes,
  TrendingUp,
  Target,
  Zap,
  Check,
  Globe,
  ShieldCheck,
  BarChart3,
  RefreshCw,
  Clock,
  Info,
  Download,
  GitCompareArrows,
  ChevronDown,
  CalendarDays,
  Search,
  CheckCircle2,
  Lightbulb,
  TriangleAlert,
} from "lucide-react";
import { useStore } from "../context/Store";
import {
  score,
  money,
  classification,
  percentMargin,
  estimatedContribution,
} from "../services/calculations";
import { criteriaNames, marketData } from "../data/products";
import type { Product } from "../data/products";
import {
  PageHeading,
  Panel,
  Stat,
  Badge,
  Select,
  ExportButton,
  Modal,
  ScoreRing,
  SearchBox,
  EmptyState,
  IconButton,
} from "../components/UI";
import {
  ActivityChart,
  CategoryDonut,
  BarAnalytics,
  DemandScatter,
  ScoreRadar,
} from "../components/Charts";
import { ProductCard, ProductTable } from "../components/Products";
export function MarketScan({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState(0);
  const { products, weights } = useStore();
  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 700),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2300),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <Modal title="AI market scan" onClose={onClose} wide>
      <div className="scan-icon">
        <Sparkles size={30} />
      </div>
      <h2 className="center">
        {phase < 3
          ? "Connecting the dots for your next opportunity..."
          : "Your next opportunity is waiting."}
      </h2>
      <p className="center muted">
        Simulated analysis · USA & Canada · 36 products
      </p>
      <div className="scan-steps">
        {[
          "Reviewing marketplace demand signals",
          "Evaluating competition and unit economics",
          "Scoring product and brand potential",
        ].map((s, i) => (
          <div
            key={s}
            className={phase > i ? "complete" : phase === i ? "processing" : ""}
          >
            <span>{phase > i ? <Check size={14} /> : i + 1}</span>
            {s}
            {phase === i && <RefreshCw className="spin" size={14} />}
          </div>
        ))}
      </div>
      {phase < 3 && (
        <div
          className="scan-skeleton"
          aria-label="Analysing product opportunities"
        >
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <span />
              <b />
              <i />
            </div>
          ))}
        </div>
      )}
      {phase === 3 && (
        <div className="product-grid scan-products">
          {[...products]
            .sort((a, b) => score(b, weights) - score(a, weights))
            .slice(0, 3)
            .map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
        </div>
      )}
      <div className="modal-bottom">
        <small className="muted">
          Local demonstration. No live services are contacted.
        </small>
        <button className="button primary" onClick={onClose}>
          {phase === 3 ? "Continue exploring" : "Keep exploring while scanning"}
        </button>
      </div>
    </Modal>
  );
}
export function Dashboard() {
  const { products, weights, settings, watchlist } = useStore();
  const [scan, setScan] = useState(false),
    [period, setPeriod] = useState("30 days"),
    [market, setMarket] = useState("🇺🇸 🇨🇦  All markets");
  const top = [...products]
    .filter(
      (p) =>
        p.approved &&
        (market.includes("USA")
          ? p.country !== "Canada"
          : market.includes("Canada")
            ? p.country !== "USA"
            : true),
    )
    .sort((a, b) => score(b, weights) - score(a, weights))
    .slice(0, 4);
  return (
    <>
      <PageHeading
        title={`A little insight. Your next big opportunity.`}
        description="Discover promising products, spot emerging trends, and build with confidence."
        eyebrow="YOUR NEXT CHAPTER STARTS HERE"
      >
        <Select
          value={market}
          onChange={setMarket}
          options={["🇺🇸 🇨🇦  All markets", "🇺🇸  USA", "🇨🇦  Canada"]}
          label="Target market"
        />
        <ExportButton />
      </PageHeading>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="banner-tag">
            <Sparkles size={13} /> YOUR UNFAIR ADVANTAGE
          </span>
          <h2>
            Great products don’t happen by chance.
            <br />
            <span>Find your next winner with AI.</span>
          </h2>
          <p>We connect the market signals. You discover the possibilities.</p>
          <button className="button primary" onClick={() => setScan(true)}>
            <Sparkles size={16} />
            Run AI market scan
            <ArrowUpRight size={16} />
          </button>
          <span className="scan-meta">
            <span className="stacked-avatars">
              <i>J</i>
              <i>M</i>
              <i>A</i>
            </span>
            Join 2,400+ curious entrepreneurs
          </span>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-sphere">
            <div className="sphere-grid" />
            <TrendingUp size={62} strokeWidth={1.4} />
          </div>
          <div className="floating-card opportunity">
            <div className="float-icon green">
              <TrendingUp size={16} />
            </div>
            <div>
              <small>Opportunity score</small>
              <strong>
                94 <span>+12 pts</span>
              </strong>
            </div>
            <svg width="45" height="32">
              <path
                d="M0 28L9 22L16 24L23 12L30 16L44 2"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
            </svg>
          </div>
          <div className="floating-card discovered">
            <span className="float-spark">
              <Sparkles size={17} />
            </span>
            <div>
              <strong>A little ahead of the trend.</strong>
              <small>That’s a good place to be.</small>
            </div>
            <i />
          </div>
          <span className="art-spark s1">✦</span>
          <span className="art-spark s2">✧</span>
        </div>
      </section>
      <div className="section-label">
        <span>YOUR MARKET AT A GLANCE</span>
        <small>
          <i />
          Last updated just now · Simulated metrics
        </small>
      </div>
      <div className="stats-grid">
        <Stat
          index={0}
          title="Products analysed"
          value="12,480"
          change="12.8%"
          icon={<Boxes size={18} />}
        />
        <Stat
          index={1}
          title="Emerging opportunities"
          value="148"
          change="24.6%"
          icon={<TrendingUp size={18} />}
          color="purple"
        />
        <Stat
          index={2}
          title="High-potential products"
          value="38"
          change="18.2%"
          icon={<Target size={18} />}
          color="green"
        />
        <Stat
          index={3}
          title="Low-competition finds"
          value="64"
          change="8.4%"
          icon={<Zap size={18} />}
          color="orange"
        />
      </div>
      <div className="section-heading">
        <div>
          <h2>
            Today’s top opportunities{" "}
            <span className="subtle-pill">AI curated</span>
          </h2>
          <p>Strong signals. Real problems to solve. Room to grow.</p>
        </div>
        <Link className="text-link" to="/app/finder">
          Explore all products <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="product-grid dashboard-products">
        {top.map((p) => (
          <ProductCard key={p.id} product={p} compact />
        ))}
      </div>
      <div className="dashboard-analytics">
        <Panel
          title="Product discovery activity"
          subtitle="Finding the signal in the noise, every day."
          action={
            <Select
              value={period}
              onChange={setPeriod}
              options={["30 days", "7 days"]}
              label="Chart date range"
            />
          }
        >
          <div className="chart-summary">
            <strong>{period === "7 days" ? "386" : "1,284"}</strong>
            <Badge>
              <ArrowUpRight size={12} />
              16.4%
            </Badge>
            <div className="legend-inline">
              <span>
                <i className="blue-dot" />
                Discovered
              </span>
              <span>
                <i className="purple-dot" />
                High potential
              </span>
            </div>
          </div>
          <ActivityChart period={period} />
        </Panel>
        <Panel
          title="Opportunity by category"
          subtitle="Where the next big ideas are taking shape."
        >
          <CategoryDonut />
        </Panel>
      </div>
      <div className="insight-banner">
        <div className="insight-icon">
          <Sparkles size={22} />
        </div>
        <div>
          <div className="inline">
            <h3>Your daily dose of market intelligence</h3>
            <Badge tone="purple">AI INSIGHT</Badge>
          </div>
          <p>
            Pet care, ergonomic wellness, and home organization show rising
            simulated demand with moderate competition. Your next opportunity
            could be hiding in an everyday problem.
          </p>
        </div>
        <Link to="/app/assistant" className="button secondary">
          Explore insights <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="two-col">
        <Panel
          title="Signals worth watching"
          subtitle="A few things moving in the right direction."
          action={
            <Link to="/app/trends" className="text-link">
              All trends <ArrowUpRight size={14} />
            </Link>
          }
        >
          {[
            [
              "Pet care, reimagined",
              "Problem-solving products for happier pets.",
              "+128%",
              "🐾",
            ],
            [
              "A better workday",
              "Comfort and focus for the modern workspace.",
              "+96%",
              "💻",
            ],
            [
              "Less clutter. More space.",
              "Smarter storage for smaller living.",
              "+84%",
              "🏠",
            ],
          ].map(([t, d, g, e]) => (
            <Link to="/app/trends" className="trend-row" key={t}>
              <span className="trend-emoji">{e}</span>
              <div>
                <b>{t}</b>
                <small>{d}</small>
              </div>
              <Badge>
                {g}
                <TrendingUp size={12} />
              </Badge>
            </Link>
          ))}
        </Panel>
        <Panel
          title="Your research, in motion"
          subtitle="Small steps toward your next big launch."
        >
          <div className="research-mini-stats">
            <div>
              <b>{watchlist.length}</b>
              <span>Saved products</span>
            </div>
            <div>
              <b>27</b>
              <span>Discovered today</span>
            </div>
            <div>
              <b>78.4</b>
              <span>Avg. opportunity</span>
            </div>
          </div>
          <div className="sources-status">
            <div className="inline">
              <span className="status-dot" />
              <b>All 8 research sources are healthy</b>
            </div>
            <small>Simulated refresh completed 5 minutes ago</small>
            <Link to="/app/intelligence">
              View market intelligence <ArrowUpRight size={14} />
            </Link>
          </div>
        </Panel>
      </div>
      {scan && <MarketScan onClose={() => setScan(false)} />}
    </>
  );
}
export function Finder({
  explorer = false,
  watch = false,
}: {
  explorer?: boolean;
  watch?: boolean;
}) {
  const {
    products,
    weights,
    categories,
    watchlist,
    setProducts,
    inactiveCategories,
  } = useStore();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || ""),
    [category, setCategory] = useState("All categories"),
    [country, setCountry] = useState("All markets"),
    [competition, setCompetition] = useState("Any competition"),
    [minScore, setMinScore] = useState(0),
    [minPrice, setMinPrice] = useState(0),
    [maxPrice, setMaxPrice] = useState(100),
    [minMargin, setMinMargin] = useState(0),
    [minGrowth, setMinGrowth] = useState(0),
    [maxCost, setMaxCost] = useState(100),
    [minBrand, setMinBrand] = useState(0),
    [minProblem, setMinProblem] = useState(0),
    [maxShipping, setMaxShipping] = useState(20),
    [recent, setRecent] = useState(false),
    [marketplace, setMarketplace] = useState("All marketplaces"),
    [stage, setStage] = useState("All stages"),
    [sort, setSort] = useState("Highest opportunity"),
    [view, setView] = useState("grid"),
    [advanced, setAdvanced] = useState(false),
    [page, setPage] = useState(1),
    [scan, setScan] = useState(false);
  const filtered = useMemo(
    () =>
      products
        .filter(
          (p) =>
            p.approved &&
            !inactiveCategories.includes(p.category) &&
            (!watch || watchlist.includes(p.id)) &&
            p.name.toLowerCase().includes(query.toLowerCase()) &&
            (category === "All categories" || p.category === category) &&
            (country === "All markets" ||
              p.country === country ||
              p.country === "Both") &&
            (competition === "Any competition" ||
              p.competition === competition) &&
            score(p, weights) >= minScore &&
            p.price >= minPrice &&
            p.price <= maxPrice &&
            percentMargin(p) >= minMargin &&
            p.growth >= minGrowth &&
            p.cost <= maxCost &&
            p.criteria[5] >= minBrand &&
            p.criteria[1] >= minProblem &&
            p.shipping <= maxShipping &&
            (!recent || p.discovered >= "2026-12-05") &&
            (marketplace === "All marketplaces" ||
              marketplace === "Amazon" ||
              marketplace === "Google Shopping" ||
              (marketplace === "Walmart" ? p.id % 2 === 0 : p.id % 3 !== 0)) &&
            (stage === "All stages" || p.stage === stage),
        )
        .sort((a, b) =>
          sort === "Fastest demand growth"
            ? b.growth - a.growth
            : sort === "Highest margin"
              ? percentMargin(b) - percentMargin(a)
              : sort === "Lowest price"
                ? a.price - b.price
                : sort === "Newest discovery"
                  ? b.discovered.localeCompare(a.discovered)
                  : sort === "Lowest competition"
                    ? b.criteria[3] - a.criteria[3]
                    : score(b, weights) - score(a, weights),
        ),
    [
      products,
      watchlist,
      watch,
      query,
      category,
      country,
      competition,
      minScore,
      minPrice,
      maxPrice,
      minMargin,
      minGrowth,
      maxCost,
      minBrand,
      minProblem,
      maxShipping,
      recent,
      marketplace,
      stage,
      sort,
      weights,
      inactiveCategories,
    ],
  );
  const pages = Math.ceil(filtered.length / 12);
  const resetPage = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };
  return (
    <>
      <PageHeading
        title={
          watch
            ? "Your next big ideas, saved."
            : explorer
              ? "A world of products. A sharper perspective."
              : "Find a product worth building around."
        }
        description={
          watch
            ? "Keep your promising discoveries close. Track changes and add your own research notes."
            : "Go beyond what’s popular. Discover products with genuine brand-building potential."
        }
        eyebrow={
          watch
            ? "YOUR WATCHLIST"
            : explorer
              ? "PRODUCT EXPLORER"
              : "WINNING PRODUCT FINDER"
        }
      >
        <ExportButton />
        <button className="button primary" onClick={() => setScan(true)}>
          <Sparkles size={16} />
          Run AI scan
        </button>
      </PageHeading>
      <div className="discovery-callout">
        <span className="float-spark">
          <Sparkles size={18} />
        </span>
        <div>
          <b>The best opportunities solve real problems.</b>
          <span>
            Our scoring balances demand, competition, profitability, and brand
            potential.
          </span>
        </div>
        <Badge tone="blue">36 products · 12 categories</Badge>
      </div>
      <Panel className="filter-panel">
        <div className="filter-top">
          <SearchBox value={query} onChange={resetPage(setQuery)} />
          <Select
            value={category}
            onChange={resetPage(setCategory)}
            options={[
              "All categories",
              ...categories.filter((c) => !inactiveCategories.includes(c)),
            ]}
            label="Category"
          />
          <Select
            value={country}
            onChange={resetPage(setCountry)}
            options={["All markets", "USA", "Canada"]}
            label="Country"
          />
          <Select
            value={competition}
            onChange={resetPage(setCompetition)}
            options={["Any competition", "Low", "Medium", "High"]}
            label="Competition"
          />
          <button
            className={"button secondary " + (advanced ? "selected" : "")}
            onClick={() => setAdvanced(!advanced)}
          >
            <SlidersHorizontal size={15} />
            More filters{advanced && <Badge tone="blue">11</Badge>}
          </button>
        </div>
        {advanced && (
          <div className="advanced-filters">
            <label>
              Minimum opportunity score <b>{minScore}</b>
              <input
                type="range"
                min="0"
                max="95"
                step="5"
                value={minScore}
                onChange={(e) => {
                  setMinScore(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Price from ($)
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Price to ($)
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Minimum margin (%)
              <input
                type="number"
                min="0"
                max="100"
                value={minMargin}
                onChange={(e) => {
                  setMinMargin(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Lifecycle stage
              <Select
                value={stage}
                onChange={resetPage(setStage)}
                options={["All stages", "Emerging", "Growing", "Saturated"]}
                label="Lifecycle stage"
              />
            </label>
            <label>
              Minimum demand growth (%)
              <input
                type="number"
                min="0"
                value={minGrowth}
                onChange={(e) => {
                  setMinGrowth(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Max. supplier cost ($)
              <input
                type="number"
                min="0"
                value={maxCost}
                onChange={(e) => {
                  setMaxCost(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Minimum brand potential
              <input
                type="number"
                min="0"
                max="100"
                value={minBrand}
                onChange={(e) => {
                  setMinBrand(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Minimum problem-solving
              <input
                type="number"
                min="0"
                max="100"
                value={minProblem}
                onChange={(e) => {
                  setMinProblem(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Max. shipping cost ($)
              <input
                type="number"
                min="0"
                value={maxShipping}
                onChange={(e) => {
                  setMaxShipping(+e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <label>
              Data source
              <Select
                value={marketplace}
                onChange={resetPage(setMarketplace)}
                options={[
                  "All marketplaces",
                  "Amazon",
                  "Walmart",
                  "Google Shopping",
                  "CJdropshipping",
                ]}
                label="Marketplace"
              />
            </label>
            <label className="checkbox-filter">
              <input
                type="checkbox"
                checked={recent}
                onChange={(e) => {
                  setRecent(e.target.checked);
                  setPage(1);
                }}
              />
              Discovered in the last 3 days
            </label>
          </div>
        )}
      </Panel>
      <div className="results-toolbar">
        <span>
          <b>{filtered.length}</b>{" "}
          {watch ? "saved products" : "opportunities found"}
          <small> · Simulated research data</small>
        </span>
        <div className="inline">
          <Select
            value={sort}
            onChange={setSort}
            options={[
              "Highest opportunity",
              "Fastest demand growth",
              "Lowest competition",
              "Highest margin",
              "Lowest price",
              "Newest discovery",
            ]}
            label="Sort products"
          />
          <div className="view-toggle">
            <IconButton
              label="Grid view"
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
            >
              <LayoutGrid size={17} />
            </IconButton>
            <IconButton
              label="Table view"
              className={view === "table" ? "active" : ""}
              onClick={() => setView("table")}
            >
              <List size={17} />
            </IconButton>
          </div>
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState
          title={
            watch
              ? "Your next idea starts with a save."
              : "No products match those filters."
          }
        >
          {watch ? (
            <Link to="/app/finder" className="button primary">
              Discover opportunities
            </Link>
          ) : (
            <button
              className="button secondary"
              onClick={() => {
                setQuery("");
                setCategory("All categories");
                setCountry("All markets");
                setCompetition("Any competition");
                setMinScore(0);
                setMinPrice(0);
                setMaxPrice(100);
                setMinMargin(0);
                setStage("All stages");
                setMinGrowth(0);
                setMaxCost(100);
                setMinBrand(0);
                setMinProblem(0);
                setMaxShipping(20);
                setRecent(false);
                setMarketplace("All marketplaces");
              }}
            >
              Reset filters
            </button>
          )}
        </EmptyState>
      ) : view === "grid" ? (
        <div className="product-grid catalog-grid">
          {filtered.slice((page - 1) * 12, page * 12).map((p) => (
            <div key={p.id}>
              <ProductCard product={p} />
              {watch && (
                <div className="watch-note">
                  <label>
                    Personal research note
                    <textarea
                      placeholder="What caught your attention?"
                      value={p.notes}
                      onChange={(e) =>
                        setProducts(
                          products.map((x) =>
                            x.id === p.id ? { ...x, notes: e.target.value } : x,
                          ),
                        )
                      }
                    />
                  </label>
                  <span className="green-text">
                    ↑ Score +3 · Demand +{p.growth}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <Panel>
          <ProductTable products={filtered.slice((page - 1) * 12, page * 12)} />
        </Panel>
      )}
      {pages > 1 && (
        <div className="pagination">
          <span>
            Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, filtered.length)}{" "}
            of {filtered.length} products
          </span>
          <div className="inline">
            <IconButton
              label="Previous page"
              onClick={() => setPage(Math.max(1, page - 1))}
            >
              <ChevronLeft size={17} />
            </IconButton>
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                className={page === i + 1 ? "active" : ""}
                onClick={() => {
                  setPage(i + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {i + 1}
              </button>
            ))}
            <IconButton
              label="Next page"
              onClick={() => setPage(Math.min(pages, page + 1))}
            >
              <ChevronRight size={17} />
            </IconButton>
          </div>
        </div>
      )}
      {scan && <MarketScan onClose={() => setScan(false)} />}
    </>
  );
}
const detailTabs = [
  "Overview",
  "AI Analysis",
  "Demand & Trends",
  "Competition",
  "Profitability",
  "Suppliers",
  "Brand Potential",
  "Customer Pain Points",
  "Market Sources",
];
export function ProductDetails() {
  const { id } = useParams();
  const { products, weights, watchlist, toggleWatch, toggleCompare } =
    useStore();
  const [tab, setTab] = useState("Overview"),
    [imageIndex, setImageIndex] = useState(0),
    [historyPeriod, setHistoryPeriod] = useState("90 days");
  const p = products.find((p) => p.id === Number(id));
  if (!p)
    return (
      <EmptyState title="Product not found">
        <Link className="button primary" to="/app/finder">
          Back to discovery
        </Link>
      </EmptyState>
    );
  const s = score(p, weights);
  return (
    <>
      <Link className="back-link" to="/app/finder">
        <ChevronLeft size={15} />
        Back to product discovery
      </Link>
      <PageHeading
        title={p.name}
        description={p.category + " · " + p.sku + " · Analysed Dec 7, 2026"}
      >
        <button
          className="button secondary"
          onClick={() => toggleCompare(p.id)}
        >
          <GitCompareArrows size={15} />
          Compare
        </button>
        <button className="button primary" onClick={() => toggleWatch(p.id)}>
          <Bookmark
            size={15}
            fill={watchlist.includes(p.id) ? "currentColor" : "none"}
          />
          {watchlist.includes(p.id) ? "Saved to watchlist" : "Add to watchlist"}
        </button>
      </PageHeading>
      <div className="product-overview">
        <div className="gallery panel">
          <img
            className="gallery-main"
            src={
              imageIndex === 0
                ? p.image
                : `/assets/products/${p.slug}-gallery.webp`
            }
            onError={(e) => (e.currentTarget.src = p.image)}
            alt={p.name}
          />
          <div className="gallery-thumbs">
            {(p.id <= 10 || [11, 26, 31, 35].includes(p.id) ? [0, 1] : [0]).map(
              (i) => (
                <button
                  key={i}
                  className={imageIndex === i ? "active" : ""}
                  onClick={() => setImageIndex(i)}
                >
                  <img
                    src={
                      i === 0
                        ? p.image
                        : `/assets/products/${p.slug}-gallery.webp`
                    }
                    onError={(e) => (e.currentTarget.src = p.image)}
                    alt={
                      i === 0
                        ? "Primary product view"
                        : "Additional product view"
                    }
                  />
                </button>
              ),
            )}
            <span>AI-generated product imagery</span>
          </div>
        </div>
        <Panel className="overview-details">
          <div className="inline">
            <Badge>{p.stage}</Badge>
            <Badge tone="blue">🇺🇸 USA · 🇨🇦 Canada</Badge>
          </div>
          <h2>
            Everyday problem.
            <br />
            Extraordinary potential.
          </h2>
          <p>{p.description}</p>
          <div className="opportunity-block">
            <ScoreRing value={s} />
            <div>
              <h3>{classification(s)}</h3>
              <p>Weighted across 8 research criteria</p>
              <span className="confidence">
                <ShieldCheck size={14} />
                {p.confidence}% data confidence
              </span>
            </div>
          </div>
          <div className="four-metrics">
            <div>
              <span>Est. selling price</span>
              <b>{money(p.price)}</b>
            </div>
            <div>
              <span>Supplier cost</span>
              <b>{money(p.cost)}</b>
            </div>
            <div>
              <span>Shipping</span>
              <b>{money(p.shipping)}</b>
            </div>
            <div>
              <span>Gross margin</span>
              <b className="green-text">{percentMargin(p)}%</b>
            </div>
          </div>
          <div className="info-line">
            <Info size={14} />
            Opportunity and confidence scores are separate research signals.
          </div>
        </Panel>
      </div>
      <div className="tabs">
        {detailTabs.map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Overview" ? (
        <div className="two-col">
          <Panel
            title="The opportunity, broken down"
            subtitle="A balanced view of what makes this product interesting."
          >
            <div className="score-breakdown">
              {criteriaNames.map((n, i) => (
                <div key={n}>
                  <div>
                    <span>
                      {n}
                      <small> · {weights[i]}% weight</small>
                    </span>
                    <b>{p.criteria[i]}</b>
                  </div>
                  <div className="progress-track">
                    <i
                      style={{
                        width: p.criteria[i] + "%",
                        background: i % 2 ? "#9c80e7" : "#4b80ee",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
          <Panel
            title="Built for more than a quick sale"
            subtitle="A product with a clear place in your customer’s life."
          >
            <ScoreRadar product={p} />
            <div className="ai-note">
              <Sparkles size={18} />
              <p>
                <b>AI recommendation</b>Validate with a small customer test.{" "}
                {p.competition === "High"
                  ? "High competition calls for a distinct positioning angle."
                  : "Low saturation and a visible everyday benefit create room for a focused brand."}
              </p>
            </div>
          </Panel>
        </div>
      ) : tab === "Demand & Trends" ? (
        <>
          <div className="history-toolbar">
            <span>Product-specific simulated market history</span>
            <Select
              value={historyPeriod}
              onChange={setHistoryPeriod}
              options={["7 days", "30 days", "90 days"]}
              label="Product history period"
            />
          </div>
          <div className="two-col">
            <Panel
              title={`${historyPeriod.split(" ")[0]}-day demand momentum`}
              subtitle={`Simulated search interest · +${p.growth}% demand growth`}
            >
              <ActivityChart product={p} period={historyPeriod} />
            </Panel>
            <Panel
              title="USA vs Canada demand"
              subtitle="Relative consumer interest for this product"
            >
              <ActivityChart product={p} period={historyPeriod} country />
            </Panel>
            <Panel
              title="Monthly search volume"
              subtitle={`${(p.growth * 163).toLocaleString()} simulated monthly searches`}
            >
              <ActivityChart
                product={p}
                period={historyPeriod}
                metric="searches"
              />
            </Panel>
            <Panel
              title="Historical retail pricing"
              subtitle="Simulated marketplace price observations in USD"
            >
              <ActivityChart
                product={p}
                period={historyPeriod}
                metric="price"
              />
            </Panel>
            <Panel
              title="Historical marketplace sales rank"
              subtitle="A lower number represents a stronger simulated sales rank"
            >
              <ActivityChart product={p} period={historyPeriod} metric="rank" />
            </Panel>
            <Panel
              title="Seasonality & research perspective"
              subtitle="Reading the longer-term signals"
            >
              <p>
                Demand for {p.name.toLowerCase()} is up {p.growth}% in the
                illustrative research dataset.{" "}
                {p.id % 3 === 0
                  ? "A seasonal lift may contribute to current interest. Validate off-season demand before increasing inventory."
                  : "The product addresses a recurring problem. Validate whether the current growth pattern holds across different seasons."}
              </p>
              <div className="ai-note">
                <Sparkles size={18} />
                <p>
                  Review search demand alongside competition, returns, and
                  acquisition costs. A rising demand index alone does not
                  establish product-market fit.
                </p>
              </div>
            </Panel>
          </div>
        </>
      ) : tab === "Competition" ? (
        <>
          <div className="stats-grid">
            <Stat
              title="Competing brands"
              value={String(
                p.competition === "Low"
                  ? 18
                  : p.competition === "Medium"
                    ? 56
                    : 184,
              )}
              change="4.2%"
              icon={<Boxes size={18} />}
            />
            <Stat
              title="Competition intensity"
              value={p.competition}
              change="2.1%"
              icon={<Target size={18} />}
              color="purple"
            />
            <Stat
              title="Avg. competitor rating"
              value="4.3 / 5"
              change="1.2%"
              icon={<ShieldCheck size={18} />}
              color="green"
            />
            <Stat
              title="Saturation index"
              value={p.competition === "Low" ? "24 / 100" : "68 / 100"}
              change="3.4%"
              icon={<BarChart3 size={18} />}
              color="orange"
            />
          </div>
          <Panel title="A thoughtful market entry">
            <p>
              Differentiate with a focused audience, premium materials, and a
              clear before-and-after product demonstration. Test pricing near{" "}
              {money(p.price)} and validate customer acquisition costs before
              increasing inventory.
            </p>
            <Link className="text-link" to={"/app/competition?product=" + p.id}>
              Open competition workspace <ArrowUpRight size={15} />
            </Link>
          </Panel>
        </>
      ) : tab === "Profitability" ? (
        <Panel title="Know your numbers before you launch">
          <ProductFacts product={p} />
          <Link
            className="button primary"
            to={"/app/calculator?product=" + p.id}
          >
            Explore profitability scenarios
          </Link>
        </Panel>
      ) : tab === "Suppliers" ? (
        <Panel title="Three sourcing paths to explore">
          <p>
            Fictional suppliers with US warehouse options and tracked shipping
            to Canada. Estimated unit cost starts at {money(p.cost)} with a
            sample order of one unit.
          </p>
          <Link className="button primary" to={"/app/suppliers?q=" + p.name}>
            Explore suppliers
          </Link>
        </Panel>
      ) : tab === "Market Sources" ? (
        <Panel title="A connected view of the market">
          <div className="source-grid">
            {[
              "Amazon USA & Canada",
              "Google Trends",
              "Google Shopping",
              "Walmart USA",
              "CJdropshipping",
              "Google Search",
            ].map((n, i) => (
              <div className="source-tile" key={n}>
                <span className="platform-icon">{n[0]}</span>
                <div>
                  <b>{n}</b>
                  <small>Simulated · refreshed 5 min ago</small>
                </div>
                <CheckCircle2 size={18} className="green-text" />
              </div>
            ))}
          </div>
          <div className="info-callout">
            YouTube is supplementary consumer research and is excluded from the
            core opportunity score.
          </div>
          <img
            className="architecture"
            src="/assets/architecture/discovery.svg"
            alt="Product discovery workflow"
          />
        </Panel>
      ) : (
        <AnalysisContent product={p} tab={tab} />
      )}
    </>
  );
}
function ProductFacts({ product: p }: { product: Product }) {
  return (
    <div className="facts-grid">
      {[
        ["Selling price", money(p.price)],
        ["Sourcing cost", money(p.cost)],
        ["Shipping cost", money(p.shipping)],
        ["Gross product margin", percentMargin(p) + "%"],
        ["Est. contribution / sale", money(estimatedContribution(p))],
        ["Audience", p.audience],
        ["Brand potential", p.criteria[5] + " / 100"],
        ["Discovery date", p.discovered],
      ].map(([label, v]) => (
        <div key={label}>
          <span>{label}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
export function AnalysisContent({
  product: p,
  tab = "AI Analysis",
}: {
  product: Product;
  tab?: string;
}) {
  const brand = tab === "Brand Potential",
    pain = tab === "Customer Pain Points";
  const blocks = brand
    ? [
        [
          "One focused brand",
          "Position around convenience, quality, and a measurable everyday improvement. " +
            p.name +
            " is well suited to a demonstration-led brand.",
        ],
        [
          "Your people",
          p.audience +
            ". Lead with their daily routines rather than broad lifestyle claims.",
        ],
        [
          "Names to explore",
          "Daywell · Form & Function · Nestly · Everyday Better",
        ],
        [
          "A story that sells",
          "“A small upgrade. A better everyday.” Use an authentic problem → solution demonstration with a clear product benefit.",
        ],
        [
          "Room to grow",
          "Offer a starter bundle, complementary accessories, and a two-unit household pack. Validate cross-sell interest before expanding.",
        ],
        [
          "Creative direction",
          "Warm daylight, honest product close-ups, and real use cases. Show the transformation in the first three seconds.",
        ],
      ]
    : pain
      ? [
          [
            "The everyday friction",
            p.issue + ". This is the core pain point the product addresses.",
          ],
          [
            "Who feels it most",
            p.audience + " are likely to experience this frequently.",
          ],
          [
            "What customers say",
            "“I want something simple that does the job without taking up more space.” — Fictional customer feedback",
          ],
          [
            "What good looks like",
            "Fast setup, visible results, durable materials, and straightforward instructions.",
          ],
          [
            "Validation questions",
            "How often does this problem happen? What do customers do today? What would a good solution be worth?",
          ],
          [
            "Research next steps",
            "Interview 10 target customers, order samples, and test the product promise before committing to a larger order.",
          ],
        ]
      : [
          [
            "Why this product has potential",
            p.description +
              " Demand is up " +
              p.growth +
              "% in the simulated 90-day dataset.",
          ],
          [
            "The problem it solves",
            p.issue +
              ". A specific, visible problem makes the product benefit easy to communicate.",
          ],
          [
            "Target customer profile",
            p.audience +
              ". Focus early creative tests on one clearly defined use case.",
          ],
          [
            "Positioning & differentiation",
            "Build trust through product education, thoughtful packaging, a straightforward guarantee, and clear quality differences.",
          ],
          [
            "Pricing & marketing",
            `Test a retail price of ${money(p.price)}. Lead with the problem solved, use demonstration content, and validate paid acquisition economics.`,
          ],
          [
            "Risks worth researching",
            p.competition === "High"
              ? "Crowded listings and price pressure may increase acquisition costs. Validate differentiation before launch."
              : "Demand may be seasonal. Supplier consistency and shipping times need sample validation before launch.",
          ],
        ];
  return (
    <>
      <div className="analysis-header">
        <span className="float-spark">
          <Sparkles size={22} />
        </span>
        <div>
          <h2>
            {brand
              ? "A product today. A brand tomorrow."
              : pain
                ? "Start with the problem."
                : "A little more clarity for your next move."}
          </h2>
          <p>Locally generated research · Product-specific demo analysis</p>
        </div>
        <Badge tone="purple">SIMULATED AI</Badge>
      </div>
      <div className="analysis-grid">
        {blocks.map(([t, d], i) => (
          <Panel title={t} key={t}>
            <div className="analysis-number">
              {i % 3 === 0 ? (
                <Lightbulb size={19} />
              ) : i % 3 === 1 ? (
                <Target size={19} />
              ) : (
                <Sparkles size={19} />
              )}
            </div>
            <p>{d}</p>
          </Panel>
        ))}
      </div>
      <div className="info-callout">
        <Info size={17} />
        This research is illustrative. An opportunity score is a research aid
        and does not guarantee demand or profitability.
      </div>
    </>
  );
}
export function Trends() {
  const { products } = useStore();
  return (
    <>
      <PageHeading
        title="A little early. A lot of potential."
        description="Spot the next wave before it becomes everyone else’s discovery."
        eyebrow="EMERGING TRENDS"
      >
        <ExportButton />
      </PageHeading>
      <div className="lifecycle panel">
        {["Discovery", "Emerging", "Growing", "Trending", "Saturated"].map(
          (s, i) => (
            <div
              key={s}
              className={i === 1 || i === 2 ? "opportunity-stage" : ""}
            >
              <span>
                {i === 0 ? (
                  <Search size={20} />
                ) : i < 3 ? (
                  <TrendingUp size={20} />
                ) : i === 3 ? (
                  <Zap size={20} />
                ) : (
                  <Boxes size={20} />
                )}
              </span>
              <b>{s}</b>
              <small>
                {
                  [
                    "New signals",
                    "Early opportunity",
                    "Strong momentum",
                    "Peak attention",
                    "Crowded market",
                  ][i]
                }
              </small>
              {i < 4 && <ChevronRight className="lifecycle-arrow" size={18} />}
            </div>
          ),
        )}
      </div>
      <div className="two-col">
        <Panel
          title="Demand momentum vs. saturation"
          subtitle="Look for strong growth and room to differentiate."
        >
          <DemandScatter products={products} />
        </Panel>
        <Panel
          title="Rising search signals"
          subtitle="Simulated keyword momentum over 90 days"
        >
          {[
            ["portable shoe dryer", "+142%", "Low"],
            ["pet hair remover reusable", "+128%", "Low"],
            ["smart plant monitor", "+164%", "Low"],
            ["cordless scrubber", "+186%", "High"],
            ["desk arm support", "+139%", "Low"],
          ].map(([t, g, c]) => (
            <div className="keyword-row" key={t}>
              <span>
                <Search size={15} />
                {t}
              </span>
              <b className="green-text">{g}</b>
              <Badge tone={c === "Low" ? "green" : "orange"}>
                {c} competition
              </Badge>
            </div>
          ))}
        </Panel>
      </div>
      <div className="section-heading">
        <div>
          <h2>Early signals. Real possibilities.</h2>
          <p>Emerging products with room to grow.</p>
        </div>
        <Link className="text-link" to="/app/finder">
          All opportunities <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="product-grid">
        {products
          .filter((p) => p.stage === "Emerging")
          .slice(0, 4)
          .map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
      </div>
    </>
  );
}
export function Intelligence({ markets = false }: { markets?: boolean }) {
  const { products } = useStore();
  const [country, setCountry] = useState("All markets"),
    [category, setCategory] = useState("All categories"),
    [period, setPeriod] = useState("30 days");
  const { categories, inactiveCategories } = useStore();
  return (
    <>
      <PageHeading
        title={
          markets
            ? "Two markets. A world of opportunity."
            : "See the bigger picture."
        }
        description={
          markets
            ? "A side-by-side look at product potential in the United States and Canada."
            : "Connect the dots across categories, consumer interest, and market momentum."
        }
        eyebrow={markets ? "USA VS CANADA" : "MARKET INTELLIGENCE"}
      >
        <Select
          value={country}
          onChange={setCountry}
          options={["All markets", "USA", "Canada"]}
          label="Market"
        />
        <Select
          value={category}
          onChange={setCategory}
          options={[
            "All categories",
            ...categories.filter((c) => !inactiveCategories.includes(c)),
          ]}
          label="Category"
        />
        <Select
          value={period}
          onChange={setPeriod}
          options={["30 days", "7 days"]}
          label="Period"
        />
      </PageHeading>
      <div className="stats-grid">
        <Stat
          title="Monthly search demand"
          value={
            country === "Canada"
              ? "284.6K"
              : category === "All categories"
                ? "1.82M"
                : "248.2K"
          }
          change="18.6%"
          icon={<Search size={18} />}
        />
        <Stat
          title="Consumer interest"
          value={period === "7 days" ? "+12.4%" : "+28.4%"}
          change="6.2%"
          icon={<TrendingUp size={18} />}
          color="purple"
        />
        <Stat
          title="Average retail price"
          value={country === "Canada" ? "CA$46.24" : "$34.80"}
          change="4.2%"
          icon={<BarChart3 size={18} />}
          color="green"
        />
        <Stat
          title="Research opportunities"
          value={category === "All categories" ? "148" : "24"}
          change="24.6%"
          icon={<Target size={18} />}
          color="orange"
        />
      </div>
      {markets && (
        <div className="two-col">
          <Panel
            title="🇺🇸 United States"
            subtitle="Bigger audience. More defined niches."
          >
            <div className="market-number">
              1.54M <span>monthly search signals</span>
            </div>
            <div className="facts-grid">
              <div>
                <span>Average retail price</span>
                <b>$34.80 USD</b>
              </div>
              <div>
                <span>Market competition</span>
                <b>Moderate to high</b>
              </div>
              <div>
                <span>Typical delivery</span>
                <b>3–7 business days</b>
              </div>
              <div>
                <span>Primary opportunity</span>
                <b>Focused niche brands</b>
              </div>
            </div>
          </Panel>
          <Panel
            title="🇨🇦 Canada"
            subtitle="Less crowded. Room for thoughtful brands."
          >
            <div className="market-number">
              284.6K <span>monthly search signals</span>
            </div>
            <div className="facts-grid">
              <div>
                <span>Average retail price</span>
                <b>CA$46.24 CAD</b>
              </div>
              <div>
                <span>Market competition</span>
                <b>Low to moderate</b>
              </div>
              <div>
                <span>Typical delivery</span>
                <b>5–10 business days</b>
              </div>
              <div>
                <span>Primary opportunity</span>
                <b>Everyday problem solvers</b>
              </div>
            </div>
          </Panel>
        </div>
      )}
      <div className="two-col">
        <Panel
          title="Consumer interest over time"
          subtitle={`${country} · ${category} · Simulated data`}
        >
          <ActivityChart period={period} country />
        </Panel>
        <Panel
          title="Demand by category"
          subtitle="USA and Canada relative search interest"
        >
          <BarAnalytics country />
        </Panel>
      </div>
      <div className="two-col">
        <Panel
          title="Category opportunity map"
          subtitle="Weighted opportunity signals across the two markets"
        >
          <div className="heatmap">
            {categories.slice(0, 8).map((c, i) => (
              <div key={c}>
                <b>{c}</b>
                <span
                  style={{
                    background: `rgba(59,115,238,${0.12 + (i % 4) * 0.12})`,
                  }}
                >
                  {92 - i * 3} <small>USA</small>
                </span>
                <span
                  style={{
                    background: `rgba(139,92,246,${0.12 + (i % 3) * 0.14})`,
                  }}
                >
                  {89 - i * 2} <small>Canada</small>
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title="A market worth a closer look"
          subtitle="AI-generated local market perspective"
        >
          <div className="market-insight">
            <Sparkles size={30} />
            <h2>
              Less noise.
              <br />
              More meaningful signals.
            </h2>
            <p>
              Canadian pet care and home organization niches show lower
              simulated competition. US audiences offer more scale for clearly
              differentiated products.
            </p>
            <Link className="button secondary" to="/app/finder">
              Find your market fit
            </Link>
          </div>
        </Panel>
      </div>
      <div className="info-callout">
        Fixed demonstration exchange rate: 1 USD = 1.36 CAD. All market metrics
        are simulated. Shipping, taxes, and duties require separate validation.
      </div>
    </>
  );
}
