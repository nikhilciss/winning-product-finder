import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";
import { marketData, criteriaNames, productHistory } from "../data/products";
import type { Product } from "../data/products";
const tooltipStyle = {
  borderRadius: 10,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--text)",
  fontSize: 12,
  boxShadow: "0 6px 24px #0f172a10",
};
export function ActivityChart({
  period = "30 days",
  country = false,
  product,
  metric = "demand",
}: {
  period?: string;
  country?: boolean;
  product?: Product;
  metric?: "demand" | "searches" | "price" | "rank";
}) {
  const data = product
    ? productHistory(product, parseInt(period))
    : period === "7 days"
      ? marketData.slice(-7)
      : marketData;
  const primaryName = product
    ? metric === "searches"
      ? "Daily searches"
      : metric === "price"
        ? "Retail price ($)"
        : metric === "rank"
          ? "Marketplace sales rank"
          : country
            ? "USA demand index"
            : "Demand index"
    : country
      ? "USA demand"
      : "Products discovered";
  return (
    <div className="chart-height">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 12, right: 8, left: -24, bottom: 0 }}
        >
          <defs>
            <linearGradient id="bluefill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke="var(--border)"
          />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            minTickGap={55}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Area
            name={primaryName}
            type="monotone"
            dataKey={product && metric !== "demand" ? metric : "discoveries"}
            stroke="#4285f4"
            fill="url(#bluefill)"
            strokeWidth={2.5}
          />
          {(!product || (metric === "demand" && country)) && (
            <Area
              name={country ? "Canada demand index" : "High-potential products"}
              type="monotone"
              dataKey={country ? "canada" : "demand"}
              stroke="#a78bfa"
              fill="transparent"
              strokeWidth={2}
              strokeDasharray="4 4"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function CategoryDonut({ providers = false }: { providers?: boolean }) {
  const data = providers
    ? [
        { name: "DataForSEO", value: 38 },
        { name: "Keepa", value: 24 },
        { name: "OpenAI", value: 18 },
        { name: "SerpAPI", value: 12 },
        { name: "Other providers", value: 8 },
      ]
    : [
        { name: "Pet Care", value: 32 },
        { name: "Home & Kitchen", value: 25 },
        { name: "Fitness & Wellness", value: 19 },
        { name: "Office & Productivity", value: 14 },
        { name: "Other categories", value: 10 },
      ];
  const colors = ["#3b73ee", "#9d86ee", "#49c6a2", "#f4b769", "#dfe6f0"];
  return (
    <div className="donut-layout">
      <div className="donut-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="70%"
              outerRadius="95%"
              paddingAngle={4}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{providers ? "184K" : "148"}</strong>
          <span>{providers ? "demo requests" : "opportunities"}</span>
        </div>
      </div>
      <div className="chart-legend">
        {data.map((d, i) => (
          <div key={d.name}>
            <i style={{ background: colors[i] }} />
            <span>{d.name}</span>
            <b>{d.value}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}
export function BarAnalytics({
  country = false,
  mode = "categories",
  product,
}: {
  country?: boolean;
  mode?: "categories" | "sellers" | "requests";
  product?: Product;
}) {
  const base =
    product?.competition === "High"
      ? 180
      : product?.competition === "Medium"
        ? 70
        : 28;
  const data =
    mode !== "categories"
      ? ["Amazon US", "Amazon CA", "Walmart", "Google"].map((name, i) => ({
          name,
          USA:
            mode === "requests"
              ? 1240 + i * 273
              : Math.round(base * [1.2, 0.6, 0.8, 0.5][i]),
          Canada:
            mode === "requests"
              ? Math.round((1240 + i * 273) * 0.994)
              : Math.round(base * [0.6, 0.35, 0.5, 0.3][i]),
        }))
      : ["Pet Care", "Home", "Wellness", "Travel", "Office", "Beauty"].map(
          (name, i) => ({
            name,
            USA: 32 + ((i * 7) % 34),
            Canada: 24 + ((i * 11) % 29),
          }),
        );
  return (
    <div className="chart-height">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -24, top: 10 }}>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke="var(--border)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar
            dataKey="USA"
            name={
              mode === "requests"
                ? "Demo requests"
                : mode === "sellers"
                  ? "Marketplace sellers"
                  : country
                    ? "USA"
                    : "Demand growth"
            }
            fill="#4c80ee"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
          <Bar
            dataKey="Canada"
            name={
              mode === "requests"
                ? "Successful requests"
                : mode === "sellers"
                  ? "Competing brands"
                  : country
                    ? "Canada"
                    : "Competition"
            }
            fill="#c7b8f4"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
          <Legend
            iconType="circle"
            iconSize={7}
            wrapperStyle={{ fontSize: 12, paddingTop: 15 }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export function DemandScatter({ products }: { products: Product[] }) {
  return (
    <div className="chart-height">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 24, bottom: 12, left: -12 }}>
          <CartesianGrid strokeDasharray="3 4" stroke="var(--border)" />
          <XAxis
            type="number"
            dataKey="growth"
            name="Demand growth"
            unit="%"
            tick={{ fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="saturation"
            name="Saturation"
            tick={{ fontSize: 11 }}
          />
          <ZAxis range={[60, 180]} dataKey="score" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={tooltipStyle}
          />
          <Scatter
            name="Emerging opportunities"
            data={products.map((p) => ({
              name: p.name,
              growth: p.growth,
              saturation:
                p.competition === "Low"
                  ? 20 + (p.id % 15)
                  : p.competition === "Medium"
                    ? 50
                    : 85,
              score: p.criteria[0],
            }))}
            fill="#8b5cf6"
            fillOpacity={0.65}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
export function ScoreRadar({ product }: { product: Product }) {
  return (
    <div className="chart-height">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          outerRadius="65%"
          data={criteriaNames.map((name, i) => ({
            name: name.split(" ").slice(0, 2).join(" "),
            value: product.criteria[i],
          }))}
        >
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
          />
          <Radar
            dataKey="value"
            stroke="#7c3aed"
            fill="#8b5cf6"
            fillOpacity={0.19}
          />
          <Tooltip contentStyle={tooltipStyle} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
export function ProfitChart({
  price,
  cost,
  contribution,
}: {
  price: number;
  cost: number;
  contribution: number;
}) {
  return (
    <div className="chart-height">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={[
            { name: "Revenue", value: price },
            { name: "Variable costs", value: cost },
            { name: "Contribution", value: contribution },
          ]}
          margin={{ left: -15, top: 15 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 4"
            stroke="var(--border)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#94a3b8" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={55}>
            {["#4c80ee", "#a996e8", "#32b995"].map((c) => (
              <Cell key={c} fill={c} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
