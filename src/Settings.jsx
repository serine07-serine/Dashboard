import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Store, UserRound, Palette, Database, Save } from "lucide-react";
import "./AnalyticsSettings.css";

const defaultSettings = {
  fullName: "Store Administrator",
  email: "admin@novatech.com",
  storeName: "NovaTech Store",
  currency: "DA",
  lowStockAlert: true,
  orderNotifications: true,
  weeklySummary: false,
};

function Settings({ darkMode, toggleTheme }) {
  const [settings, setSettings] = useState(() => {
    try {
      return { ...defaultSettings, ...JSON.parse(localStorage.getItem("novatechSettings") || "{}") };
    } catch {
      return defaultSettings;
    }
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(false);
  }, [settings]);

  function updateSetting(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function saveSettings(event) {
    event.preventDefault();
    localStorage.setItem("novatechSettings", JSON.stringify(settings));
    setSaved(true);
  }

  function exportData() {
    const data = {
      exportedAt: new Date().toISOString(),
      orders: JSON.parse(localStorage.getItem("orders") || "[]"),
      products: JSON.parse(localStorage.getItem("products") || "[]"),
      settings,
    };
    const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "novatech-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={`dashboard ${darkMode ? "dark" : "light"} settings-page`}>
      <header className="top-bar">
      <div className="header-actions">
      <span className="analytics-date">Workspace preferences</span>
      <button className="icon-btn" type="button" aria-label="Notifications">
      <Bell size={21} />
      </button></div>
      </header>
      <div className="dashboard-body settings-body">
        <aside className="sidebar">
        <h2>NovaTech</h2><nav className="nav">
        <Link to="/">Overview</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/products">Products</Link>
        <Link to="/#recent-orders">Orders</Link>
        <Link to="/settings" className="active">Settings</Link>
        </nav></aside>
        <main className="settings-content">
          <div className="analytics-heading">
           
           
            <div>
            <p className="analytics-eyebrow">PREFERENCES</p><h1>Settings</h1>
            <p className="analytics-subtitle">Manage your store, account, and dashboard preferences.</p></div>
            <button className="settings-save-btn" type="submit" form="settings-form">
            <Save size={16} /> Save changes</button></div>
         
         
          <form id="settings-form" onSubmit={saveSettings} className="settings-sections">
            <section className="settings-section">
            <div className="settings-section-title">
            <span className="settings-icon">
            <UserRound size={19} />
            </span><div><h2>Profile information</h2>
            <p>Update the account details displayed in your workspace.</p>
            </div></div>
            <div className="settings-fields">
              
            <label>Full name<input value={settings.fullName} onChange={(e) => updateSetting("fullName", e.target.value)} placeholder="Your name" /></label><label>Email address<input type="email" value={settings.email} onChange={(e) => updateSetting("email", e.target.value)} placeholder="name@example.com" /></label></div></section>
            
            <section className="settings-section">
            <div className="settings-section-title">
            <span className="settings-icon">
              <Store size={19} />
            </span><div><h2>Store information</h2>
            <p>Set the basic information used by your dashboard.</p>
            </div>
            </div>
            <div className="settings-fields">
            <label>Store name
            <input value={settings.storeName} onChange={(e) => updateSetting("storeName", e.target.value)} placeholder="Your store name" />
            </label>
            
            <label>Currency<select value={settings.currency} onChange={(e) => updateSetting("currency", e.target.value)}>
            <option value="DA">Algerian Dinar (DA)</option>
             
             <option value="EUR">Euro (€)</option>
             <option value="USD">US Dollar ($)</option></select></label></div></section>
            <section className="settings-section">
              <div className="settings-section-title">
              
              <span className="settings-icon"><Palette size={19} /></span><div><h2>Appearance</h2><p>Choose how NovaTech looks on this device.</p></div></div><div className="settings-option"><div><strong>Dashboard theme</strong><span>Switch between dark and light appearance.</span></div><button className="settings-theme-btn" type="button" onClick={toggleTheme}>{darkMode ? "☀️ Switch to light" : "🌙 Switch to dark"}</button></div></section>
            <section className="settings-section">
              
              <div className="settings-section-title">
              <span className="settings-icon">
                <Bell size={19} />
                </span>
                <div><h2>Notifications</h2>
                
                <p>Choose which reminders you want to see.</p>
                
                </div>
                
                </div>
                <div className="settings-options-list">
                <label className="settings-option">
                  
                <div>
                <strong>Low-stock alerts</strong>
                
                <span>Notify me when a product has 5 units or fewer.</span>
                
                </div>
                <input type="checkbox" checked={settings.lowStockAlert} onChange={(e) => updateSetting("lowStockAlert", e.target.checked)} />
                
                </label>
                <label className="settings-option">
                  
                <div>
                  
              <strong>Order notifications</strong>
              
              <span>Keep order-related notifications enabled.</span>
              
              </div>
              
              <input type="checkbox" checked={settings.orderNotifications} onChange={(e) => updateSetting("orderNotifications", e.target.checked)} />
              
              </label>
              
              <label className="settings-option">
                
            <div>
            <strong>Weekly summary</strong>
            
            <span>Enable a weekly store performance summary preference.</span>
            </div>
            
            <input type="checkbox" checked={settings.weeklySummary} onChange={(e) => updateSetting("weeklySummary", e.target.checked)} />
            </label>
            </div>
            </section>
            <section className="settings-section">
              
              <div className="settings-section-title">
                
              <span className="settings-icon">
              <Database size={19} /></span>
              
              <div>
                
              <h2>Data management</h2>
              <p>Keep a local backup of your store information.</p>
              </div>
              </div>
              
              <div className="settings-option">
                
              <div>
                
              <strong>Export store data</strong>
              
              <span>Download a JSON backup of your orders, products, and settings.</span>
              
              </div>
              <button className="settings-secondary-btn" type="button" onClick={exportData}>Export backup</button>
              
              </div>
              </section>
            <div className="settings-form-footer">
              
              <button className="settings-save-btn" type="submit">
                
                <Save size={16} /> Save changes</button>{saved && 
                <span className="settings-saved-message">Your settings have been saved.</span>}</div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default Settings;
