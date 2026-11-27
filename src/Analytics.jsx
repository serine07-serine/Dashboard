import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  } from "recharts";
import { Bell } from "lucide-react";
import "./AnalyticsSettings.css";

const money = (value) => `${Number(value || 0).toLocaleString("en-US")} DA`;
const amountOf = (value) => {
  const amount = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function Analytics({ darkMode }) {
  const [orders, setOrders] = useState(() => readStorage("orders"));
  const [products, setProducts] = useState(() => readStorage("products"));

  useEffect(() => {
    const refresh = () => {
      setOrders(readStorage("orders"));
      setProducts(readStorage("products"));
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const revenue = orders.reduce((sum, order) => sum + amountOf(order.amount), 0);
  const delivered = orders.filter((order) => order.status?.toLowerCase() === "delivered").length;
  const pending = orders.filter((order) => order.status?.toLowerCase() === "pending").length;
  const cancelled = orders.filter((order) => order.status?.toLowerCase() === "cancelled").length;
  const lowStock = products.filter((product) => Number(product.stock) <= 5);

  const monthlyData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: date.toLocaleDateString("en-US", { month: "short" }),
        revenue: 0,
      };
    });
    orders.forEach((order) => {
      const date = new Date(order.date);
      if (Number.isNaN(date.getTime())) return;
      const target = months.find((item) => item.key === `${date.getFullYear()}-${date.getMonth()}`);
      if (target) target.revenue += amountOf(order.amount);
    });
    return months;
  }, [orders]);

  const statusData = [
    { name: "Delivered", value: delivered, color: "#8dca9b" },
    { name: "Pending", value: pending, color: "#d9b56d" },
    { name: "Cancelled", value: cancelled, color: "#d77d8a" },
  ].filter((item) => item.value > 0);

  const topProducts = useMemo(() => {
    const counts = orders.reduce((result, order) => {
      const name = order.product?.trim() || "Unnamed product";
      result[name] = (result[name] || 0) + 1;
      return result;
    }, {});
    return Object.entries(counts)
      .map(([name, ordersCount]) => ({ name, orders: ordersCount }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 5);
  }, [orders]);

  return (
    <div className={`dashboard ${darkMode ? "dark" : "light"} analytics-page`}>
      <header className="top-bar">
      <div className="header-actions">
      <span className="analytics-date">Business insights</span>
      <button className="icon-btn" type="button" aria-label="Notifications">
      <Bell size={21} /></button></div></header>
      <div className="dashboard-body analytics-body">
        <aside className="sidebar">
          <h2>NovaTech</h2>
          <nav className="nav">
            <Link to="/">Overview</Link>
            <Link to="/analytics" className="active">Analytics</Link>
            <Link to="/products">Products</Link>
            <Link to="/#recent-orders">Orders</Link>
            <Link to="/settings">Settings</Link>
          </nav>
        </aside>
        <main className="analytics-content">
          <div className="analytics-heading">
          <div>
          <p className="analytics-eyebrow">PERFORMANCE</p>
          <h1>Analytics</h1>
          <p className="analytics-subtitle">A clear view of how your store is performing.</p>
          </div></div>
          <section className="analytics-stats">
            <article className="analytics-stat"><span>Total revenue</span>
            <strong>{money(revenue)}</strong>
            <small>Across all saved orders</small>
            </article>
            <article className="analytics-stat">
            <span>Total orders</span>
            <strong>{orders.length}</strong>
            <small>All order statuses</small></article>
            <article className="analytics-stat">
            <span>Delivery rate</span>
            
            <strong>{orders.length ? `${Math.round((delivered / orders.length) * 100)}%` : "0%"}</strong>
            <small>{delivered} delivered orders</small></article>
            <article className="analytics-stat">
            <span>Low-stock products</span>
            <strong>{lowStock.length}</strong>
            <small>5 units or fewer</small>
            </article>
          </section>
          <section className="analytics-panels">
            <article className="analytics-panel analytics-revenue-panel">
              <div className="analytics-panel-heading">
              <div><h2>Revenue overview</h2>
              <p>Monthly revenue · last 6 months</p>
              </div>
              <strong>{money(revenue)}</strong></div>
              <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
              <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
              </linearGradient>
              
              </defs><CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted)" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis stroke="var(--muted)" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value) => [money(value), "Revenue"]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)" }} />
              <Area type="monotone" dataKey="revenue" stroke="var(--accent)" strokeWidth={3} fill="url(#revenueFill)" />
              </AreaChart>
              </ResponsiveContainer>
              </div>
            </article>
            <article className="analytics-panel status-panel"><div className="analytics-panel-heading">
            <div><h2>Order status</h2>
            <p>Distribution of your orders</p>
            </div>
            </div>{statusData.length ? <><div className="status-chart"><ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={4}>
                <Cell fill="#8dca9b" /><Cell fill="#d9b56d" />
                <Cell fill="#d77d8a" /></Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)" }} />
                </PieChart></ResponsiveContainer>
                </div>
                <div className="status-legend">
                  {statusData.map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span>
                  <strong>{item.value}</strong></div>)}</div>
                  </> : <p className="analytics-empty">Add orders to see their status breakdown.</p>}
                  </article>
          </section>
          <section className="analytics-panels analytics-bottom-panels">

            <article className="analytics-panel top-products-panel">
              <div className="analytics-panel-heading"><div>
                <h2>Top products</h2><p>Ranked by number of orders</p></div></div>{topProducts.length ? <div className="top-products-list">{topProducts.map((item, index) => <div className="top-product-row" key={item.name}><span className="top-product-rank">{String(index + 1).padStart(2, "0")}</span><span className="top-product-name">{item.name}</span><span className="top-product-bar"><i style={{ width: `${(item.orders / topProducts[0].orders) * 100}%` }} /></span><strong>{item.orders}</strong></div>)}</div> : <p className="analytics-empty">Your most ordered products will appear here.</p>}</article>
            <article className="analytics-panel inventory-panel"><div className="analytics-panel-heading"><div><h2>Inventory snapshot</h2><p>Based on your saved products</p></div></div><div className="inventory-numbers"><div><strong>{products.length}</strong><span>Total products</span></div><div><strong>{products.reduce((sum, item) => sum + (Number(item.stock) || 0), 0)}</strong><span>Units in stock</span></div><div><strong>{lowStock.length}</strong><span>Low stock</span></div></div>{lowStock.length > 0 && <p className="inventory-warning">Review stock for: {lowStock.slice(0, 3).map((item) => item.productName || item.name).join(", ")}{lowStock.length > 3 ? ` +${lowStock.length - 3} more` : ""}</p>}</article>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Analytics;
