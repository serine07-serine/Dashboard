import { Bell, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useRef,useEffect } from "react";
import "./Dashboard.css";

function Dashboard({ darkMode, toggleTheme }) {
  
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);

  // ===== FORM INPUT STATES =====
  const [customerName, setCustomerName] = useState("");
  const [productName, setProductName] = useState("");
  const [orderId, setOrderId] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("Pending");

  // ===== ORDERS DATA =====
  const [orders, setOrders] = useState(()=>{
 try{
  return JSON.parse(localStorage.getItem("orders"))
 }catch{
  return[]
 }
 });
useEffect(() => {
  localStorage.setItem("orders", JSON.stringify(orders));
}, [orders]);
  // ===== SEARCH ORDERS =====
  const filteredOrders = orders.filter(
    (order) =>
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.id.toLowerCase().includes(search.toLowerCase())
  );

  // ===== CLEAR FORM =====
  function resetForm() {
    setCustomerName("");
    setProductName("");
    setOrderId("");
    setOrderDate("");
    setAmount("");
    setStatus("Pending");
    setEditingOrderId(null);
  }

  // ===== OPEN NEW ORDER FORM =====
  function handleAddNewOrder() {
    resetForm();
    setIsFormOpen(true);
  }

  // ===== DELETE ORDER =====
  function handleDeleteOrder(orderIdToDelete) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!confirmDelete) return;

    setOrders((previousOrders) =>
      previousOrders.filter((order) => order.id !== orderIdToDelete)
    );
  }

  // ===== EDIT EXISTING ORDER =====
  function handleEditOrder(order) {
    setEditingOrderId(order.id);

    setCustomerName(order.customer);
    setProductName(order.product);
    setOrderId(order.id);

    // Convert the displayed date back into YYYY-MM-DD for the date input.
    const parsedDate = new Date(order.date);

    if (!Number.isNaN(parsedDate.getTime())) {
      const year = parsedDate.getFullYear();
      const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
      const day = String(parsedDate.getDate()).padStart(2, "0");

      setOrderDate(`${year}-${month}-${day}`);
    } else {
      setOrderDate("");
    }

    // Convert an amount such as "2,500 DA" into "2500".
    setAmount(String(order.amount).replace(/[^\d.-]/g, ""));
    setStatus(order.status);

    setIsFormOpen(true);
  }

  // ===== CONFIRM NEW ORDER OR SAVE EDITS =====
  function handleConfirmOrder() {
    // Check required fields.
    if (
      !customerName.trim() ||
      !productName.trim() ||
      !orderDate ||
      !amount.trim() ||
      !status.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    // Keep the original ID when editing an existing order.
    const finalOrderId =
      editingOrderId ||
      orderId.trim() ||
      `#ORD-${String(Date.now()).slice(-6)}`;

    // Prevent duplicate IDs when creating a new order.
    if (
      !editingOrderId &&
      orders.some(
        (order) =>
          order.id.toLowerCase() === finalOrderId.toLowerCase()
      )
    ) {
      alert("This order ID already exists. Please use another one.");
      return;
    }

    // Prepare the order data.
    const updatedOrder = {
      id: finalOrderId,
      customer: customerName.trim(),
      product: productName.trim(),

      date: new Date(`${orderDate}T00:00:00`).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      ),

      amount: `${numericAmount.toLocaleString("en-US")} DA`,

      status:
        status.trim().charAt(0).toUpperCase() +
        status.trim().slice(1).toLowerCase(),
    };

    if (editingOrderId) {
      // EDIT: replace only the order being edited.
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === editingOrderId ? updatedOrder : order
        )
      );
    } else {
      // ADD: insert the new order at the beginning of the list.
      setOrders((previousOrders) => [
        updatedOrder,
        ...previousOrders,
      ]);
    }

    // Close the form and clear its fields.
    setIsFormOpen(false);
    resetForm();
  }

  // ===== TOTAL REVENUE =====
  const totalRevenue = orders.reduce((total, order) => {
    const numericAmount = Number(
      String(order.amount).replace(/[^\d.-]/g, "")
    );

    return total + (Number.isFinite(numericAmount) ? numericAmount : 0);
  }, 0);

  // ===== TOTAL CUSTOMERS =====
  const totalCustomers = new Set(
    orders.map((order) => order.customer.trim().toLowerCase())
  ).size;
   
  
  return (
    <div className={`dashboard ${darkMode ? "dark" : "light"}`}>
      {/* ===== TOP BAR ===== */}
      <header className="top-bar">
        <div className="header-actions">
          <button
            className="icon-btn"
            aria-label="Notifications"
            type="button"
          >
            <Bell size={21} />
          </button>

          <button
            className="profile-btn"
            aria-label="Profile"
            type="button"
          >
            <img src="/profile.jpeg" alt="Profile" />
          </button>

          {/* SEARCH */}
          <div className="search-container">
            <input
              ref={searchInputRef}
              type="text"
              className="search-input"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search orders by customer or order ID"
            />

            <button
              type="button"
              className="search-icon"
              aria-label="Focus search"
              onClick={() => searchInputRef.current?.focus()}
            >
              <Search size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ===== ADD / EDIT ORDER FORM ===== */}
      {isFormOpen && (
        <div className="add-new-order">
          <div className="new-order">
            <button
              className="close-btn"
              type="button"
              aria-label="Close form"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
            >
              ×
            </button>

            <h2>{editingOrderId ? "Edit Order" : "Enter Order"}</h2>

            <input
              type="text"
              id="customer-name"
              placeholder="Customer name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />

            <input
              type="text"
              id="order-id"
              placeholder="Order ID (optional)"
              value={orderId}
              disabled={Boolean(editingOrderId)}
              onChange={(e) => setOrderId(e.target.value)}
            />

            <input
              type="date"
              id="order-date"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
            />

            <input
              type="text"
              id="product-name"
              placeholder="Product name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />

            <input
              type="number"
              id="amount"
              placeholder="Amount in DA"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <button
              className="confirm-order"
              type="button"
              onClick={handleConfirmOrder}
            >
              {editingOrderId ? "Save Changes" : "Confirm Order"}
            </button>
          </div>
        </div>
      )}

      {/* ===== DASHBOARD LAYOUT ===== */}
      <div className="dashboard-body">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <h2>NovaTech</h2>

         <nav className="nav">
  <Link to="/" className="active">Overview</Link>
  <Link to="/analytics">Analytics</Link>
  <Link to="/products">Products</Link>
  <Link to="/#recent-orders">Orders</Link>
  <Link to="/settings">Settings</Link>
</nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">
          <header className="dashboard-header">
            <h1>Welcome back!</h1>

          <button
  className="theme-toggle"
  onClick={toggleTheme}
  type="button"
>
  {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
</button>
          </header>

          {/* STATISTICS CARDS */}
          <div className="dashboard-grid">
            <div className="card">
              <h2>Total Revenue</h2>
              <p className="stat-value">
                {totalRevenue.toLocaleString("en-US")} DA
              </p>
            </div>

            <div className="card">
              <h2>Total Orders</h2>
              <p className="stat-value">{orders.length}</p>
            </div>

            <div className="card">
              <h2>Total Products</h2>
              <p className="stat-value">{orders.length}</p>
            </div>

            <div className="card">
              <h2>Total Customers</h2>
              <p className="stat-value">{totalCustomers}</p>
            </div>
          </div>
        </main>

        {/* ===== RECENT ORDERS ===== */}
        <section className="recent-orders" id="recent-orders">
          <div className="orders-header">
            <h2>Recent Orders</h2>

            <button
              className="add-order"
              type="button"
              onClick={handleAddNewOrder}
            >
              + Add New Order
            </button>

            <span>
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th className="amount">Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => handleEditOrder(order)}
                      className="clickable-row"
                      title="Click to edit this order"
                    >
                      <td>{order.id}</td>
                      <td>{order.customer}</td>
                      <td>{order.product}</td>
                      <td>{order.date}</td>
                      <td className="amount">{order.amount}</td>

                      <td>
                        <span
                          className={`status-badge ${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="delete-order-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteOrder(order.id);
                          }}
                          aria-label={`Delete order ${order.id}`}
                        >
                          X
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="no-results">
                      {search.trim()
                        ? "No matching orders found."
                        : "No orders yet. Click Add New Order to get started."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
