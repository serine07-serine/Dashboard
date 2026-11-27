import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Product.css";

function Product({ darkMode }) {
  // ===== FORM STATE =====
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [productId, setProductId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  // ===== PRODUCTS DATA =====
  const [products, setProducts] = useState(() => {
    try {
      const savedProducts = localStorage.getItem("products");
      return savedProducts ? JSON.parse(savedProducts) : [];
    } catch {
      return [];
    }
  });

  // ===== SAVE PRODUCTS =====
  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  // ===== RESET FORM =====
  function resetForm() {
    setProductName("");
    setCategory("");
    setProductId("");
    setPrice("");
    setStock("");
  }

  // ===== OPEN FORM =====
  function handleAddNewProduct() {
    resetForm();
    setIsFormOpen(true);
  }

  // ===== ADD PRODUCT =====
  function handleConfirmProduct(e) {
    e.preventDefault();

    if (
      !productName.trim() ||
      !category.trim() ||
      !price.trim() ||
      stock === ""
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      alert("Please enter a valid price.");
      return;
    }

    if (
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    const finalProductId =
      productId.trim() ||
      `PRD-${String(Date.now()).slice(-6)}`;

    // Prevent duplicate product IDs
    if (
      products.some(
        (product) =>
          product.id.toLowerCase() === finalProductId.toLowerCase()
      )
    ) {
      alert("This product ID already exists.");
      return;
    }

    const updatedProduct = {
      id: finalProductId,
      productName: productName.trim(),
      category: category.trim(),
      price: numericPrice,
      stock: numericStock,
    };

    setProducts((previousProducts) => [
      ...previousProducts,
      updatedProduct,
    ]);

    setIsFormOpen(false);
    resetForm();
  }

  // ===== DELETE PRODUCT =====
  function handleDeleteProduct(productIdToDelete) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    setProducts((previousProducts) =>
      previousProducts.filter(
        (product) => product.id !== productIdToDelete
      )
    );
  }

  // ===== THEME =====
  const pageStyle = {
    minHeight: "100vh",
    width: "100%",
    padding: "30px",
    backgroundColor: darkMode ? "#100b18" : "#f1edf2",
    color: darkMode ? "#f5f1f5" : "#29232c",
  };

  return (
    <section
      className={`Products ${darkMode ? "dark" : "light"}`}
      style={pageStyle}
    >
 <Link to="/" className="sidebar" >NovaTech</Link>
      
      {/* ===== PAGE HEADER ===== */}
      <header className="bar">
        <h1>Products</h1>

        <button
          className="add-product"
          type="button"
          onClick={handleAddNewProduct}
        >
          + Add New Product
        </button>
      </header>

      {/* ===== ADD PRODUCT FORM ===== */}
      {isFormOpen && (
        <div className="add-new-product">
          <form
            className="new-product"
            onSubmit={handleConfirmProduct}
          >
            <button
              className="close-product-btn"
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
            >
              ×
            </button>

            <h2>Add New Product</h2>

            <input
              type="text"
              placeholder="Product name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Product ID (optional)"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />

            <input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />

            <input
              type="number"
              placeholder="Price in DA"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <input
              type="number"
              placeholder="Stock quantity"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />

            <button
              className="confirm-product"
              type="submit"
            >
              Add Product
            </button>
          </form>
        </div>
      )}

      {/* ===== PRODUCTS TABLE ===== */}
      <div className="Products-table">
        <table>
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Price</th>
              <th className="Stock">Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.length > 0 ? (
              products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.productName}</td>
                  <td>{product.category}</td>

                  <td>
                    {product.price.toLocaleString("en-US")} DA
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <button
                      type="button"
                      className="delete-order-btn"
                      onClick={() => handleDeleteProduct(product.id)}
                      aria-label={`Delete product ${product.id}`}
                    >
                      X
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-products">
                  No products yet. Click Add New Product to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Product;
