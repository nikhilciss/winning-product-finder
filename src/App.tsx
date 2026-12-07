import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Toast } from "./components/UI";
import {
  Dashboard,
  Finder,
  ProductDetails,
  Trends,
  Intelligence,
} from "./pages/Research";
import {
  Calculator,
  Assistant,
  Comparison,
  Competition,
  Suppliers,
  YouTube,
  Reports,
  Notifications,
  Settings,
  Login,
} from "./pages/Tools";
import {
  AdminDashboard,
  Integrations,
  UserManagement,
  ProductManagement,
  Categories,
  Scoring,
  Jobs,
  AIConfiguration,
  Usage,
  SystemLogs,
  MarketConfiguration,
  NotificationManagement,
} from "./pages/Admin";
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/app/dashboard" element={<Dashboard />} />
          <Route path="/app/finder" element={<Finder />} />
          <Route path="/app/explorer" element={<Finder explorer />} />
          <Route path="/app/trends" element={<Trends />} />
          <Route path="/app/products/:id" element={<ProductDetails />} />
          <Route path="/app/assistant" element={<Assistant />} />
          <Route path="/app/intelligence" element={<Intelligence />} />
          <Route path="/app/competition" element={<Competition />} />
          <Route path="/app/calculator" element={<Calculator />} />
          <Route path="/app/suppliers" element={<Suppliers />} />
          <Route path="/app/comparison" element={<Comparison />} />
          <Route path="/app/markets" element={<Intelligence markets />} />
          <Route path="/app/youtube" element={<YouTube />} />
          <Route path="/app/watchlist" element={<Finder watch />} />
          <Route path="/app/reports" element={<Reports />} />
          <Route path="/app/notifications" element={<Notifications />} />
          <Route path="/app/settings" element={<Settings />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/products" element={<ProductManagement />} />
          <Route path="/admin/categories" element={<Categories />} />
          <Route path="/admin/integrations" element={<Integrations />} />
          <Route path="/admin/jobs" element={<Jobs />} />
          <Route path="/admin/ai" element={<AIConfiguration />} />
          <Route path="/admin/scoring" element={<Scoring />} />
          <Route path="/admin/markets" element={<MarketConfiguration />} />
          <Route path="/admin/usage" element={<Usage />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/logs" element={<SystemLogs />} />
          <Route
            path="/admin/notifications"
            element={<NotificationManagement />}
          />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toast />
    </>
  );
}
