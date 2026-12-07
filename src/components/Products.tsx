import { Link } from "react-router-dom";
import { useState } from "react";
import productColors from "../data/productColors.json";
import {
  Bookmark,
  Plus,
  ArrowUpRight,
  GitCompareArrows,
  Check,
  ShoppingBag,
  Globe,
  Eye,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Product } from "../data/products";
import { useStore } from "../context/Store";
import { score, money, percentMargin } from "../services/calculations";
import { Badge, IconButton, ScoreRing, Modal } from "./UI";
export function ProductCard({
  product: p,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const { weights, watchlist, toggleWatch, comparison, toggleCompare } =
    useStore();
  const [preview, setPreview] = useState(false);
  return (
    <article className={"product-card " + (compact ? "compact" : "")}>
      <div
        className="product-image"
        style={{
          backgroundColor: (productColors as Record<string, string>)[
            p.image.split("/").pop()!
          ],
        }}
      >
        <Link to={"/app/products/" + p.id}>
          <img src={p.image} alt={p.name} loading="lazy" />
        </Link>
        <Badge
          tone={
            p.stage === "Saturated"
              ? "orange"
              : p.stage === "Growing"
                ? "purple"
                : "green"
          }
        >
          {p.stage === "Emerging" ? "↗ " : ""}
          {p.stage}
        </Badge>
        <IconButton
          label={
            watchlist.includes(p.id)
              ? "Remove from watchlist"
              : "Add to watchlist"
          }
          onClick={() => toggleWatch(p.id)}
          className={watchlist.includes(p.id) ? "saved" : ""}
        >
          <Bookmark
            size={16}
            fill={watchlist.includes(p.id) ? "currentColor" : "none"}
          />
        </IconButton>
        <button className="quick-preview" onClick={() => setPreview(true)}>
          <Eye size={13} />
          Quick look
        </button>
      </div>
      <div className="product-content">
        <div className="product-category">
          {p.category}
          <span>🇺🇸 🇨🇦</span>
        </div>
        <div className="product-title">
          <Link to={"/app/products/" + p.id}>
            <h3>{p.name}</h3>
          </Link>
          <div className="product-score">
            {score(p, weights)}
            <span>/100</span>
          </div>
        </div>
        <div className="product-indicators">
          <span>
            <ArrowUpRight size={13} />
            {p.growth}% <small>demand</small>
          </span>
          <span>
            <i className={"competition-dot " + p.competition.toLowerCase()} />
            {p.competition} competition
          </span>
        </div>
        <div className="product-metrics">
          <div>
            <span>Est. selling price</span>
            <b>{money(p.price)}</b>
          </div>
          <div>
            <span>Gross margin</span>
            <b className="green-text">{percentMargin(p)}%</b>
          </div>
        </div>
        {!compact && (
          <div className="product-extra">
            <div>
              <span>Supplier cost</span>
              <b>{money(p.cost)}</b>
            </div>
            <div>
              <ShieldCheck size={12} />
              {p.confidence}% confidence
            </div>
            <div>
              <span>Brand potential</span>
              <b>{p.criteria[5]}/100</b>
            </div>
            <div>
              <span>Problem solving</span>
              <b>{p.criteria[1]}/100</b>
            </div>
            <div className="product-source-badges">
              <span>Amazon</span>
              <span>Walmart</span>
              <span>Google</span>
            </div>
          </div>
        )}
        <div className="product-footer">
          <Link to={"/app/products/" + p.id}>
            View analysis <ArrowUpRight size={14} />
          </Link>
          <IconButton
            label="Add to comparison"
            onClick={() => toggleCompare(p.id)}
          >
            {comparison.includes(p.id) ? (
              <Check size={16} />
            ) : (
              <GitCompareArrows size={16} />
            )}
          </IconButton>
        </div>
      </div>
      {preview && (
        <Modal title="A closer look" onClose={() => setPreview(false)}>
          <div className="quick-look-content">
            <img src={p.image} alt={p.name} />
            <Badge tone="purple">{p.category}</Badge>
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <div className="inline">
              <ScoreRing value={score(p, weights)} small />
              <span>{p.confidence}% data confidence</span>
              <Badge>{p.competition} competition</Badge>
            </div>
            <div className="facts-grid">
              <div>
                <span>Est. selling price</span>
                <b>{money(p.price)}</b>
              </div>
              <div>
                <span>Supplier cost</span>
                <b>{money(p.cost)}</b>
              </div>
              <div>
                <span>Demand growth</span>
                <b>+{p.growth}%</b>
              </div>
              <div>
                <span>Gross margin</span>
                <b>{percentMargin(p)}%</b>
              </div>
            </div>
            <Link
              className="button primary full-width"
              to={"/app/products/" + p.id}
              onClick={() => setPreview(false)}
            >
              Explore full analysis
            </Link>
          </div>
        </Modal>
      )}
    </article>
  );
}
export function ProductTable({ products }: { products: Product[] }) {
  const { weights, toggleWatch, watchlist, toggleCompare } = useStore();
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Opportunity</th>
            <th>Demand growth</th>
            <th>Competition</th>
            <th>Est. price</th>
            <th>Margin</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <Link className="table-product" to={"/app/products/" + p.id}>
                  <img src={p.image} alt="" />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.category}</small>
                  </span>
                </Link>
              </td>
              <td>
                <Badge tone={score(p, weights) >= 85 ? "green" : "blue"}>
                  {score(p, weights)} / 100
                </Badge>
              </td>
              <td className="green-text">+{p.growth}%</td>
              <td>
                <span
                  className={"competition-label " + p.competition.toLowerCase()}
                >
                  {p.competition}
                </span>
              </td>
              <td>{money(p.price)}</td>
              <td>{percentMargin(p)}%</td>
              <td>
                <div className="inline">
                  <IconButton
                    label="Toggle watchlist"
                    onClick={() => toggleWatch(p.id)}
                  >
                    <Bookmark
                      size={16}
                      fill={watchlist.includes(p.id) ? "currentColor" : "none"}
                    />
                  </IconButton>
                  <IconButton
                    label="Compare product"
                    onClick={() => toggleCompare(p.id)}
                  >
                    <Plus size={16} />
                  </IconButton>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
