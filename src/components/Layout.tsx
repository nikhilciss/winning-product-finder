import { useState, useEffect } from "react";
import {
  NavLink,
  Link,
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  TrendingUp,
  Boxes,
  Sparkles,
  ChartNoAxesCombined,
  ScanSearch,
  Calculator,
  Truck,
  GitCompareArrows,
  Globe,
  MonitorPlay,
  Bookmark,
  FileChartColumn,
  Bell,
  Settings,
  ChevronDown,
  ChevronsUpDown,
  ChevronsLeft,
  Menu,
  Command,
  Sun,
  Moon,
  ArrowUpRight,
  LifeBuoy,
  LogOut,
  ShieldCheck,
  Users,
  Tags,
  Plug,
  Workflow,
  SlidersHorizontal,
  Scale,
  Activity,
  ScrollText,
  X,
  Plus,
} from "lucide-react";
import { useStore } from "../context/Store";
import { IconButton, Modal, SearchBox } from "./UI";
const userNav = [
  ["dashboard", "Overview", LayoutDashboard],
  ["finder", "Winning Product Finder", ScanSearch],
  ["trends", "Emerging Trends", TrendingUp],
  ["explorer", "Product Explorer", Boxes],
  ["assistant", "AI Research Assistant", Sparkles],
  ["intelligence", "Market Intelligence", ChartNoAxesCombined],
  ["competition", "Competition Analysis", ScanSearch],
  ["calculator", "Profitability Calculator", Calculator],
  ["suppliers", "Supplier Finder", Truck],
  ["comparison", "Product Comparison", GitCompareArrows],
  ["markets", "USA vs Canada", Globe],
  ["youtube", "YouTube Research", MonitorPlay],
  ["watchlist", "Watchlist", Bookmark],
  ["reports", "Research Reports", FileChartColumn],
  ["notifications", "Alerts & Notifications", Bell],
] as const;
const adminNav = [
  ["dashboard", "Admin Dashboard", LayoutDashboard],
  ["users", "User Management", Users],
  ["products", "Product Management", Boxes],
  ["categories", "Category Management", Tags],
  ["integrations", "Third-Party Integrations", Plug],
  ["jobs", "Data Collection Jobs", Workflow],
  ["ai", "AI Configuration", Sparkles],
  ["scoring", "Product Scoring Rules", Scale],
  ["markets", "Market Configuration", Globe],
  ["usage", "API Usage Monitoring", Activity],
  ["reports", "Reports", FileChartColumn],
  ["logs", "System Logs", ScrollText],
  ["notifications", "Notification Management", Bell],
] as const;
export function Layout() {
  const loc = useLocation(),
    navigate = useNavigate();
  const admin = loc.pathname.startsWith("/admin");
  const {
    settings,
    setSettings,
    session,
    setSession,
    watchlist,
    comparison,
    alerts,
  } = useStore();
  const [mobile, setMobile] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [profile, setProfile] = useState(false),
    [search, setSearch] = useState(false),
    [query, setQuery] = useState(""),
    [help, setHelp] = useState(false);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);
  const nav = admin ? adminNav : userNav;
  const title =
    nav.find(
      ([id]) => loc.pathname === `/${admin ? "admin" : "app"}/${id}`,
    )?.[1] ||
    (loc.pathname.includes("products/")
      ? "Product analysis"
      : loc.pathname.includes("settings")
        ? "Settings"
        : "Notifications");
  if (!session.loggedIn) return <Navigate to="/login" replace />;
  return (
    <div
      className={
        "app-shell " +
        (collapsed ? "collapsed " : "") +
        (settings.dark ? "dark " : "") +
        (admin ? "admin-shell" : "")
      }
    >
      <aside className={"sidebar " + (mobile ? "mobile-open" : "")}>
        <Link
          className="brand"
          to={admin ? "/admin/dashboard" : "/app/dashboard"}
        >
          <img src="/assets/logo.webp" alt="Winning Product Finder logo" />
          <span>
            winning
            <span>
              product finder<span className="brand-period">.</span>
            </span>
          </span>
        </Link>
        <button
          className="workspace-switch"
          onClick={() => setProfile(!profile)}
        >
          <div className="workspace-avatar">
            {admin ? <ShieldCheck size={17} /> : <ShoppingIcon />}
          </div>
          <div>
            <strong>{admin ? "Admin workspace" : "My workspace"}</strong>
            <small>
              {admin ? "System administration" : "Personal workspace"}
            </small>
          </div>
          <ChevronsUpDown size={14} />
        </button>
        <div className="nav-group-label">
          {admin ? "ADMINISTRATION" : "WORKSPACE"}
        </div>
        <nav>
          {nav.map(([id, label, Icon], i) => (
            <NavLink
              key={id}
              to={`/${admin ? "admin" : "app"}/${id}`}
              onClick={() => setMobile(false)}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === "finder" && <small className="nav-new">AI</small>}
              {id === "assistant" && <i className="ai-dot" />}
              {id === "watchlist" && (
                <small className="nav-count">{watchlist.length}</small>
              )}
              {id === "comparison" && comparison.length > 0 && (
                <small className="nav-count">{comparison.length}</small>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card">
            <div>
              <Sparkles size={16} />
              <strong>Your next big idea starts here.</strong>
            </div>
            <p>Turn product signals into your next opportunity.</p>
            <button onClick={() => navigate("/app/assistant")}>
              Ask your AI assistant <ArrowUpRight size={14} />
            </button>
          </div>
          <NavLink
            to={admin ? "/admin/settings" : "/app/settings"}
            className="nav-item"
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
          <button className="nav-item" onClick={() => setHelp(true)}>
            <LifeBuoy size={18} />
            <span>Help & resources</span>
            <ArrowUpRight size={14} />
          </button>
          <button
            className="sidebar-profile"
            onClick={() => setProfile(!profile)}
          >
            <div className="avatar">AM</div>
            <span>
              <b>{settings.name}</b>
              <small>{admin ? "Administrator" : "Pro workspace"}</small>
            </span>
            <ChevronsUpDown size={14} />
          </button>
        </div>
      </aside>
      {mobile && (
        <div className="sidebar-scrim" onClick={() => setMobile(false)} />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="inline">
            <IconButton
              label="Toggle sidebar"
              onClick={() =>
                window.innerWidth < 900
                  ? setMobile(!mobile)
                  : setCollapsed(!collapsed)
              }
            >
              {window.innerWidth < 900 ? (
                <Menu size={19} />
              ) : (
                <ChevronsLeft size={17} />
              )}
            </IconButton>
            <div className="breadcrumb">
              <span>{admin ? "Admin workspace" : "Workspace"}</span>
              <span className="breadcrumb-slash">/</span>
              <strong>{title}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <button className="global-search" onClick={() => setSearch(true)}>
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="demo-indicator">
              <i />
              Demo mode
            </span>
            <IconButton
              label="Toggle color theme"
              onClick={() => setSettings({ ...settings, dark: !settings.dark })}
            >
              {settings.dark ? <Sun size={18} /> : <Moon size={18} />}
            </IconButton>
            <Link
              className="notification-bell icon-button"
              to={admin ? "/admin/notifications" : "/app/notifications"}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {alerts.some((a) => !a.read) && <i />}
            </Link>
            <button
              className="avatar top-avatar"
              onClick={() => setProfile(!profile)}
            >
              AM
            </button>
          </div>
        </header>
        <main className="page-content" key={loc.pathname}>
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>
            <i />
            Demo Mode – Simulated Market Data
          </span>
          <span>
            Built for your next big discovery <Sparkles size={12} />
          </span>
        </footer>
      </div>
      {profile && (
        <>
          <div className="dropdown-scrim" onClick={() => setProfile(false)} />
          <div className="profile-dropdown">
            <div>
              <b>{settings.name}</b>
              <small>{settings.email}</small>
            </div>
            <button
              onClick={() => {
                navigate(admin ? "/app/dashboard" : "/admin/dashboard");
                setSession({ ...session, role: admin ? "user" : "admin" });
                setProfile(false);
              }}
            >
              <ShieldCheck size={16} />
              Switch to {admin ? "User" : "Admin"} Portal
            </button>
            <button
              onClick={() => {
                navigate(admin ? "/admin/settings" : "/app/settings");
                setProfile(false);
              }}
            >
              <Settings size={16} />
              Account settings
            </button>
            <button
              onClick={() => {
                setSession({ role: "user", loggedIn: false });
                navigate("/login");
                setProfile(false);
              }}
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </>
      )}
      {search && (
        <Modal title="Search your workspace" onClose={() => setSearch(false)}>
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search pages or products..."
          />
          <div className="search-results">
            {nav
              .filter(([, label]) =>
                label.toLowerCase().includes(query.toLowerCase()),
              )
              .map(([id, label, Icon]) => (
                <Link
                  key={id}
                  to={`/${admin ? "admin" : "app"}/${id}`}
                  onClick={() => setSearch(false)}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
            {query && (
              <Link
                to={"/app/explorer?q=" + encodeURIComponent(query)}
                onClick={() => setSearch(false)}
              >
                <Search size={18} />
                Search products for “{query}”
              </Link>
            )}
          </div>
        </Modal>
      )}
      {help && (
        <Modal
          title="Your research workspace, explained"
          onClose={() => setHelp(false)}
        >
          <p>
            Start with Winning Product Finder to explore 36 locally simulated
            opportunities. Save promising products to your watchlist, compare up
            to four products, and test unit economics in the calculator.
          </p>
          <div className="info-callout">
            This is a frontend demonstration. Scores, suppliers, AI responses,
            platform health, and market data are simulated and do not predict
            commercial success.
          </div>
          <button
            className="button primary"
            onClick={() => {
              setHelp(false);
              navigate("/app/finder");
            }}
          >
            Start discovering
          </button>
        </Modal>
      )}
    </div>
  );
}
function ShoppingIcon() {
  return <Boxes size={18} />;
}
