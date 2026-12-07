import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Globe,
  Layers,
  MoreHorizontal,
  Pause,
  Play,
  Plug,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Trash2,
  TriangleAlert,
  Users,
  X,
  Zap,
  Workflow,
} from "lucide-react";
import { useStore, useLocal } from "../context/Store";
import {
  sourceNames,
  providerNames,
  criteriaNames,
  defaultWeights,
  seedProducts,
} from "../data/products";
import type { Product } from "../data/products";
import { money, score, downloadCSV } from "../services/calculations";
import {
  PageHeading,
  Panel,
  Stat,
  Badge,
  Select,
  SearchBox,
  Modal,
  IconButton,
  EmptyState,
  ScoreRing,
} from "../components/UI";
import {
  ActivityChart,
  BarAnalytics,
  CategoryDonut,
  ScoreRadar,
} from "../components/Charts";
export const initialLogs = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  time: `2026-12-07 ${String(14 - Math.floor(i / 6)).padStart(2, "0")}:${String(58 - (i % 6) * 7).padStart(2, "0")}:24`,
  level:
    i === 5 ? "Warning" : i === 9 ? "Error" : i % 3 === 0 ? "Success" : "Info",
  source: sourceNames[i % 8],
  message: [
    "Simulated product discovery completed",
    "Local marketplace data normalized",
    "Scheduled sync completed successfully",
    "Opportunity scores recalculated",
    "Analysis queue processed",
    "Request threshold approaching",
  ][i % 6],
  records: 124 + i * 21,
  duration: 320 + i * 27,
}));
export function AdminDashboard() {
  const { products, users, weights } = useStore();
  return (
    <>
      <PageHeading
        title="Everything connected. Everything in view."
        description="Your platform’s pulse, from product discovery to research activity."
        eyebrow="ADMINISTRATION"
      >
        <Link to="/admin/integrations" className="button primary">
          <Plug size={16} />
          Manage integrations
        </Link>
      </PageHeading>
      <div className="admin-status-banner">
        <div>
          <ShieldCheck size={22} />
          <div>
            <b>A healthy system. A sharper perspective.</b>
            <p>
              All simulated services are operational. No external connections
              are active.
            </p>
          </div>
        </div>
        <Badge tone="green">All systems operational</Badge>
      </div>
      <div className="stats-grid">
        <Stat
          title="Registered users"
          value="2,486"
          change="18.2%"
          icon={<Users size={18} />}
        />
        <Stat
          title="Indexed products"
          value={products.length.toLocaleString()}
          change="12.8%"
          icon={<Boxes size={18} />}
          color="purple"
        />
        <Stat
          title="AI analyses today"
          value="842"
          change="22.4%"
          icon={<Sparkles size={18} />}
          color="green"
        />
        <Stat
          title="Simulated requests"
          value="8,420"
          change="8.6%"
          icon={<Activity size={18} />}
          color="orange"
        />
      </div>
      <div className="two-col">
        <Panel
          title="Research activity"
          subtitle="Daily product discoveries and analyses"
        >
          <ActivityChart />
        </Panel>
        <Panel
          title="API activity by marketplace"
          subtitle="Simulated provider requests"
        >
          <BarAnalytics mode="requests" />
        </Panel>
      </div>
      <div className="two-col">
        <Panel
          title="Data sources, in sync"
          action={
            <Link to="/admin/integrations" className="text-link">
              Manage <ArrowUpRight size={14} />
            </Link>
          }
        >
          {sourceNames.map((s, i) => (
            <div className="health-row" key={s}>
              <span className={"platform-icon platform-" + i}>{s[0]}</span>
              <div>
                <b>{s}</b>
                <small>{providerNames[i]}</small>
              </div>
              <Badge tone="green">Healthy</Badge>
              <small>{260 + i * 34} ms</small>
            </div>
          ))}
        </Panel>
        <Panel
          title="A little behind the scenes"
          subtitle="Recent administrative activity"
        >
          {initialLogs.slice(0, 6).map((log, i) => (
            <div className="activity-row" key={log.id}>
              <span>
                <CheckCircle2 size={16} />
              </span>
              <div>
                <b>{log.message}</b>
                <p>
                  {log.source} · {log.records} records
                </p>
                <small>{i * 8 + 2} min ago · Simulated</small>
              </div>
            </div>
          ))}
          <div className="research-mini-stats">
            <div>
              <b>96</b>
              <span>Successful jobs</span>
            </div>
            <div>
              <b>2</b>
              <span>Need attention</span>
            </div>
            <div>
              <b>{products.filter((p) => !p.approved).length}</b>
              <span>Pending review</span>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
type Integration = {
  id: number;
  name: string;
  provider: string;
  enabled: boolean;
  lastSync: string;
  frequency: string;
  limit: number;
  timeout: number;
  retries: number;
  country: string;
};
const integrations = sourceNames.map((name, i) => ({
  id: i,
  name,
  provider: providerNames[i],
  enabled: true,
  lastSync: "5 minutes ago",
  frequency: "Every 6 hours",
  limit: 10000,
  timeout: 30,
  retries: 3,
  country: "USA & Canada",
}));
export function Integrations() {
  const { notify } = useStore();
  const [items, setItems] = useLocal<Integration[]>(
      "integrations",
      integrations,
    ),
    [logs, setLogs] = useLocal("logs", initialLogs);
  const [config, setConfig] = useState<Integration | null>(null),
    [busy, setBusy] = useState<number[]>([]),
    [logFilter, setLogFilter] = useState(""),
    [tab, setTab] = useState("Platforms");
  const run = (item: Integration, sync = false) => {
    setBusy((prev) => [...prev, item.id]);
    setTimeout(() => {
      const time = new Date().toLocaleTimeString();
      setBusy((prev) => prev.filter((i) => i !== item.id));
      if (sync)
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id ? { ...x, lastSync: "Just now · " + time } : x,
          ),
        );
      setLogs((prev) => [
        {
          id: Date.now(),
          time: "2026-12-07 " + time,
          level: "Success",
          source: item.name,
          message: sync
            ? "Simulated synchronization completed"
            : "Simulated connection test succeeded",
          records: sync ? 148 : 0,
          duration: 284 + item.id * 17,
        },
        ...prev,
      ]);
      notify(
        sync
          ? `${item.name}: 148 simulated records processed`
          : `${item.name}: simulated connection successful (${284 + item.id * 17} ms)`,
      );
    }, 1100);
  };
  return (
    <>
      <PageHeading
        title="Eight sources. One connected perspective."
        description="Explore how the proposed platform brings product intelligence together."
        eyebrow="THIRD-PARTY INTEGRATIONS"
      >
        <Badge tone="purple">
          <ShieldCheck size={13} />
          SIMULATION ENVIRONMENT
        </Badge>
      </PageHeading>
      <div className="integration-intro">
        <div className="integration-orb">
          <Plug size={35} />
        </div>
        <div>
          <h2>Connected by design.</h2>
          <p>
            A complete demonstration of your future integration layer. Every
            test, sync, and configuration runs locally.
          </p>
        </div>
        <div className="integration-health">
          <strong>
            98.5<span>%</span>
          </strong>
          <small>Simulated health</small>
        </div>
      </div>
      <div className="stats-grid">
        <Stat
          title="Research platforms"
          value="8"
          change="100%"
          icon={<Layers size={18} />}
        />
        <Stat
          title="API providers"
          value="6"
          change="100%"
          icon={<Plug size={18} />}
          color="purple"
        />
        <Stat
          title="Enabled integrations"
          value={String(items.filter((i) => i.enabled).length)}
          change="100%"
          icon={<CheckCircle2 size={18} />}
          color="green"
        />
        <Stat
          title="Demo requests today"
          value="8,420"
          change="8.4%"
          icon={<Activity size={18} />}
          color="orange"
        />
      </div>
      <div className="tabs">
        {["Platforms", "API providers", "Activity logs", "Architecture"].map(
          (t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      {tab === "Platforms" ? (
        <div className="integration-grid">
          {items.map((item, i) => (
            <Panel key={item.id}>
              <div className="integration-card-head">
                <img
                  className={"platform-icon large platform-" + i}
                  src={"/assets/integrations/" + i + ".svg"}
                  alt={item.name + " demonstration icon"}
                />
                <div>
                  <h3>{item.name}</h3>
                  <small>{item.provider}</small>
                </div>
                <input
                  aria-label={"Enable " + item.name}
                  className="switch"
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) => {
                    setItems(
                      items.map((x) =>
                        x.id === item.id
                          ? { ...x, enabled: e.target.checked }
                          : x,
                      ),
                    );
                    notify(
                      item.name +
                        (e.target.checked
                          ? " enabled locally"
                          : " disabled locally"),
                    );
                  }}
                />
              </div>
              <p className="integration-description">
                {
                  [
                    "Product discovery and historical performance",
                    "Competitor and retail market analysis",
                    "Early trend detection and momentum signals",
                    "Search demand and keyword analysis",
                    "Product listings and competition research",
                    "Supplier sourcing and unit economics",
                    "Supplementary consumer interest research",
                    "Product evaluation and research summaries",
                  ][i]
                }
              </p>
              <div className="inline">
                <Badge tone={item.enabled ? "green" : "gray"}>
                  <i className="badge-dot" />
                  {item.enabled ? "Simulated connection" : "Disabled"}
                </Badge>
                <span className="market-tag">🇺🇸 🇨🇦</span>
              </div>
              <div className="integration-sync">
                <span>
                  Last sync <b>{item.lastSync}</b>
                </span>
                <span>
                  Next sync <b>{item.enabled ? item.frequency : "Paused"}</b>
                </span>
              </div>
              <div className="usage-label">
                <span>Simulated daily usage</span>
                <b>
                  {(620 + i * 173).toLocaleString()} /{" "}
                  {item.limit.toLocaleString()}
                </b>
              </div>
              <div className="progress-track">
                <i
                  style={{
                    width:
                      Math.min(100, ((620 + i * 173) / item.limit) * 100) + "%",
                  }}
                />
              </div>
              <div className="integration-response">
                <span>
                  <Activity size={12} />
                  {284 + i * 17} ms avg.
                </span>
                <span>
                  <CheckCircle2 size={12} />
                  {(99.8 - i * 0.12).toFixed(1)}% success
                </span>
              </div>
              <div className="integration-buttons">
                <button
                  className="button secondary"
                  onClick={() => setConfig({ ...item })}
                >
                  <Settings size={14} />
                  Configure
                </button>
                <button
                  className="button secondary"
                  disabled={!item.enabled || busy.includes(i)}
                  onClick={() => run(item)}
                >
                  {busy.includes(i) ? (
                    <RefreshCw size={14} className="spin" />
                  ) : (
                    <Zap size={14} />
                  )}
                  Test
                </button>
                <button
                  className="button primary"
                  disabled={!item.enabled || busy.includes(i)}
                  onClick={() => run(item, true)}
                >
                  <RefreshCw
                    size={14}
                    className={busy.includes(i) ? "spin" : ""}
                  />
                  Sync
                </button>
              </div>
              <button
                className="integration-log-link"
                onClick={() => {
                  setLogFilter(item.name);
                  setTab("Activity logs");
                }}
              >
                View activity logs <ChevronRight size={12} />
              </button>
            </Panel>
          ))}
        </div>
      ) : tab === "API providers" ? (
        <>
          <div className="info-callout">
            DataForSEO powers multiple platform integrations: Amazon, Google
            Shopping, Google Trends, and Google Search.
          </div>
          <div className="supplier-grid">
            {[
              "Keepa",
              "DataForSEO",
              "SerpAPI",
              "CJdropshipping API",
              "YouTube Data API",
              "OpenAI API",
            ].map((n, i) => (
              <Panel
                title={n}
                subtitle="Proposed production provider · Simulated"
                key={n}
              >
                <span className={"platform-icon large platform-" + i}>
                  {n[0]}
                </span>
                <p>
                  {n === "DataForSEO"
                    ? "One provider. Four marketplace and search integrations."
                    : "A dedicated provider in the proposed integration layer."}
                </p>
                <Badge tone="green">Configured in demo</Badge>
              </Panel>
            ))}
          </div>
        </>
      ) : tab === "Activity logs" ? (
        <Panel
          title="Integration activity"
          subtitle="Locally simulated connection and synchronization events"
        >
          <div className="filter-top">
            <SearchBox
              value={logFilter}
              onChange={setLogFilter}
              placeholder="Search platform logs..."
            />
            <button
              className="button secondary"
              onClick={() =>
                downloadCSV("integration-logs", [
                  [
                    "Time",
                    "Platform",
                    "Action",
                    "Status",
                    "Records",
                    "Response ms",
                  ],
                  ...logs.map((l) => [
                    l.time,
                    l.source,
                    l.message,
                    l.level,
                    l.records,
                    l.duration,
                  ]),
                ])
              }
            >
              <Download size={15} />
              Export logs
            </button>
          </div>
          <LogsTable
            logs={logs.filter((l) =>
              l.source.toLowerCase().includes(logFilter.toLowerCase()),
            )}
          />
        </Panel>
      ) : (
        <Panel
          title="From signals to a sharper perspective"
          subtitle="Proposed data integration architecture. All services are simulated in this demo."
        >
          <img
            className="architecture"
            src="/assets/architecture/integrations.svg"
            alt="Platform integration layer, data normalization, discovery, AI scoring and dashboards; YouTube separate research branch"
          />
        </Panel>
      )}
      {config && (
        <Modal
          title={"Configure " + config.name}
          onClose={() => setConfig(null)}
        >
          <div className="info-callout">
            Demonstration configuration only. Real API credentials cannot be
            entered or stored.
          </div>
          <div className="form-grid">
            <label className="field">
              Provider
              <input value={config.provider} disabled />
            </label>
            <label className="field">
              Illustrative endpoint
              <input
                value={
                  "https://demo.example.com/" +
                  config.name.toLowerCase().replaceAll(" ", "-")
                }
                disabled
              />
            </label>
            <label className="field">
              Demo key
              <input value="demo_••••••••••••4f2a" disabled />
            </label>
            <label className="field">
              Target markets
              <select
                value={config.country}
                onChange={(e) =>
                  setConfig({ ...config, country: e.target.value })
                }
              >
                <option>USA & Canada</option>
                <option>USA</option>
                <option>Canada</option>
              </select>
            </label>
            <label className="field">
              Collection frequency
              <select
                value={config.frequency}
                onChange={(e) =>
                  setConfig({ ...config, frequency: e.target.value })
                }
              >
                <option>Every 6 hours</option>
                <option>Every hour</option>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
            </label>
            <label className="field">
              Daily request limit
              <input
                type="number"
                min="100"
                value={config.limit}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    limit: Math.max(100, +e.target.value),
                  })
                }
              />
            </label>
            <label className="field">
              Timeout (seconds)
              <input
                type="number"
                min="1"
                value={config.timeout}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    timeout: Math.max(1, +e.target.value),
                  })
                }
              />
            </label>
            <label className="field">
              Retry attempts
              <input
                type="number"
                min="0"
                max="10"
                value={config.retries}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    retries: Math.min(10, Math.max(0, +e.target.value)),
                  })
                }
              />
            </label>
          </div>
          <div className="modal-bottom">
            <button
              className="button secondary"
              onClick={() => setConfig(null)}
            >
              Cancel
            </button>
            <button
              className="button primary"
              onClick={() => {
                setItems(items.map((x) => (x.id === config.id ? config : x)));
                setConfig(null);
                notify("Integration configuration saved locally");
              }}
            >
              <Check size={15} />
              Save configuration
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function UserManagement() {
  const { users, setUsers, notify } = useStore();
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("All statuses"),
    [edit, setEdit] = useState<(typeof users)[number] | null>(null),
    [deleting, setDeleting] = useState<number | null>(null);
  const visible = users.filter(
    (u) =>
      (u.name + " " + u.email).toLowerCase().includes(query.toLowerCase()) &&
      (status === "All statuses" || u.status === status),
  );
  return (
    <>
      <PageHeading
        title="The people behind the discoveries."
        description="Manage access, roles, and activity for your fictional research team."
        eyebrow="USER MANAGEMENT"
      >
        <button
          className="button primary"
          onClick={() =>
            setEdit({
              id: Date.now(),
              name: "",
              email: "",
              role: "Researcher",
              status: "Active",
              researches: 0,
            })
          }
        >
          <Plus size={16} />
          Add user
        </button>
      </PageHeading>
      <Panel>
        <div className="filter-top">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search users..."
          />
          <Select
            value={status}
            onChange={setStatus}
            options={["All statuses", "Active", "Inactive", "Blocked"]}
            label="User status"
          />
          <Badge tone="blue">{visible.length} users</Badge>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Research activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="table-person">
                      <img
                        className="avatar"
                        src={"/assets/avatars/" + ((u.id - 1) % 20) + ".svg"}
                        alt=""
                      />
                      <span>
                        <b>{u.name}</b>
                        <small>{u.email}</small>
                      </span>
                    </div>
                  </td>
                  <td>{u.role}</td>
                  <td>
                    <Badge
                      tone={
                        u.status === "Active"
                          ? "green"
                          : u.status === "Blocked"
                            ? "orange"
                            : "gray"
                      }
                    >
                      {u.status}
                    </Badge>
                  </td>
                  <td>{u.researches} analyses</td>
                  <td>
                    <div className="inline">
                      <button
                        className="table-action"
                        onClick={() => setEdit({ ...u })}
                      >
                        Edit
                      </button>
                      <button
                        className="table-action"
                        onClick={() => {
                          setUsers(
                            users.map((x) =>
                              x.id === u.id
                                ? {
                                    ...x,
                                    status:
                                      u.status === "Blocked"
                                        ? "Active"
                                        : "Blocked",
                                  }
                                : x,
                            ),
                          );
                          notify(
                            u.status === "Blocked"
                              ? "User unblocked"
                              : "User blocked locally",
                          );
                        }}
                      >
                        {u.status === "Blocked" ? "Unblock" : "Block"}
                      </button>
                      <IconButton
                        label="Delete user"
                        onClick={() => setDeleting(u.id)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!visible.length && <EmptyState />}
      </Panel>
      {edit && (
        <Modal
          title={
            users.some((u) => u.id === edit.id)
              ? "Edit user"
              : "Add a fictional user"
          }
          onClose={() => setEdit(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setUsers(
                users.some((u) => u.id === edit.id)
                  ? users.map((u) => (u.id === edit.id ? edit : u))
                  : [edit, ...users],
              );
              setEdit(null);
              notify("User profile saved locally");
            }}
          >
            <div className="form-grid">
              <label className="field">
                Full name
                <input
                  required
                  value={edit.name}
                  onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                />
              </label>
              <label className="field">
                Email
                <input
                  required
                  type="email"
                  value={edit.email}
                  onChange={(e) => setEdit({ ...edit, email: e.target.value })}
                />
              </label>
              <label className="field">
                Role
                <select
                  value={edit.role}
                  onChange={(e) => setEdit({ ...edit, role: e.target.value })}
                >
                  <option>Researcher</option>
                  <option>Admin</option>
                  <option>Viewer</option>
                </select>
              </label>
              <label className="field">
                Status
                <select
                  value={edit.status}
                  onChange={(e) => setEdit({ ...edit, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Blocked</option>
                </select>
              </label>
            </div>
            <div className="modal-bottom">
              <button
                type="button"
                className="button secondary"
                onClick={() => setEdit(null)}
              >
                Cancel
              </button>
              <button className="button primary" type="submit">
                Save user
              </button>
            </div>
          </form>
        </Modal>
      )}
      {deleting !== null && (
        <Modal title="Remove this demo user?" onClose={() => setDeleting(null)}>
          <p>
            The fictional user will be removed from this browser’s local
            dataset.
          </p>
          <div className="modal-bottom">
            <button
              className="button secondary"
              onClick={() => setDeleting(null)}
            >
              Cancel
            </button>
            <button
              className="button danger"
              onClick={() => {
                setUsers(users.filter((u) => u.id !== deleting));
                setDeleting(null);
                notify("User removed");
              }}
            >
              Delete user
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function ProductManagement() {
  const { products, setProducts, categories, weights, notify } = useStore();
  const [query, setQuery] = useState(""),
    [edit, setEdit] = useState<Product | null>(null),
    [selected, setSelected] = useState<number[]>([]),
    [deleting, setDeleting] = useState<number[]>([]);
  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()),
  );
  const remove = () => {
    setProducts(products.filter((p) => !deleting.includes(p.id)));
    setDeleting([]);
    setSelected([]);
    notify("Products removed from the shared demo catalog");
  };
  return (
    <>
      <PageHeading
        title="A thoughtfully curated catalog."
        description="Manage your product data. Changes appear throughout the User Portal."
        eyebrow="PRODUCT MANAGEMENT"
      >
        <button
          className="button primary"
          onClick={() =>
            setEdit({
              ...seedProducts[0],
              id: Date.now(),
              name: "",
              sku: "WPF-NEW",
              slug: "new-product",
              description: "",
              notes: "",
            })
          }
        >
          <Plus size={16} />
          Add product
        </button>
      </PageHeading>
      <Panel>
        <div className="filter-top">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search indexed products..."
          />
          {selected.length > 0 && (
            <>
              <button
                className="button secondary"
                onClick={() => {
                  setProducts(
                    products.map((p) =>
                      selected.includes(p.id) ? { ...p, approved: true } : p,
                    ),
                  );
                  notify("Selected products approved");
                  setSelected([]);
                }}
              >
                Approve {selected.length}
              </button>
              <button
                className="button danger"
                onClick={() => setDeleting(selected)}
              >
                Delete {selected.length}
              </button>
            </>
          )}
          <Badge tone="blue">{products.length} indexed products</Badge>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    aria-label="Select all products"
                    type="checkbox"
                    checked={
                      selected.length === visible.length && visible.length > 0
                    }
                    onChange={(e) =>
                      setSelected(
                        e.target.checked ? visible.map((p) => p.id) : [],
                      )
                    }
                  />
                </th>
                <th>Product</th>
                <th>Score</th>
                <th>Retail</th>
                <th>Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td>
                    <input
                      aria-label={"Select " + p.name}
                      type="checkbox"
                      checked={selected.includes(p.id)}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...selected, p.id]
                            : selected.filter((x) => x !== p.id),
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="table-product">
                      <img src={p.image} alt="" />
                      <span>
                        <b>{p.name}</b>
                        <small>
                          {p.category} · {p.sku}
                        </small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <Badge>{score(p, weights)}</Badge>
                  </td>
                  <td>{money(p.price)}</td>
                  <td>{money(p.cost)}</td>
                  <td>
                    <button
                      onClick={() => {
                        setProducts(
                          products.map((x) =>
                            x.id === p.id ? { ...x, approved: !x.approved } : x,
                          ),
                        );
                        notify(
                          p.approved
                            ? "Product hidden from user catalog"
                            : "Product approved",
                        );
                      }}
                    >
                      <Badge tone={p.approved ? "green" : "orange"}>
                        {p.approved ? "Approved" : "Pending review"}
                      </Badge>
                    </button>
                  </td>
                  <td>
                    <div className="inline">
                      <button
                        className="table-action"
                        onClick={() => setEdit({ ...p })}
                      >
                        Edit
                      </button>
                      <IconButton
                        label="Reanalyse product"
                        onClick={() => {
                          notify("Running local AI reanalysis...");
                          setTimeout(
                            () =>
                              notify(
                                `${p.name}: ${score(p, weights)}/100 · analysis refreshed`,
                              ),
                            900,
                          );
                        }}
                      >
                        <Sparkles size={15} />
                      </IconButton>
                      <IconButton
                        label="Delete product"
                        onClick={() => setDeleting([p.id])}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {edit && (
        <Modal
          title={
            products.some((p) => p.id === edit.id)
              ? "Edit product"
              : "Add a demo product"
          }
          onClose={() => setEdit(null)}
          wide
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setProducts(
                products.some((p) => p.id === edit.id)
                  ? products.map((p) => (p.id === edit.id ? edit : p))
                  : [edit, ...products],
              );
              setEdit(null);
              notify("Product saved to the shared catalog");
            }}
          >
            <div className="form-grid">
              <label className="field">
                Product name
                <input
                  required
                  value={edit.name}
                  onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                />
              </label>
              <label className="field">
                Category
                <select
                  value={edit.category}
                  onChange={(e) =>
                    setEdit({ ...edit, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Retail price ($)
                <input
                  required
                  type="number"
                  min="0.01"
                  step=".01"
                  value={edit.price}
                  onChange={(e) => setEdit({ ...edit, price: +e.target.value })}
                />
              </label>
              <label className="field">
                Supplier cost ($)
                <input
                  required
                  type="number"
                  min="0"
                  step=".01"
                  value={edit.cost}
                  onChange={(e) => setEdit({ ...edit, cost: +e.target.value })}
                />
              </label>
              <label className="field">
                Shipping cost ($)
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={edit.shipping}
                  onChange={(e) =>
                    setEdit({ ...edit, shipping: +e.target.value })
                  }
                />
              </label>
              <label className="field">
                Data confidence (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={edit.confidence}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      confidence: Math.min(100, Math.max(0, +e.target.value)),
                    })
                  }
                />
              </label>
              <label className="field">
                Competition
                <select
                  value={edit.competition}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      competition: e.target.value,
                      criteria: edit.criteria.map((v, i) =>
                        i === 3
                          ? e.target.value === "Low"
                            ? 90
                            : e.target.value === "Medium"
                              ? 55
                              : 20
                          : v,
                      ),
                    })
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>
              <label className="field">
                Target market
                <select
                  value={edit.country}
                  onChange={(e) =>
                    setEdit({ ...edit, country: e.target.value })
                  }
                >
                  <option>Both</option>
                  <option>USA</option>
                  <option>Canada</option>
                </select>
              </label>
            </div>
            <div className="form-grid">
              <label className="field">
                Demand growth (%)
                <input
                  type="number"
                  min="0"
                  value={edit.growth}
                  onChange={(e) =>
                    setEdit({ ...edit, growth: Math.max(0, +e.target.value) })
                  }
                />
              </label>
              <label className="field">
                Lifecycle stage
                <select
                  value={edit.stage}
                  onChange={(e) => setEdit({ ...edit, stage: e.target.value })}
                >
                  <option>Emerging</option>
                  <option>Growing</option>
                  <option>Trending</option>
                  <option>Saturated</option>
                </select>
              </label>
            </div>
            <h3 className="form-section-title">Individual research scores</h3>
            <div className="form-grid">
              {criteriaNames.map((name, i) => (
                <label className="field" key={name}>
                  {name}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={edit.criteria[i]}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        criteria: edit.criteria.map((v, j) =>
                          j === i
                            ? Math.min(100, Math.max(0, +e.target.value))
                            : v,
                        ),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <label className="field">
              Local catalog image
              <select
                value={edit.image}
                onChange={(e) => setEdit({ ...edit, image: e.target.value })}
              >
                {seedProducts.map((p) => (
                  <option key={p.id} value={p.image}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Product description
              <textarea
                value={edit.description}
                onChange={(e) =>
                  setEdit({ ...edit, description: e.target.value })
                }
              />
            </label>
            <div className="modal-bottom">
              <button
                type="button"
                className="button secondary"
                onClick={() => setEdit(null)}
              >
                Cancel
              </button>
              <button className="button primary" type="submit">
                Save product
              </button>
            </div>
          </form>
        </Modal>
      )}
      {deleting.length > 0 && (
        <Modal
          title="Remove products from the catalog?"
          onClose={() => setDeleting([])}
        >
          <p>
            {deleting.length} product(s) will be removed from the shared local
            dataset.
          </p>
          <div className="modal-bottom">
            <button
              className="button secondary"
              onClick={() => setDeleting([])}
            >
              Cancel
            </button>
            <button className="button danger" onClick={remove}>
              Delete products
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Categories() {
  const {
    categories,
    setCategories,
    products,
    setProducts,
    notify,
    inactiveCategories: active,
    setInactiveCategories: setActive,
  } = useStore();
  const [edit, setEdit] = useState<{ old: string; name: string } | null>(null);
  return (
    <>
      <PageHeading
        title="A place for every promising idea."
        description="Organize your catalog into thoughtful research categories."
        eyebrow="CATEGORY MANAGEMENT"
      >
        <button
          className="button primary"
          onClick={() => setEdit({ old: "", name: "" })}
        >
          <Plus size={16} />
          Add category
        </button>
      </PageHeading>
      <div className="supplier-grid">
        {categories.map((c, i) => (
          <Panel key={c}>
            <div className="supplier-heading">
              <span className={"category-symbol color-" + (i % 4)}>
                {["🐾", "⌂", "◈", "✦", "◉", "✈", "♧", "▣"][i % 8]}
              </span>
              <input
                className="switch"
                aria-label={"Enable " + c}
                type="checkbox"
                checked={!active.includes(c)}
                onChange={(e) => {
                  setActive(
                    e.target.checked
                      ? active.filter((x) => x !== c)
                      : [...active, c],
                  );
                  notify(
                    e.target.checked
                      ? "Category activated"
                      : "Category deactivated",
                  );
                }}
              />
            </div>
            <h3>{c}</h3>
            <p>
              {products.filter((p) => p.category === c).length} products ·{" "}
              {active.includes(c) ? "Inactive" : "Active"} category
            </p>
            <div className="inline">
              <button
                className="button secondary"
                onClick={() => setEdit({ old: c, name: c })}
              >
                Edit category
              </button>
              <IconButton
                label="Delete unused category"
                onClick={() => {
                  if (products.some((p) => p.category === c)) {
                    notify("Move products to another category before deleting");
                    return;
                  }
                  setCategories(categories.filter((x) => x !== c));
                  notify("Unused category removed");
                }}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          </Panel>
        ))}
      </div>
      {edit && (
        <Modal
          title={edit.old ? "Edit category" : "Add category"}
          onClose={() => setEdit(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                categories.some(
                  (c) =>
                    c.toLowerCase() === edit.name.toLowerCase() &&
                    c !== edit.old,
                )
              ) {
                notify("That category already exists");
                return;
              }
              setCategories(
                edit.old
                  ? categories.map((c) => (c === edit.old ? edit.name : c))
                  : [...categories, edit.name],
              );
              if (edit.old)
                setProducts(
                  products.map((p) =>
                    p.category === edit.old ? { ...p, category: edit.name } : p,
                  ),
                );
              setEdit(null);
              notify("Category saved");
            }}
          >
            <label className="field">
              Category name
              <input
                required
                value={edit.name}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              />
            </label>
            <div className="modal-bottom">
              <button className="button primary">Save category</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
export function Scoring() {
  const { weights, setWeights, products, notify } = useStore();
  const [draft, setDraft] = useState(weights),
    [id, setId] = useState("1");
  const [rules, setRules] = useLocal("score-rules", {
    minScore: 70,
    penalty: 15,
    growth: 40,
    profitability: 40,
    confidence: 75,
  });
  const total = draft.reduce((a, b) => a + b, 0);
  const p = products.find((p) => p.id === +id) || products[0];
  if (!p)
    return (
      <EmptyState title="Add a product to preview its score.">
        <Link className="button primary" to="/admin/products">
          Manage products
        </Link>
      </EmptyState>
    );
  return (
    <>
      <PageHeading
        title="Good signals. Thoughtful scoring."
        description="Balance the eight criteria that turn market data into product opportunities."
        eyebrow="PRODUCT SCORING RULES"
      >
        <button
          className="button secondary"
          onClick={() => {
            setDraft(defaultWeights);
            notify("Default weights restored. Save to apply.");
          }}
        >
          <RefreshCw size={15} />
          Reset defaults
        </button>
        <button
          className="button primary"
          disabled={total !== 100}
          onClick={() => {
            setWeights(draft);
            notify("All product scores recalculated with the new weights");
          }}
        >
          <Check size={15} />
          Save & recalculate
        </button>
      </PageHeading>
      <div className="two-col">
        <Panel
          title="Weight the things that matter"
          subtitle="Weights must total exactly 100%."
        >
          <div className="scoring-sliders">
            {criteriaNames.map((n, i) => (
              <label key={n}>
                <div>
                  <b>{n}</b>
                  <input
                    aria-label={n + " weight"}
                    type="number"
                    min="0"
                    max="100"
                    value={draft[i]}
                    onChange={(e) =>
                      setDraft(
                        draft.map((v, j) =>
                          j === i
                            ? Math.max(0, Math.min(100, +e.target.value))
                            : v,
                        ),
                      )
                    }
                  />
                  <span>%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={draft[i]}
                  onChange={(e) =>
                    setDraft(
                      draft.map((v, j) => (j === i ? +e.target.value : v)),
                    )
                  }
                />
              </label>
            ))}
          </div>
          <div className={"weights-total " + (total !== 100 ? "invalid" : "")}>
            <span>Total weight</span>
            <b>
              {total}%{" "}
              {total === 100 ? (
                <CheckCircle2 size={17} />
              ) : (
                <TriangleAlert size={17} />
              )}
            </b>
          </div>
          {total !== 100 && (
            <p className="error-text">
              Adjust the weights to total 100% before saving.
            </p>
          )}
        </Panel>
        <div>
          <Panel title="Preview your perspective">
            <label className="field">
              Product to preview
              <select value={id} onChange={(e) => setId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="score-preview">
              <ScoreRing value={score(p, draft)} />
              <div>
                <h3>{p.name}</h3>
                <p>{p.confidence}% data confidence · separate indicator</p>
              </div>
            </div>
            <ScoreRadar product={p} />
          </Panel>
          <Panel title="Research thresholds">
            <div className="form-grid">
              {[
                ["minScore", "Minimum opportunity"],
                ["penalty", "Saturation penalty"],
                ["growth", "Growth threshold (%)"],
                ["profitability", "Minimum margin (%)"],
                ["confidence", "Minimum confidence"],
              ].map(([key, label]) => (
                <label className="field" key={key}>
                  {label}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rules[key as keyof typeof rules]}
                    onChange={(e) =>
                      setRules({
                        ...rules,
                        [key]: Math.min(100, Math.max(0, +e.target.value)),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <p className="field-help">
              Thresholds are saved research preferences. Weighted scores use the
              eight criteria above; saturation is represented in the
              low-saturation criterion.
            </p>
          </Panel>
        </div>
      </div>
      <Panel title="How a signal becomes a score">
        <img
          className="architecture"
          src="/assets/architecture/evaluation.svg"
          alt="Eight evaluation criteria feeding into opportunity score, with separate data confidence"
        />
      </Panel>
    </>
  );
}
export function Jobs() {
  const { notify } = useStore();
  const [jobs, setJobs] = useLocal(
    "jobs",
    [
      "Amazon Product Discovery",
      "Walmart Product Collection",
      "Google Trends Analysis",
      "Search Demand Refresh",
      "Google Shopping Competitor Scan",
      "Supplier Pricing Refresh",
      "AI Product Analysis",
      "Product Score Recalculation",
      "Watchlist Monitoring",
    ].map((name, i) => ({
      id: i,
      name,
      enabled: true,
      status: i === 4 ? "Warning" : "Completed",
      last: "Today, 09:00",
      next: "Today, 15:00",
      records: 148 + i * 37,
      frequency: i % 2 ? "Every 6 hours" : "Daily",
    })),
  );
  const [running, setRunning] = useState<number[]>([]),
    [history, setHistory] = useState<number | null>(null);
  const [logs, setLogs] = useLocal("logs", initialLogs);
  const run = (id: number) => {
    setRunning([...running, id]);
    setTimeout(() => {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id
            ? {
                ...j,
                status: "Completed",
                last: "Just now",
                records: j.records + 148,
              }
            : j,
        ),
      );
      setRunning((prev) => prev.filter((x) => x !== id));
      setLogs((prev) => [
        {
          id: Date.now(),
          time: new Date().toLocaleString(),
          level: "Success",
          source: "Jobs",
          message: jobs.find((j) => j.id === id)?.name + " completed locally",
          records: 148,
          duration: 1140,
        },
        ...prev,
      ]);
      notify("Job completed · 148 simulated records processed");
    }, 1200);
  };
  return (
    <>
      <PageHeading
        title="A little automation. A lot of momentum."
        description="Manage the simulated jobs that keep your product intelligence moving."
        eyebrow="DATA COLLECTION JOBS"
      >
        <Badge tone="green">
          {jobs.filter((j) => j.enabled).length} jobs enabled
        </Badge>
      </PageHeading>
      <Panel>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Collection job</th>
                <th>Frequency</th>
                <th>Last execution</th>
                <th>Records</th>
                <th>Status</th>
                <th>Enabled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>
                    <div className="inline">
                      <span className="job-icon">
                        <Workflow size={17} />
                      </span>
                      <b>{j.name}</b>
                    </div>
                  </td>
                  <td>
                    <select
                      aria-label={j.name + " frequency"}
                      value={j.frequency}
                      onChange={(e) =>
                        setJobs(
                          jobs.map((x) =>
                            x.id === j.id
                              ? { ...x, frequency: e.target.value }
                              : x,
                          ),
                        )
                      }
                    >
                      <option>Daily</option>
                      <option>Every 6 hours</option>
                      <option>Hourly</option>
                    </select>
                  </td>
                  <td>
                    {j.last}
                    <small className="table-small">Next: {j.next}</small>
                  </td>
                  <td>{j.records}</td>
                  <td>
                    <Badge tone={j.status === "Warning" ? "orange" : "green"}>
                      {running.includes(j.id) ? "Processing" : j.status}
                    </Badge>
                  </td>
                  <td>
                    <input
                      className="switch"
                      type="checkbox"
                      aria-label={"Enable " + j.name}
                      checked={j.enabled}
                      onChange={(e) =>
                        setJobs(
                          jobs.map((x) =>
                            x.id === j.id
                              ? { ...x, enabled: e.target.checked }
                              : x,
                          ),
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="inline">
                      <button
                        className="button secondary small-button"
                        disabled={!j.enabled || running.includes(j.id)}
                        onClick={() => run(j.id)}
                      >
                        {running.includes(j.id) ? (
                          <RefreshCw size={13} className="spin" />
                        ) : (
                          <Play size={13} />
                        )}
                        Run now
                      </button>
                      <IconButton
                        label="View job history"
                        onClick={() => setHistory(j.id)}
                      >
                        <Clock size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {history !== null && (
        <Modal
          title={jobs.find((j) => j.id === history)?.name + " history"}
          onClose={() => setHistory(null)}
        >
          <div className="activity-row">
            <CheckCircle2 size={19} />
            <div>
              <b>Latest simulated execution completed</b>
              <p>
                {jobs.find((j) => j.id === history)?.records} records processed
                in 1.14 seconds
              </p>
              <small>{jobs.find((j) => j.id === history)?.last}</small>
            </div>
          </div>
          <div className="info-callout">
            This job runs locally on demand. No background tasks or real
            scheduled services are active.
          </div>
        </Modal>
      )}
    </>
  );
}
export function AIConfiguration() {
  const { products, notify } = useStore();
  const [config, setConfig] = useLocal("ai-config", {
    provider: "OpenAI (simulated)",
    model: "Demo research model",
    depth: "Detailed",
    length: 2400,
    confidence: 75,
    product:
      "Evaluate demand, customer pain points, early growth, saturation, profitability, and brand potential. Clearly state uncertainty.",
    problem:
      "Identify the everyday problem and the frequency with which customers experience it.",
    brand:
      "Suggest a focused brand position, target audience, and useful product bundles.",
    competition:
      "Compare fictional marketplace pricing and market-entry barriers.",
    report:
      "Summarize research findings with actual locally stored product values.",
  });
  const [test, setTest] = useState(false),
    [id, setId] = useState("1");
  const p = products.find((p) => p.id === +id) || products[0];
  if (!p)
    return (
      <EmptyState title="Your research engine is ready for a product.">
        <Link className="button primary" to="/admin/products">
          Add a product
        </Link>
      </EmptyState>
    );
  return (
    <>
      <PageHeading
        title="A thoughtful engine behind every insight."
        description="Configure the proposed research assistant. All responses remain local and predefined."
        eyebrow="AI CONFIGURATION"
      >
        <button
          className="button primary"
          onClick={() => notify("AI configuration saved locally")}
        >
          <Save size={15} />
          Save configuration
        </button>
      </PageHeading>
      <div className="two-col">
        <Panel title="Research engine settings">
          <div className="form-grid">
            <label className="field">
              Provider
              <input value={config.provider} disabled />
            </label>
            <label className="field">
              Model
              <select
                value={config.model}
                onChange={(e) =>
                  setConfig({ ...config, model: e.target.value })
                }
              >
                <option>Demo research model</option>
                <option>Demo fast analysis</option>
                <option>Demo deep analysis</option>
              </select>
            </label>
            <label className="field">
              Analysis depth
              <select
                value={config.depth}
                onChange={(e) =>
                  setConfig({ ...config, depth: e.target.value })
                }
              >
                <option>Detailed</option>
                <option>Standard</option>
                <option>Concise</option>
              </select>
            </label>
            <label className="field">
              Maximum response length
              <input
                type="number"
                min="100"
                value={config.length}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    length: Math.max(100, +e.target.value),
                  })
                }
              />
            </label>
            <label className="field">
              Confidence threshold (%)
              <input
                type="number"
                min="0"
                max="100"
                value={config.confidence}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    confidence: Math.min(100, Math.max(0, +e.target.value)),
                  })
                }
              />
            </label>
          </div>
          <div className="facts-grid">
            <div>
              <span>Simulated token usage</span>
              <b>1.24M tokens</b>
            </div>
            <div>
              <span>Demo monthly consumption</span>
              <b>$48.60</b>
            </div>
          </div>
          <label className="field">
            Test with a product
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <button className="button secondary" onClick={() => setTest(true)}>
            <Sparkles size={16} />
            Test AI analysis
          </button>
        </Panel>
        <Panel title="A clear brief creates a clearer perspective">
          {[
            ["product", "Product evaluation prompt"],
            ["problem", "Problem-solving prompt"],
            ["brand", "Brand potential prompt"],
            ["competition", "Competition analysis prompt"],
            ["report", "Research report prompt"],
          ].map(([key, label]) => (
            <label className="field" key={key}>
              {label}
              <textarea
                value={config[key as "product"]}
                onChange={(e) =>
                  setConfig({ ...config, [key]: e.target.value })
                }
              />
            </label>
          ))}
        </Panel>
      </div>
      {test && (
        <Modal
          title="Simulated research response"
          onClose={() => setTest(false)}
        >
          <Badge tone="purple">LOCAL DEMO RESPONSE</Badge>
          <h2>{p.name}</h2>
          <p>{p.description}</p>
          <div className="facts-grid">
            <div>
              <span>Demand growth</span>
              <b>+{p.growth}%</b>
            </div>
            <div>
              <span>Competition</span>
              <b>{p.competition}</b>
            </div>
            <div>
              <span>Gross margin</span>
              <b>{Math.round(((p.price - p.cost) / p.price) * 100)}%</b>
            </div>
            <div>
              <span>Confidence</span>
              <b>{p.confidence}%</b>
            </div>
          </div>
          <p>
            <b>Recommendation:</b> Validate sample quality and customer
            acquisition economics with a small test. Establish one specific
            audience before expanding.
          </p>
          <div className="info-callout">
            No AI service was called. This response uses the locally stored
            product dataset.
          </div>
        </Modal>
      )}
    </>
  );
}
export function Usage() {
  return (
    <>
      <PageHeading
        title="Every request, in perspective."
        description="An illustrative view of proposed API consumption and provider performance."
        eyebrow="API USAGE MONITORING"
      >
        <Badge tone="orange">All usage and costs simulated</Badge>
      </PageHeading>
      <div className="stats-grid">
        <Stat
          title="Requests today"
          value="8,420"
          change="8.4%"
          icon={<Activity size={18} />}
        />
        <Stat
          title="Monthly requests"
          value="184.2K"
          change="14.6%"
          icon={<Layers size={18} />}
          color="purple"
        />
        <Stat
          title="Success rate"
          value="99.4%"
          change="1.2%"
          icon={<ShieldCheck size={18} />}
          color="green"
        />
        <Stat
          title="Demo consumption cost"
          value="$248.60"
          change="6.2%"
          icon={<Zap size={18} />}
          color="orange"
        />
      </div>
      <div className="two-col">
        <Panel title="Daily simulated request volume">
          <ActivityChart />
        </Panel>
        <Panel title="Provider usage distribution">
          <CategoryDonut providers />
        </Panel>
        <Panel title="Requests by marketplace">
          <BarAnalytics mode="requests" />
        </Panel>
        <Panel title="Provider performance">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Requests</th>
                  <th>Latency</th>
                  <th>Rate limit</th>
                </tr>
              </thead>
              <tbody>
                {[
                  "Keepa",
                  "DataForSEO",
                  "SerpAPI",
                  "CJ API",
                  "YouTube API",
                  "OpenAI",
                ].map((p, i) => (
                  <tr key={p}>
                    <td>
                      <b>{p}</b>
                    </td>
                    <td>{(1200 + i * 273).toLocaleString()}</td>
                    <td>{234 + i * 37} ms</td>
                    <td>
                      <Badge tone="green">{23 + i * 7}% used</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
export function LogsTable({ logs }: { logs: typeof initialLogs }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Level</th>
            <th>Integration</th>
            <th>Message</th>
            <th>Records</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="mono">{l.time}</td>
              <td>
                <Badge
                  tone={
                    l.level === "Error"
                      ? "red"
                      : l.level === "Warning"
                        ? "orange"
                        : l.level === "Success"
                          ? "green"
                          : "blue"
                  }
                >
                  {l.level}
                </Badge>
              </td>
              <td>{l.source}</td>
              <td>{l.message}</td>
              <td>{l.records}</td>
              <td>{l.duration} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function SystemLogs() {
  const [logs] = useLocal("logs", initialLogs),
    [query, setQuery] = useState(""),
    [level, setLevel] = useState("All levels"),
    [date, setDate] = useState("Today");
  const filtered = logs.filter(
    (l) =>
      (l.message + " " + l.source)
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (level === "All levels" || l.level === level),
  );
  return (
    <>
      <PageHeading
        title="The details behind a healthy platform."
        description="Explore locally simulated system events, warnings, and processing activity."
        eyebrow="SYSTEM LOGS"
      >
        <button
          className="button secondary"
          onClick={() =>
            downloadCSV("system-logs", [
              ["Time", "Level", "Source", "Message", "Records", "Duration"],
              ...filtered.map((l) => [
                l.time,
                l.level,
                l.source,
                l.message,
                l.records,
                l.duration,
              ]),
            ])
          }
        >
          <Download size={15} />
          Export CSV
        </button>
      </PageHeading>
      <Panel>
        <div className="filter-top">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search logs..."
          />
          <Select
            value={level}
            onChange={setLevel}
            options={["All levels", "Info", "Success", "Warning", "Error"]}
            label="Log level"
          />
          <Select
            value={date}
            onChange={setDate}
            options={["Today", "Last 7 days", "Last 30 days"]}
            label="Date range"
          />
          <Badge tone="gray">{filtered.length} events</Badge>
        </div>
        <LogsTable logs={filtered} />
        {!filtered.length && <EmptyState />}
      </Panel>
    </>
  );
}
export function MarketConfiguration() {
  const { settings, setSettings, categories, notify } = useStore();
  const [config, setConfig] = useLocal("market-config", {
    usa: true,
    canada: true,
    shipping: 4.5,
    advertising: 10,
    refresh: "Every 6 hours",
    adjustment: 0,
  });
  return (
    <>
      <PageHeading
        title="Two markets. Your own perspective."
        description="Configure local assumptions for the United States and Canada."
        eyebrow="MARKET CONFIGURATION"
      >
        <button
          className="button primary"
          onClick={() => notify("Market configuration saved locally")}
        >
          <Save size={15} />
          Save configuration
        </button>
      </PageHeading>
      <div className="two-col">
        <Panel title="🇺🇸 United States">
          <label className="toggle-row">
            <span>
              <b>USA market enabled</b>
              <small>USD · United States</small>
            </span>
            <input
              className="switch"
              type="checkbox"
              checked={config.usa}
              onChange={(e) => setConfig({ ...config, usa: e.target.checked })}
            />
          </label>
          <p>
            Scale research across a broad audience. Focus on specific customer
            segments to find room to differentiate.
          </p>
        </Panel>
        <Panel title="🇨🇦 Canada">
          <label className="toggle-row">
            <span>
              <b>Canada market enabled</b>
              <small>CAD · Canada</small>
            </span>
            <input
              className="switch"
              type="checkbox"
              checked={config.canada}
              onChange={(e) =>
                setConfig({ ...config, canada: e.target.checked })
              }
            />
          </label>
          <p>
            Explore less crowded product niches. Validate local shipping,
            duties, and acquisition assumptions.
          </p>
        </Panel>
      </div>
      <Panel title="Research assumptions">
        <div className="form-grid">
          <label className="field">
            Default currency
            <select
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value })
              }
            >
              <option>USD</option>
              <option>CAD</option>
            </select>
          </label>
          <label className="field">
            Demo rate · USD to CAD
            <input
              type="number"
              min="0.1"
              step=".01"
              value={settings.exchange}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  exchange: Math.max(0.1, +e.target.value),
                })
              }
            />
          </label>
          <label className="field">
            Default shipping ($)
            <input
              type="number"
              min="0"
              step=".1"
              value={config.shipping}
              onChange={(e) =>
                setConfig({ ...config, shipping: +e.target.value })
              }
            />
          </label>
          <label className="field">
            Advertising CPA ($)
            <input
              type="number"
              min="0"
              step=".1"
              value={config.advertising}
              onChange={(e) =>
                setConfig({ ...config, advertising: +e.target.value })
              }
            />
          </label>
          <label className="field">
            Refresh frequency
            <select
              value={config.refresh}
              onChange={(e) =>
                setConfig({ ...config, refresh: e.target.value })
              }
            >
              <option>Every 6 hours</option>
              <option>Daily</option>
              <option>Hourly</option>
            </select>
          </label>
          <label className="field">
            Market scoring adjustment
            <input
              type="number"
              min="-20"
              max="20"
              value={config.adjustment}
              onChange={(e) =>
                setConfig({ ...config, adjustment: +e.target.value })
              }
            />
          </label>
        </div>
        <div className="info-callout">
          Assumptions are saved locally for demonstration. No live exchange rate
          or marketplace request is made. Product scoring uses the configured
          eight-criterion engine.
        </div>
      </Panel>
    </>
  );
}
export function NotificationManagement() {
  const { notify, alerts, setAlerts } = useStore();
  const [rules, setRules] = useLocal("admin-notification-rules", [
    {
      name: "High-potential product discovered",
      condition: "Opportunity score ≥ 85",
      enabled: true,
    },
    {
      name: "Demand acceleration",
      condition: "90-day demand growth ≥ 100%",
      enabled: true,
    },
    {
      name: "Supplier price reduction",
      condition: "Sourcing cost decreases ≥ 5%",
      enabled: true,
    },
    {
      name: "Competition increase",
      condition: "Saturation index increases ≥ 15 points",
      enabled: true,
    },
    {
      name: "Integration health warning",
      condition: "Simulated success rate below 95%",
      enabled: true,
    },
    {
      name: "Data collection failure",
      condition: "Scheduled job reports an error",
      enabled: true,
    },
  ]);
  const [preview, setPreview] = useState("");
  return (
    <>
      <PageHeading
        title="The right signal at the right moment."
        description="Configure illustrative notification rules for product researchers and platform administrators."
        eyebrow="NOTIFICATION MANAGEMENT"
      >
        <button
          className="button primary"
          onClick={() => notify("Notification rules saved locally")}
        >
          <Check size={15} />
          Save rules
        </button>
      </PageHeading>
      <Panel
        title="A thoughtful notification system"
        subtitle="Rules are simulated; no emails, messages, or background alerts are sent."
      >
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Notification rule</th>
                <th>Trigger condition</th>
                <th>Enabled</th>
                <th>Preview</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, i) => (
                <tr key={rule.name}>
                  <td>
                    <b>{rule.name}</b>
                  </td>
                  <td>
                    <input
                      aria-label={rule.name + " condition"}
                      value={rule.condition}
                      onChange={(e) =>
                        setRules(
                          rules.map((r, j) =>
                            i === j ? { ...r, condition: e.target.value } : r,
                          ),
                        )
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={"Enable " + rule.name}
                      className="switch"
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) =>
                        setRules(
                          rules.map((r, j) =>
                            i === j ? { ...r, enabled: e.target.checked } : r,
                          ),
                        )
                      }
                    />
                  </td>
                  <td>
                    <button
                      className="button secondary"
                      onClick={() => setPreview(rule.name)}
                    >
                      <Eye size={14} />
                      Preview
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Recent notification activity">
        {alerts.slice(0, 4).map((a) => (
          <div className="activity-row" key={a.id}>
            <span>
              <CheckCircle2 size={16} />
            </span>
            <div>
              <b>{a.title}</b>
              <p>{a.message}</p>
              <small>{a.time} · Simulated</small>
            </div>
          </div>
        ))}
      </Panel>
      {preview && (
        <Modal title="Notification preview" onClose={() => setPreview("")}>
          <div className="discovery-callout">
            <Sparkles size={23} />
            <div>
              <b>{preview}</b>
              <span>
                A new research signal is ready in your workspace. Explore the
                locally simulated data to plan your next step.
              </span>
            </div>
          </div>
          <button
            className="button primary"
            onClick={() => {
              setAlerts([
                {
                  id: Date.now(),
                  title: preview,
                  message:
                    "A test notification generated from the admin workspace.",
                  type: "system",
                  read: false,
                  time: "Just now",
                },
                ...alerts,
              ]);
              setPreview("");
              notify(
                "Test notification added to the local notification center",
              );
            }}
          >
            Send local test notification
          </button>
        </Modal>
      )}
    </>
  );
}
