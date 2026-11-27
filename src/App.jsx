
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./Dashboard.jsx";
import Product from "./Product.jsx";
import Analytics from "./Analytics.jsx";
import Settings from "./Settings.jsx";

function App() {
  const [darkMode, setDarkMode] = useState(true);

  function toggleTheme() {
    setDarkMode((previousMode) => !previousMode);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              darkMode={darkMode}
              toggleTheme={toggleTheme}
            />
          }
        />

        <Route
          path="/products"
          element={<Product darkMode={darkMode} />}
        />
        <Route
          path="/analytics"
          element={<Analytics darkMode={darkMode} />}
        />
        <Route
          path="/settings"
          element={<Settings darkMode={darkMode} toggleTheme={toggleTheme} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
