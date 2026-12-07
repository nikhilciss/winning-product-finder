import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Send,
  Plus,
  Copy,
  Bookmark,
  Check,
  Trash2,
  ArrowUpRight,
  Download,
  FileText,
  Printer,
  Play,
  Search,
  Truck,
  Star,
  ShieldCheck,
  Globe,
  GitCompareArrows,
  ChevronRight,
  CheckCircle2,
  Eye,
  Bell,
  Settings as SettingsIcon,
  Moon,
  Sun,
  RefreshCw,
  Calculator as CalculatorIcon,
  MessageSquare,
  SlidersHorizontal,
  TriangleAlert,
  Building2,
  Users,
  Target,
  TrendingUp,
  Box,
  Mail,
  Clock,
  X,
} from "lucide-react";

import { useStore, useLocal } from "../context/Store";
import {
  score,
  money,
  percentMargin,
  downloadCSV,
  classification,
  estimatedContribution,
} from "../services/calculations";
import {
  PageHeading,
  Panel,
  Stat,
  Badge,
  Select,
  Modal,
  SearchBox,
  EmptyState,
  IconButton,
  ScoreRing,
} from "../components/UI";
import { ProductCard } from "../components/Products";
import { ProfitChart, BarAnalytics, ActivityChart } from "../components/Charts";
import type { Product } from "../data/products";
export function Calculator() {
  const { products, settings } = useStore();
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(params.get("product") || "1"),
    [currency, setCurrency] = useState(settings.currency),
    [inputs, setInputs] = useLocal("calculator", {
      price: 49.99,
      cost: 12.5,
      shipping: 3.2,
      packaging: 1.2,
      advertising: 10,
      payment: 2.9,
      platform: 1,
      other: 0,
      refund: 3,
      sales: 300,
    });
  const [scenario, setScenario] = useState("Realistic");
  const p = products.find((p) => p.id === +selected) || products[0];
  const rate = currency === "CAD" ? settings.exchange : 1;
  const fee =
    (inputs.price * (inputs.payment + inputs.platform + inputs.refund)) / 100;
  const variable =
      inputs.cost +
      inputs.shipping +
      inputs.packaging +
      inputs.advertising +
      inputs.other +
      fee,
    contribution = inputs.price - variable,
    gross = inputs.price - inputs.cost;
  const updateProduct = (id: string) => {
    setSelected(id);
    const next = products.find((x) => x.id === +id);
    if (next)
      setInputs({
        ...inputs,
        price: next.price,
        cost: next.cost,
        shipping: next.shipping,
      });
  };
  const values = [
    ["price", "Selling price", 0.01],
    ["cost", "Product sourcing cost", 0.01],
    ["shipping", "Shipping cost", 0.01],
    ["packaging", "Packaging cost", 0.01],
    ["advertising", "Advertising CPA", 0.01],
    ["payment", "Payment processing (%)", 0.1],
    ["platform", "Platform transaction (%)", 0.1],
    ["other", "Other variable expenses", 0.01],
    ["refund", "Return / refund allowance (%)", 0.1],
    ["sales", "Expected monthly sales", 1],
  ] as const;
  return (
    <>
      <PageHeading
        title="Good ideas deserve good economics."
        description="Test the numbers, find your break-even point, and make room for profit."
        eyebrow="PROFITABILITY CALCULATOR"
      >
        <Select
          value={currency}
          onChange={setCurrency}
          options={["USD", "CAD"]}
          label="Currency"
        />
        <button
          className="button secondary"
          onClick={() =>
            downloadCSV("profitability", [
              ["Metric", "Value", "Currency"],
              ["Selling price", inputs.price * rate, currency],
              ["Variable cost", variable * rate, currency],
              ["Contribution", contribution * rate, currency],
              [
                "Monthly contribution",
                contribution * inputs.sales * rate,
                currency,
              ],
            ])
          }
        >
          <Download size={15} />
          Export calculation
        </button>
      </PageHeading>
      <div className="calculator-layout">
        <Panel
          title="Build your scenario"
          subtitle="Small adjustments can make a meaningful difference."
        >
          <label className="field">
            Start with a product
            <select
              value={selected}
              onChange={(e) => updateProduct(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="form-grid">
            {values.map(([k, label, step]) => (
              <label className="field" key={k}>
                {label}
                <div className="input-affix">
                  <span>
                    {k === "sales"
                      ? "#"
                      : ["payment", "platform", "refund"].includes(k)
                        ? "%"
                        : "$"}
                  </span>
                  <input
                    aria-label={label}
                    type="number"
                    min="0"
                    max={
                      ["payment", "platform", "refund"].includes(k)
                        ? 100
                        : undefined
                    }
                    step={step}
                    value={inputs[k]}
                    onChange={(e) =>
                      setInputs({
                        ...inputs,
                        [k]: Math.max(0, +e.target.value),
                      })
                    }
                  />
                </div>
              </label>
            ))}
          </div>
          <p className="field-help">
            Inputs use USD. Outputs convert using the fixed demo rate of 1 USD ={" "}
            {settings.exchange} CAD.
          </p>
        </Panel>
        <div>
          <div className="contribution-card">
            <div className="inline">
              <span className="calc-icon">
                <CalculatorIcon size={20} />
              </span>
              <span>YOUR ESTIMATED CONTRIBUTION</span>
            </div>
            <strong>
              {money(contribution * rate, currency)}
              <small> / sale</small>
            </strong>
            <div className="inline">
              <Badge tone={contribution > 0 ? "green" : "orange"}>
                {(inputs.price > 0
                  ? (contribution / inputs.price) * 100
                  : 0
                ).toFixed(1)}
                % contribution margin
              </Badge>
            </div>
            <p>
              After sourcing, shipping, advertising, fees, and expected refunds.
            </p>
            <div className="contribution-divider" />
            <div className="contribution-mini">
              <div>
                <span>Monthly revenue</span>
                <b>{money(inputs.price * inputs.sales * rate, currency)}</b>
              </div>
              <div>
                <span>Monthly contribution</span>
                <b>{money(contribution * inputs.sales * rate, currency)}</b>
              </div>
            </div>
          </div>
          <Panel title="Where each sale goes">
            <ProfitChart
              price={inputs.price * rate}
              cost={variable * rate}
              contribution={contribution * rate}
            />
            <div className="facts-grid">
              <div>
                <span>Gross profit</span>
                <b>{money(gross * rate, currency)}</b>
              </div>
              <div>
                <span>Gross product margin</span>
                <b>
                  {(inputs.price > 0
                    ? (gross / inputs.price) * 100
                    : 0
                  ).toFixed(1)}
                  %
                </b>
              </div>
              <div>
                <span>Break-even CPA</span>
                <b>
                  {money((contribution + inputs.advertising) * rate, currency)}
                </b>
              </div>
              <div>
                <span>Total variable costs</span>
                <b>{money(variable * rate, currency)}</b>
              </div>
            </div>
          </Panel>
        </div>
      </div>
      <Panel
        title="A little perspective goes a long way"
        subtitle="Compare outcomes as customer acquisition costs change."
      >
        <div className="scenario-grid">
          {["Pessimistic", "Realistic", "Optimistic"].map((s, i) => {
            const cpa = inputs.advertising * [1.35, 1, 0.75][i],
              c = inputs.price - (variable - inputs.advertising + cpa);
            return (
              <button
                className={"scenario-card " + (scenario === s ? "active" : "")}
                key={s}
                onClick={() => setScenario(s)}
              >
                <span>
                  {s}
                  {scenario === s && <CheckCircle2 size={15} />}
                </span>
                <strong>{money(c * rate, currency)}</strong>
                <small>
                  Contribution / sale · CPA {money(cpa * rate, currency)}
                </small>
                <p>
                  {money(c * inputs.sales * rate, currency)} monthly
                  contribution
                </p>
              </button>
            );
          })}
        </div>
      </Panel>
      <div className="info-callout">
        Illustrative unit economics. Contribution excludes fixed overhead,
        taxes, duties, and working capital costs. This is a planning tool using
        simulated assumptions.
      </div>
    </>
  );
}
type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  products: number[];
};
export function Assistant() {
  const { products, weights, notify, setReports, reports } = useStore();
  const [messages, setMessages] = useLocal<ChatMessage[]>("chat-messages", []);
  const [input, setInput] = useState(""),
    [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(
    () => end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    [messages, typing],
  );
  const prompts = [
    "Find high-potential products under $50",
    "Which products have low competition in Canada?",
    "Find products solving everyday household problems",
    "Suggest products suitable for one-product brands",
  ];
  const ask = (text: string) => {
    if (!text.trim() || typing) return;
    setInput("");
    setMessages((m) => [
      ...m,
      { id: Date.now(), role: "user", text, products: [] },
    ]);
    setTyping(true);
    setTimeout(() => {
      const lower = text.toLowerCase();
      const matched = products
        .filter(
          (p) =>
            (!lower.includes("canada") || p.country !== "USA") &&
            (!lower.includes("under") || p.price < 50) &&
            (!lower.includes("pet") || p.category === "Pet Care") &&
            (!lower.includes("household") ||
              ["Home & Kitchen", "Cleaning & Organization"].includes(
                p.category,
              )),
        )
        .sort((a, b) =>
          lower.includes("margin")
            ? percentMargin(b) - percentMargin(a)
            : score(b, weights) - score(a, weights),
        )
        .slice(0, 3);
      const named = products.find(
        (p) =>
          lower.includes(p.name.toLowerCase()) ||
          lower.includes(p.name.split(" ").slice(-2).join(" ").toLowerCase()),
      );
      const result = named ? [named] : matched;
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: `Here’s where I’d focus your research. ${result[0]?.name || "These products"} ${result.length === 1 ? "addresses a clear everyday problem" : "and these related opportunities solve visible everyday problems"} with ${result[0]?.competition.toLowerCase()} simulated competition.\n\n${result.map((p, i) => `${i + 1}. ${p.name} — ${score(p, weights)}/100 opportunity score, +${p.growth}% demand growth, ${money(p.price)} retail, and ${percentMargin(p)}% gross product margin.`).join("\n\n")}\n\nA thoughtful next step: order samples, interview five potential customers, and test a simple product demonstration. Validate acquisition costs before committing to inventory.\n\nThis is locally simulated research, not a prediction of commercial success.`,
          products: result.map((p) => p.id),
        },
      ]);
      setTyping(false);
    }, 1100);
  };
  return (
    <>
      <PageHeading
        title="A curious mind. An intelligent partner."
        description="Think through your next product idea with a little research assistance."
        eyebrow="AI RESEARCH ASSISTANT"
      >
        <Badge tone="purple">
          <Sparkles size={13} />
          Local research assistant
        </Badge>
      </PageHeading>
      <div className="chat-layout">
        <aside className="chat-history panel">
          <button
            className="button secondary"
            onClick={() => {
              setMessages([]);
              notify("New research conversation started");
            }}
          >
            <Plus size={16} />
            New conversation
          </button>
          <span className="eyebrow">RECENT RESEARCH</span>
          {messages
            .filter((m) => m.role === "user")
            .slice(-7)
            .reverse()
            .map((m) => (
              <button
                key={m.id}
                onClick={() =>
                  document
                    .getElementById("message-" + m.id)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                <MessageSquare size={16} />
                <span>{m.text}</span>
              </button>
            ))}
          {messages.length === 0 && (
            <p className="muted">
              Your research conversations will appear here.
            </p>
          )}
          <div className="chat-tip">
            <Sparkles size={20} />
            <b>Stay curious.</b>
            <p>
              Ask about demand, competitors, pricing, or product positioning.
            </p>
          </div>
        </aside>
        <section className="chat-main panel">
          <div className="chat-top">
            <span className="assistant-avatar">
              <Sparkles size={19} />
            </span>
            <div>
              <b>Your product research partner</b>
              <small>Powered by local intelligence · Demo</small>
            </div>
            <Badge tone="green">Ready to explore</Badge>
          </div>
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <div className="assistant-orb">
                  <img
                    src="/assets/illustrations/assistant.webp"
                    alt="AI research companion"
                  />
                </div>
                <span className="eyebrow">LET’S CONNECT THE DOTS</span>
                <h2>What’s your next big idea?</h2>
                <p>
                  From “what if” to “worth exploring.”
                  <br />
                  Let’s find your next product opportunity together.
                </p>
                <div className="prompt-grid">
                  {prompts.map((p) => (
                    <button key={p} onClick={() => ask(p)}>
                      {p}
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  id={"message-" + m.id}
                  className={"chat-message " + m.role}
                  key={m.id}
                >
                  <div className={"message-avatar " + m.role}>
                    {m.role === "assistant" ? <Sparkles size={17} /> : "AM"}
                  </div>
                  <div className="message-body">
                    <b>
                      {m.role === "assistant" ? "Research assistant" : "You"}
                    </b>
                    <p>{m.text}</p>
                    {m.products.length > 0 && (
                      <div className="chat-product-list">
                        {m.products.map((id) => {
                          const p = products.find((p) => p.id === id);
                          return p ? (
                            <Link key={id} to={"/app/products/" + id}>
                              <img src={p.image} alt="" />
                              <span>
                                <b>{p.name}</b>
                                <small>
                                  {score(p, weights)} opportunity ·{" "}
                                  {money(p.price)}
                                </small>
                              </span>
                              <ArrowUpRight size={15} />
                            </Link>
                          ) : null;
                        })}
                      </div>
                    )}
                    {m.role === "assistant" && (
                      <div className="message-actions">
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(m.text);
                            notify("Research copied to clipboard");
                          }}
                        >
                          <Copy size={13} />
                          Copy
                        </button>
                        <button
                          onClick={() => {
                            setReports([
                              {
                                id: Date.now(),
                                name: "AI product research report",
                                date: "Dec 7, 2026",
                                type: "Analysis",
                                products: m.products.length,
                              },
                              ...reports,
                            ]);
                            notify("Research saved to your reports");
                          }}
                        >
                          <Bookmark size={13} />
                          Save research
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {typing && (
              <div className="typing">
                <Sparkles size={16} />
                <span />
                <span />
                <span />
                Connecting the dots...
              </div>
            )}
            <div ref={end} />
          </div>
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              aria-label="Your research question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question. Explore a possibility..."
            />
            <button
              disabled={typing || !input.trim()}
              aria-label="Send research question"
            >
              <Send size={18} />
            </button>
          </form>
          <small className="chat-disclaimer">
            Simulated AI research. Always validate product and market
            assumptions.
          </small>
        </section>
      </div>
    </>
  );
}
export function Comparison() {
  const { products, comparison, setComparison, weights, notify } = useStore();
  const [adding, setAdding] = useState(false);
  const selected = products.filter((p) => comparison.includes(p.id));
  const metrics: [string, (p: Product) => number | string, boolean][] = [
    ["Opportunity score", (p) => score(p, weights), true],
    ["Data confidence", (p) => p.confidence, true],
    ["Demand growth (%)", (p) => p.growth, true],
    ["Problem solving", (p) => p.criteria[1], true],
    ["Market saturation", (p) => 100 - p.criteria[3], false],
    ["Retail price ($)", (p) => p.price, true],
    ["Supplier cost ($)", (p) => p.cost, false],
    ["Shipping cost ($)", (p) => p.shipping, false],
    ["Contribution ($)", (p) => +estimatedContribution(p).toFixed(2), true],
    ["Gross margin (%)", (p) => percentMargin(p), true],
    ["Brand potential", (p) => p.criteria[5], true],
    ["Competition", (p) => p.competition, false],
    ["USA potential", (p) => p.criteria[0], true],
    ["Canada potential", (p) => p.criteria[0] - 3 + (p.id % 6), true],
    [
      "Product risk",
      (p) => (p.competition === "High" ? "Elevated" : "Moderate"),
      false,
    ],
  ];
  return (
    <>
      <PageHeading
        title="A clearer choice starts side by side."
        description="Compare up to four products across the metrics that matter."
        eyebrow="PRODUCT COMPARISON"
      >
        <button
          className="button primary"
          disabled={comparison.length >= 4}
          onClick={() => setAdding(true)}
        >
          <Plus size={16} />
          Add product
        </button>
      </PageHeading>
      {!selected.length ? (
        <EmptyState
          title="Make room for a side-by-side perspective."
          description="Choose a few products and compare their opportunity, economics, and market fit."
        >
          <button className="button primary" onClick={() => setAdding(true)}>
            Choose products
          </button>
        </EmptyState>
      ) : (
        <>
          <div className="comparison-table panel">
            <div
              className="comparison-header"
              style={{
                gridTemplateColumns: `190px repeat(${selected.length}, minmax(175px,1fr))`,
              }}
            >
              <div>
                <span className="eyebrow">THE BIG PICTURE</span>
                <h3>
                  {selected.length} products.
                  <br />
                  One next step.
                </h3>
              </div>
              {selected.map((p) => (
                <div key={p.id}>
                  <IconButton
                    label="Remove comparison product"
                    onClick={() =>
                      setComparison(comparison.filter((id) => id !== p.id))
                    }
                  >
                    <X size={15} />
                  </IconButton>
                  <img src={p.image} alt={p.name} />
                  <Link to={"/app/products/" + p.id}>{p.name}</Link>
                  <Badge>{classification(score(p, weights))}</Badge>
                </div>
              ))}
            </div>
            {metrics.map(([label, fn, high]) => {
              const vals = selected.map(fn);
              const best = vals.every((v) => typeof v === "number")
                ? high
                  ? Math.max(...(vals as number[]))
                  : Math.min(...(vals as number[]))
                : null;
              return (
                <div
                  className="comparison-row"
                  key={label}
                  style={{
                    gridTemplateColumns: `190px repeat(${selected.length}, minmax(175px,1fr))`,
                  }}
                >
                  <b>{label}</b>
                  {selected.map((p) => (
                    <span
                      key={p.id}
                      className={fn(p) === best ? "best-metric" : ""}
                    >
                      {fn(p)}
                      {fn(p) === best && <CheckCircle2 size={14} />}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="insight-banner">
            <Sparkles size={24} />
            <div>
              <h3>The strongest signal in your shortlist</h3>
              <p>
                {
                  [...selected].sort(
                    (a, b) => score(b, weights) - score(a, weights),
                  )[0]?.name
                }{" "}
                leads on weighted opportunity. Validate its sourcing quality and
                customer acquisition costs before making your final choice.
              </p>
            </div>
            <Badge tone="purple">AI COMPARISON</Badge>
          </div>
        </>
      )}
      {adding && (
        <Modal
          title="Add a product to your comparison"
          onClose={() => setAdding(false)}
        >
          <div className="picker-list">
            {products
              .filter((p) => !comparison.includes(p.id))
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    if (comparison.length < 4) {
                      setComparison([...comparison, p.id]);
                      setAdding(false);
                      notify("Product added to comparison");
                    }
                  }}
                >
                  <img src={p.image} alt="" />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.category}</small>
                  </span>
                  <Badge>{score(p, weights)}/100</Badge>
                  <Plus size={16} />
                </button>
              ))}
          </div>
        </Modal>
      )}
    </>
  );
}
export function Competition() {
  const { products } = useStore();
  const [params] = useSearchParams();
  const [id, setId] = useState(params.get("product") || "1");
  const p = products.find((p) => p.id === +id) || products[0];
  const [preview, setPreview] = useState("");
  if (!p)
    return (
      <EmptyState title="Add a product to explore the competitive landscape.">
        <Link className="button primary" to="/admin/products">
          Manage products
        </Link>
      </EmptyState>
    );
  return (
    <>
      <PageHeading
        title="Know the landscape. Find your space."
        description="Explore competitor positioning, pricing, and room to differentiate."
        eyebrow="COMPETITION ANALYSIS"
      >
        <select
          className="button secondary"
          aria-label="Product to analyse"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </PageHeading>
      <div className="stats-grid">
        <Stat
          title="Competing brands"
          value={
            p.competition === "Low"
              ? "18"
              : p.competition === "Medium"
                ? "56"
                : "184"
          }
          change="4.6%"
          icon={<Building2 size={18} />}
        />
        <Stat
          title="Saturation level"
          value={
            p.competition === "Low"
              ? "24%"
              : p.competition === "Medium"
                ? "52%"
                : "89%"
          }
          change="2.4%"
          icon={<Target size={18} />}
          color="purple"
        />
        <Stat
          title="Average retail price"
          value={money(p.price + 2.4)}
          change="1.8%"
          icon={<TrendingUp size={18} />}
          color="green"
        />
        <Stat
          title="Average rating"
          value="4.3 / 5"
          change="0.8%"
          icon={<Star size={18} />}
          color="orange"
        />
      </div>
      <div className="two-col">
        <Panel
          title="Marketplace seller distribution"
          subtitle="Simulated number of active listings by category"
        >
          <BarAnalytics mode="sellers" product={p} />
        </Panel>
        <Panel
          title="Competition over time"
          subtitle={p.name + " · Simulated activity"}
        >
          <ActivityChart />
        </Panel>
      </div>
      <div className="section-heading">
        <div>
          <h2>The competitive landscape</h2>
          <p>Fictional stores for an illustrative market comparison.</p>
        </div>
        <Badge tone="blue">4 marketplaces</Badge>
      </div>
      <div className="supplier-grid">
        {[
          "Everyday Labs",
          "Homekind Goods",
          "Urban Essentials",
          "Betterday Co.",
        ].map((name, i) => (
          <Panel key={name}>
            <div className="supplier-heading">
              <span className={"supplier-logo color-" + i}>{name[0]}.</span>
              <Badge tone={i % 2 ? "purple" : "blue"}>
                {
                  ["Amazon USA", "Amazon Canada", "Walmart", "Google Shopping"][
                    i
                  ]
                }
              </Badge>
            </div>
            <h3>{name}</h3>
            <p>{p.name}</p>
            <div className="facts-grid">
              <div>
                <span>Retail price</span>
                <b>{money(p.price + [3, -2, 5, 1][i])}</b>
              </div>
              <div>
                <span>Customer rating</span>
                <b>★ {4.1 + i / 10}</b>
              </div>
              <div>
                <span>Review count</span>
                <b>{128 + i * 73}</b>
              </div>
              <div>
                <span>Positioning</span>
                <b>
                  {["Value-first", "Design-led", "Mass market", "Premium"][i]}
                </b>
              </div>
            </div>
            <button
              className="button secondary full-width"
              onClick={() => setPreview(name)}
            >
              View competitor profile
            </button>
          </Panel>
        ))}
      </div>
      <div className="insight-banner">
        <Sparkles size={24} />
        <div>
          <h3>Your opening is in the details.</h3>
          <p>
            Most simulated competitors focus on price. Build a clearer product
            story around {p.issue.toLowerCase()}, with better instructions,
            thoughtful packaging, and fast local delivery.
          </p>
        </div>
      </div>
      {preview && (
        <Modal
          title={preview + " · Fictional competitor"}
          onClose={() => setPreview("")}
        >
          <h3>{p.name}</h3>
          <p>
            This fictional competitor targets broad marketplace shoppers with
            generic listing photography and a price-led position.
            Differentiation opportunities include clearer demonstrations, a
            specific customer niche, and a stronger post-purchase experience.
          </p>
          <div className="facts-grid">
            <div>
              <span>Fulfilment</span>
              <b>Marketplace fulfilled</b>
            </div>
            <div>
              <span>Brand strength</span>
              <b>Moderate</b>
            </div>
            <div>
              <span>Review sentiment</span>
              <b>4.3 / 5</b>
            </div>
            <div>
              <span>Data status</span>
              <b>Simulated</b>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Suppliers() {
  const { products, notify } = useStore();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || ""),
    [warehouse, setWarehouse] = useState("All warehouses"),
    [saved, setSaved] = useLocal<number[]>("saved-suppliers", []),
    [detail, setDetail] = useState<Product | null>(null),
    [compared, setCompared] = useState<number[]>([]),
    [showCompare, setShowCompare] = useState(false);
  const filtered = products.filter(
    (p) =>
      (
        p.name +
        " " +
        [
          "Evergreen Sourcing",
          "Northstar Supply",
          "Pacific Commerce",
          "Brightway Goods",
        ][(p.id - 1) % 4]
      )
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (warehouse === "All warehouses" || warehouse === "USA warehouse"
        ? warehouse === "All warehouses" || p.id % 3 !== 0
        : p.country !== "USA"),
  );
  return (
    <>
      <PageHeading
        title="A great product needs a great partner."
        description="Explore fictional sourcing options, compare costs, and plan your supply chain."
        eyebrow="SUPPLIER FINDER"
      >
        <button
          className="button secondary"
          disabled={compared.length < 2}
          onClick={() => setShowCompare(true)}
        >
          <GitCompareArrows size={15} />
          Compare suppliers ({compared.length})
        </button>
      </PageHeading>
      <div className="info-callout">
        <ShieldCheck size={17} />
        Supplier names, ratings, stock, and verification badges are fictional.
        No real supplier relationships or contact details are provided.
      </div>
      <Panel className="filter-panel">
        <div className="filter-top">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search products or suppliers..."
          />
          <Select
            value={warehouse}
            onChange={setWarehouse}
            options={["All warehouses", "USA warehouse", "Ships to Canada"]}
            label="Warehouse"
          />
          <Badge tone="blue">{filtered.length} sourcing opportunities</Badge>
        </div>
      </Panel>
      <div className="supplier-grid">
        {filtered.slice(0, 12).map((p, i) => (
          <Panel key={p.id}>
            <div className="supplier-product-photo">
              <img src={p.image} alt={p.name} />
              <Badge tone="blue">
                {p.id % 3 === 0 ? "China warehouse" : "USA warehouse"}
              </Badge>
            </div>
            <div className="supplier-heading">
              <h3>
                {
                  [
                    "Evergreen Sourcing",
                    "Northstar Supply",
                    "Pacific Commerce",
                    "Brightway Goods",
                  ][(p.id - 1) % 4]
                }
              </h3>
              <span className="rating">
                <Star size={12} fill="currentColor" />
                4.{7 - (i % 3)}
              </span>
            </div>
            <p>{p.name}</p>
            <div className="facts-grid">
              <div>
                <span>Unit price</span>
                <b>{money(p.cost)}</b>
              </div>
              <div>
                <span>MOQ</span>
                <b>1 unit</b>
              </div>
              <div>
                <span>Shipping</span>
                <b>{money(p.shipping)} · 3–7 days</b>
              </div>
              <div>
                <span>Availability</span>
                <b className="green-text">{1200 + i * 137} units</b>
              </div>
            </div>
            <div className="inline supplier-badges">
              <Badge tone="green">
                <ShieldCheck size={12} />
                Demo verified
              </Badge>
              <Badge tone="gray">Samples available</Badge>
            </div>
            <div className="supplier-actions">
              <button className="button secondary" onClick={() => setDetail(p)}>
                View details
              </button>
              <IconButton
                label="Save supplier"
                onClick={() => {
                  setSaved(
                    saved.includes(p.id)
                      ? saved.filter((x) => x !== p.id)
                      : [...saved, p.id],
                  );
                  notify(
                    saved.includes(p.id)
                      ? "Supplier removed"
                      : "Supplier saved",
                  );
                }}
              >
                <Bookmark
                  size={17}
                  fill={saved.includes(p.id) ? "currentColor" : "none"}
                />
              </IconButton>
              <IconButton
                label="Compare supplier"
                onClick={() => {
                  if (compared.length >= 4 && !compared.includes(p.id)) {
                    notify("Compare up to four suppliers");
                    return;
                  }
                  setCompared(
                    compared.includes(p.id)
                      ? compared.filter((x) => x !== p.id)
                      : [...compared, p.id],
                  );
                }}
              >
                {compared.includes(p.id) ? (
                  <Check size={17} />
                ) : (
                  <Plus size={17} />
                )}
              </IconButton>
            </div>
          </Panel>
        ))}
      </div>
      {!filtered.length && <EmptyState />}
      {detail && (
        <Modal
          title="Fictional supplier details"
          onClose={() => setDetail(null)}
        >
          <div className="supplier-detail">
            <img src={detail.image} alt={detail.name} />
            <div>
              <h3>{detail.name}</h3>
              <p>
                Local CJdropshipping-style demonstration listing. Sample
                availability: yes. Stock is simulated and no actual orders can
                be placed.
              </p>
              <Badge>
                <ShieldCheck size={13} />
                Illustrative verification
              </Badge>
            </div>
          </div>
          <div className="facts-grid">
            <div>
              <span>Unit price</span>
              <b>{money(detail.cost)}</b>
            </div>
            <div>
              <span>Warehouse</span>
              <b>{detail.id % 3 ? "New Jersey, USA" : "Shenzhen, China"}</b>
            </div>
            <div>
              <span>Canada delivery</span>
              <b>5–10 business days</b>
            </div>
            <div>
              <span>Sample order</span>
              <b>1 unit</b>
            </div>
          </div>
          <button
            className="button primary"
            onClick={() => {
              setSaved([...new Set([...saved, detail.id])]);
              notify("Supplier added to sourcing shortlist");
              setDetail(null);
            }}
          >
            Save supplier
          </button>
        </Modal>
      )}
      {showCompare && (
        <Modal
          title="Supplier comparison"
          onClose={() => setShowCompare(false)}
          wide
        >
          <div className="scenario-grid">
            {products
              .filter((p) => compared.includes(p.id))
              .map((p) => (
                <Panel title={p.name} key={p.id}>
                  <p>Unit cost: {money(p.cost)}</p>
                  <p>Shipping: {money(p.shipping)}</p>
                  <p>Delivery: 3–7 days</p>
                  <Badge tone="green">Sample available</Badge>
                </Panel>
              ))}
          </div>
        </Modal>
      )}
    </>
  );
}
export function YouTube() {
  const { products } = useStore();
  const [video, setVideo] = useState<Product | null>(null),
    [query, setQuery] = useState("");
  return (
    <>
      <PageHeading
        title="Listen to the people behind the demand."
        description="Explore consumer themes, demonstration concepts, and fictional video engagement."
        eyebrow="YOUTUBE RESEARCH"
      >
        <Badge tone="orange">Supplementary research</Badge>
      </PageHeading>
      <div className="info-callout">
        <Play size={16} />
        Video engagement is simulated and excluded from product opportunity
        scores. These are local demonstrations, with no embedded videos.
      </div>
      <SearchBox
        value={query}
        onChange={setQuery}
        placeholder="Search product demonstrations..."
      />
      <div className="video-grid">
        {products
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 12)
          .map((p, i) => (
            <button
              className="video-card panel"
              key={p.id}
              onClick={() => setVideo(p)}
            >
              <div className="video-thumb">
                <img
                  src={
                    p.id <= 36
                      ? "/assets/thumbnails/" + p.slug + ".webp"
                      : p.image
                  }
                  alt={p.name}
                />
                <span className="thumbnail-copy">
                  SMALL UPGRADE.
                  <br />
                  <b>BIG DIFFERENCE.</b>
                </span>
                <span className="play-circle">
                  <Play size={23} fill="currentColor" />
                </span>
                <span className="video-duration">{4 + (i % 6)}:32</span>
              </div>
              <div className="video-content">
                <h3>
                  {
                    [
                      "Does it actually work?",
                      "The everyday upgrade I didn’t expect",
                      "Putting it to the test",
                    ][i % 3]
                  }{" "}
                  {p.name}
                </h3>
                <div className="inline">
                  <div className="mini-avatar">{["E", "D", "J"][i % 3]}</div>
                  <span>
                    {
                      ["Everyday Finds", "Design for Living", "Just Tried It"][
                        i % 3
                      ]
                    }
                    <small>
                      {(24.8 + i * 13.4).toFixed(1)}K simulated views · Dec{" "}
                      {7 - (i % 7)}, 2026
                    </small>
                  </span>
                </div>
                <div className="video-tags">
                  <Badge tone="gray">Problem → solution</Badge>
                  <Badge tone="gray">Product demo</Badge>
                </div>
              </div>
            </button>
          ))}
      </div>
      {video && (
        <Modal
          title="Local video research preview"
          onClose={() => setVideo(null)}
          wide
        >
          <div className="video-preview">
            <img src={video.image} alt={video.name} />
            <div>
              <Play size={38} />
              <h2>Let’s put {video.name.toLowerCase()} to the test.</h2>
              <p>Local demonstration concept · No actual video playback</p>
            </div>
          </div>
          <div className="facts-grid">
            <div>
              <span>Simulated views</span>
              <b>48,200</b>
            </div>
            <div>
              <span>Likes</span>
              <b>2,430</b>
            </div>
            <div>
              <span>Comments</span>
              <b>184</b>
            </div>
            <div>
              <span>Theme</span>
              <b>Everyday convenience</b>
            </div>
          </div>
          <p>
            <b>Consumer interest:</b> Customers want to see a clear
            demonstration of the product solving {video.issue.toLowerCase()}. A
            compelling concept would show a familiar frustration, the product in
            action, and an honest result.
          </p>
          <div className="info-callout">
            Fictional feedback: “Would love to see how it holds up with everyday
            use.” · “A comparison with my current solution would help.”
          </div>
        </Modal>
      )}
    </>
  );
}
export function Reports() {
  const { reports, setReports, products, weights, notify } = useStore();
  const [query, setQuery] = useState(""),
    [type, setType] = useState("All reports"),
    [preview, setPreview] = useState<number | null>(null),
    [generating, setGenerating] = useState(false);
  const current = reports.find((r) => r.id === preview);
  const rows = [
    [
      "Product",
      "Category",
      "Opportunity",
      "Retail price",
      "Demand growth",
      "Competition",
    ],
    ...products.map((p) => [
      p.name,
      p.category,
      score(p, weights),
      p.price,
      p.growth,
      p.competition,
    ]),
  ];
  const pdf = async (title: string) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Winning Product Finder", 18, 22);
    doc.setFontSize(13);
    doc.text(title, 18, 33);
    doc.setFontSize(9);
    doc.text("Demo Mode - Simulated Market Data | December 7, 2026", 18, 42);
    let y = 56;
    products
      .slice()
      .sort((a, b) => score(b, weights) - score(a, weights))
      .forEach((p, i) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(10);
        doc.text(`${i + 1}. ${p.name}`, 18, y);
        doc.setFontSize(9);
        doc.text(
          `Score: ${score(p, weights)}/100 | Price: ${money(p.price)} | Demand: +${p.growth}% | Competition: ${p.competition}`,
          18,
          y + 6,
        );
        y += 17;
      });
    doc.save(title.toLowerCase().replaceAll(" ", "-") + ".pdf");
    notify("PDF report downloaded");
  };
  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      const r = {
        id: Date.now(),
        name:
          "Product discovery report · " +
          new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        date: "Dec 7, 2026",
        type: "Discovery",
        products: products.length,
      };
      setReports([r, ...reports]);
      setPreview(r.id);
      setGenerating(false);
      notify("Research report generated from your product dataset");
    }, 1200);
  };
  return (
    <>
      <PageHeading
        title="Your research. Ready for the next step."
        description="Keep your discoveries, market perspectives, and product analyses in one place."
        eyebrow="RESEARCH REPORTS"
      >
        <button
          className="button primary"
          disabled={generating}
          onClick={generate}
        >
          {generating ? (
            <RefreshCw size={16} className="spin" />
          ) : (
            <Plus size={16} />
          )}{" "}
          {generating ? "Generating report..." : "Generate report"}
        </button>
      </PageHeading>
      <Panel className="filter-panel">
        <div className="filter-top">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search reports..."
          />
          <Select
            value={type}
            onChange={setType}
            options={["All reports", "Discovery", "Market", "Analysis"]}
            label="Report type"
          />
          <Badge tone="blue">{reports.length} saved reports</Badge>
        </div>
      </Panel>
      <div className="reports-grid">
        {reports
          .filter(
            (r) =>
              r.name.toLowerCase().includes(query.toLowerCase()) &&
              (type === "All reports" || r.type === type),
          )
          .map((r) => (
            <Panel key={r.id}>
              <div className="report-top">
                <div className="report-icon">
                  <FileText size={23} />
                </div>
                <Badge
                  tone={
                    r.type === "Discovery"
                      ? "blue"
                      : r.type === "Market"
                        ? "purple"
                        : "green"
                  }
                >
                  {r.type}
                </Badge>
              </div>
              <h3>{r.name}</h3>
              <p>
                {r.date} · {r.products} products · Simulated data
              </p>
              <div className="report-actions">
                <button
                  className="button secondary"
                  onClick={() => setPreview(r.id)}
                >
                  <Eye size={15} />
                  Preview
                </button>
                <IconButton
                  label="Download report PDF"
                  onClick={() => pdf(r.name)}
                >
                  <Download size={17} />
                </IconButton>
                <IconButton
                  label="Delete report"
                  onClick={() => {
                    setReports(reports.filter((x) => x.id !== r.id));
                    notify("Report removed");
                  }}
                >
                  <Trash2 size={16} />
                </IconButton>
              </div>
            </Panel>
          ))}
      </div>
      {reports.length === 0 && (
        <EmptyState title="Your research library starts here.">
          <button className="button primary" onClick={generate}>
            Generate your first report
          </button>
        </EmptyState>
      )}
      {current && (
        <Modal title={current.name} onClose={() => setPreview(null)} wide>
          <div className="report-preview">
            <span className="eyebrow">
              WINNING PRODUCT FINDER · RESEARCH BRIEF
            </span>
            <h2>A clearer view of your next opportunity.</h2>
            <p>
              {products.length} products reviewed across 12 categories.{" "}
              {products.filter((p) => score(p, weights) >= 85).length} show
              high-potential opportunity signals in the locally simulated
              dataset.
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Score</th>
                    <th>Price</th>
                    <th>Growth</th>
                  </tr>
                </thead>
                <tbody>
                  {[...products]
                    .sort((a, b) => score(b, weights) - score(a, weights))
                    .slice(0, 10)
                    .map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{score(p, weights)}</td>
                        <td>{money(p.price)}</td>
                        <td>+{p.growth}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="info-callout">
              All figures are simulated research signals and require independent
              validation.
            </div>
          </div>
          <div className="modal-bottom">
            <button className="button secondary" onClick={() => window.print()}>
              <Printer size={15} />
              Print
            </button>
            <button
              className="button secondary"
              onClick={() => downloadCSV(current.name, rows)}
            >
              <Download size={15} />
              CSV
            </button>
            <button
              className="button primary"
              onClick={() => pdf(current.name)}
            >
              <Download size={15} />
              Download PDF
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Notifications() {
  const { alerts, setAlerts, settings, setSettings, notify } = useStore();
  const [filter, setFilter] = useState("All notifications");
  return (
    <>
      <PageHeading
        title="The signals you’ll want to know about."
        description="A quieter way to stay close to your most promising opportunities."
        eyebrow="ALERTS & NOTIFICATIONS"
      >
        <button
          className="button secondary"
          onClick={() => {
            setAlerts(alerts.map((a) => ({ ...a, read: true })));
            notify("All notifications marked as read");
          }}
        >
          <Check size={15} />
          Mark all read
        </button>
        <button
          className="button secondary"
          onClick={() => {
            setAlerts([]);
            notify("Notifications cleared");
          }}
        >
          <Trash2 size={15} />
          Clear all
        </button>
      </PageHeading>
      <div className="notifications-layout">
        <Panel>
          <div className="tabs notification-tabs">
            {["All notifications", "Unread", "Opportunities", "Warnings"].map(
              (t) => (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={filter === t ? "active" : ""}
                >
                  {t}
                </button>
              ),
            )}
          </div>
          {alerts
            .filter((a) =>
              filter === "Unread"
                ? !a.read
                : filter === "Opportunities"
                  ? a.type === "opportunity"
                  : filter === "Warnings"
                    ? a.type === "warning"
                    : true,
            )
            .map((a) => (
              <div
                key={a.id}
                className={"notification-row " + (!a.read ? "unread" : "")}
              >
                <span
                  className={
                    "notification-icon " +
                    (a.type === "warning" ? "orange" : "blue")
                  }
                >
                  {a.type === "warning" ? (
                    <TriangleAlert size={19} />
                  ) : a.type === "opportunity" ? (
                    <Sparkles size={19} />
                  ) : (
                    <Bell size={19} />
                  )}
                </span>
                <div>
                  <h3>
                    {a.title}
                    {!a.read && <i />}
                  </h3>
                  <p>{a.message}</p>
                  <small>{a.time} · Simulated alert</small>
                </div>
                <IconButton
                  label={a.read ? "Mark unread" : "Mark read"}
                  onClick={() =>
                    setAlerts(
                      alerts.map((x) =>
                        x.id === a.id ? { ...x, read: !x.read } : x,
                      ),
                    )
                  }
                >
                  <Check size={16} />
                </IconButton>
              </div>
            ))}
          {alerts.length === 0 && (
            <EmptyState
              title="You’re all caught up."
              description="New simulated market signals will appear here."
            />
          )}
        </Panel>
        <Panel
          title="A little less noise"
          subtitle="Make your alerts work for you."
        >
          <label className="toggle-row">
            <span>
              <b>Research notifications</b>
              <small>New discoveries and market changes</small>
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={settings.notifications}
              onChange={(e) =>
                setSettings({ ...settings, notifications: e.target.checked })
              }
            />
          </label>
          <p className="muted">
            Your preference is saved locally on this browser.
          </p>
          <Link className="button secondary full-width" to="/app/settings">
            <SlidersHorizontal size={15} />
            Manage preferences
          </Link>
        </Panel>
      </div>
    </>
  );
}
export function Settings() {
  const { settings, setSettings, notify } = useStore();
  const [tab, setTab] = useState("Profile"),
    [draft, setDraft] = useState(settings),
    [reset, setReset] = useState(false);
  useEffect(() => setDraft(settings), [settings]);
  return (
    <>
      <PageHeading
        title="Make this workspace yours."
        description="A few preferences for a more personal research experience."
        eyebrow="SETTINGS"
      >
        <button
          className="button primary"
          onClick={() => {
            setSettings(draft);
            notify("Your preferences have been saved");
          }}
        >
          <Check size={16} />
          Save changes
        </button>
      </PageHeading>
      <div className="tabs">
        {[
          "Profile",
          "Research preferences",
          "Notifications",
          "Appearance",
          "Demo data",
        ].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t ? "active" : ""}
          >
            {t}
          </button>
        ))}
      </div>
      <Panel
        title={tab === "Profile" ? "A little about you" : tab}
        subtitle="Settings are saved locally in this browser."
      >
        {tab === "Profile" ? (
          <div className="settings-form">
            <div className="profile-edit">
              <div className="avatar large-avatar">
                {draft.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div>
                <h3>{draft.name}</h3>
                <p>Pro research workspace · Demo account</p>
              </div>
            </div>
            <div className="form-grid">
              <label className="field">
                Full name
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
              <label className="field">
                Email address
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) =>
                    setDraft({ ...draft, email: e.target.value })
                  }
                />
              </label>
            </div>
          </div>
        ) : tab === "Research preferences" ? (
          <div className="form-grid settings-form">
            <label className="field">
              Preferred target market
              <select
                value={draft.country}
                onChange={(e) =>
                  setDraft({ ...draft, country: e.target.value })
                }
              >
                <option>Both</option>
                <option>USA</option>
                <option>Canada</option>
              </select>
            </label>
            <label className="field">
              Preferred currency
              <select
                value={draft.currency}
                onChange={(e) =>
                  setDraft({ ...draft, currency: e.target.value })
                }
              >
                <option>USD</option>
                <option>CAD</option>
              </select>
            </label>
            <label className="field">
              Preferred category
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value })
                }
              >
                {[
                  "Pet Care",
                  "Home & Kitchen",
                  "Fitness & Wellness",
                  "Office & Productivity",
                  "All categories",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Fixed demo exchange rate
              <input
                type="number"
                min="0.1"
                step="0.01"
                value={draft.exchange}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    exchange: Math.max(0.1, +e.target.value),
                  })
                }
              />
            </label>
          </div>
        ) : tab === "Notifications" ? (
          <label className="toggle-row settings-form">
            <span>
              <b>Research alerts</b>
              <small>
                Receive new opportunity, demand, and supplier updates
              </small>
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={draft.notifications}
              onChange={(e) =>
                setDraft({ ...draft, notifications: e.target.checked })
              }
            />
          </label>
        ) : tab === "Appearance" ? (
          <div className="appearance-options">
            <button
              className={!draft.dark ? "active" : ""}
              onClick={() => setDraft({ ...draft, dark: false })}
            >
              <Sun size={30} />
              <h3>Light & clear</h3>
              <p>A fresh perspective for your daily research.</p>
            </button>
            <button
              className={draft.dark ? "active" : ""}
              onClick={() => setDraft({ ...draft, dark: true })}
            >
              <Moon size={30} />
              <h3>After hours</h3>
              <p>A quieter workspace when the lights go down.</p>
            </button>
          </div>
        ) : (
          <>
            <div className="info-callout">
              Reset restores all products, scores, watchlists, chats, reports,
              and settings to their original demonstration values.
            </div>
            <button className="button danger" onClick={() => setReset(true)}>
              <RefreshCw size={16} />
              Reset demo data
            </button>
            <div className="section-heading">
              <h3>Proposed production architecture</h3>
              <Badge tone="gray">Concept only</Badge>
            </div>
            <img
              className="architecture"
              src="/assets/architecture/system.svg"
              alt="Proposed production architecture, services not running in this static demo"
            />
          </>
        )}
      </Panel>
      {reset && (
        <Modal title="Start fresh?" onClose={() => setReset(false)}>
          <p>
            This clears changes saved by this demo in this browser and restores
            the original dataset.
          </p>
          <div className="modal-bottom">
            <button
              className="button secondary"
              onClick={() => setReset(false)}
            >
              Keep my data
            </button>
            <button
              className="button danger"
              onClick={() => {
                Object.keys(localStorage)
                  .filter((k) => k.startsWith("wpf-"))
                  .forEach((k) => localStorage.removeItem(k));
                window.location.href = "/app/dashboard";
              }}
            >
              Reset demo data
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Login() {
  const { setSession } = useStore();
  const navigate = useNavigate();
  const [role, setRole] = useState<"user" | "admin">("user");
  const accounts = {
    user: {
      email: "demo@winningproductfinder.com",
      password: "Demo@123",
      label: "User Dashboard",
    },
    admin: {
      email: "admin@winningproductfinder.com",
      password: "Admin@123",
      label: "Admin Dashboard",
    },
  };
  const [email, setEmail] = useState(accounts.user.email),
    [password, setPassword] = useState("Demo@123"),
    [error, setError] = useState("");
  const enter = () => {
    setSession({ role, loggedIn: true });
    navigate(role === "admin" ? "/admin/dashboard" : "/app/dashboard", {
      replace: true,
    });
  };
  return (
    <div className="login-page">
      <div className="login-story">
        <Link className="brand" to="/">
          <img src="/assets/logo.webp" alt="Winning Product Finder" />
          <span>
            winning<span>product finder.</span>
          </span>
        </Link>
        <div>
          <span className="banner-tag">
            <Sparkles size={14} />A LITTLE AHEAD OF THE TREND
          </span>
          <h1>
            Big ideas start
            <br />
            with a little
            <br />
            <em>discovery.</em>
          </h1>
          <p>
            Find products that solve real problems.
            <br />
            Build a brand that makes a difference.
          </p>
          <div className="login-product-stack">
            {[
              "portable-electric-shoe-dryer",
              "reusable-pet-hair-remover",
              "automatic-pet-paw-cleaner",
            ].map((s) => (
              <img
                key={s}
                src={"/assets/products/" + s + ".webp"}
                alt="Product discovery"
              />
            ))}
          </div>
        </div>
        <small>Demo Mode – Simulated Market Data</small>
      </div>
      <div className="login-form">
        <div>
          <span className="eyebrow">WELCOME TO YOUR NEXT CHAPTER</span>
          <h2>A fresh perspective awaits.</h2>
          <p>Choose your dashboard and log in to your workspace.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                email === accounts[role].email &&
                password === accounts[role].password
              )
                enter();
              else
                setError(
                  `Use the demo email and password for the selected ${accounts[role].label}.`,
                );
            }}
          >
            <label className="field">
              Login as
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as "user" | "admin";
                  setRole(nextRole);
                  setEmail(accounts[nextRole].email);
                  setPassword(accounts[nextRole].password);
                  setError("");
                }}
              >
                <option value="user">User Dashboard</option>
                <option value="admin">Admin Dashboard</option>
              </select>
            </label>
            <label className="field">
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <button className="button primary full-width" type="submit">
              Log in to {accounts[role].label} <ArrowUpRight size={16} />
            </button>
          </form>
          <p className="field-help">
            Demo credentials are prefilled for your selected dashboard.
          </p>
          <small className="login-foot">
            Demonstration only. No actual authentication or external services.
          </small>
        </div>
      </div>
    </div>
  );
}
