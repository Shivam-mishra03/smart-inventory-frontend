const { useState, useEffect } = React;

const API_BASE_URL = "http://localhost:8084/api";

/* ======================= API SERVICES ======================= */
const Auth = {
  async login(username, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error("Login failed");
    return res.json();
  },

  async register(username, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error("Registration failed");
    return res.json();
  }
};

const ProductsAPI = {
  async getAll(token) {
    const res = await fetch(`${API_BASE_URL}/products`, {
      headers: { Authorization: "Bearer " + token }
    });
    if (!res.ok) throw new Error("Unauthorized");
    return res.json();
  },

  async create(product, token) {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify(product)
    });
    if (!res.ok) throw new Error("Create failed");
    return res.json();
  },

  async update(id, product, token) {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify(product)
    });
    return res.json();
  },

  async delete(id, token) {
    await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token }
    });
  }
};

/* ======================= MAIN APP ======================= */
function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [authView, setAuthView] = useState("login");
  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  /* Login/Registration states */
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regUser, setRegUser] = useState("");
  const [regPass, setRegPass] = useState("");

  /* Product Form states */
  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: "",
    description: ""
  });

  /* ================= AUTH ================= */
  async function loginUserFunc() {
    try {
      const res = await Auth.login(loginUser, loginPass);
      setToken(res.token);
      localStorage.setItem("token", res.token);
      setView("dashboard");
    } catch {
      alert("Invalid login");
    }
  }

  async function registerUserFunc() {
    try {
      const res = await Auth.register(regUser, regPass);
      setToken(res.token);
      localStorage.setItem("token", res.token);
      setView("dashboard");
    } catch {
      alert("Registration failed");
    }
  }

  /* ================= LOAD PRODUCTS ================= */
  async function loadProducts() {
    setLoading(true);
    try {
      const data = await ProductsAPI.getAll(token);
      setProducts(data.content || []);
    } catch {
      alert("Cannot load products");
    } finally {
      setLoading(false);
    }
  }

  /* ================= LOGOUT ================= */
  function logout() {
    localStorage.removeItem("token");
    setToken("");
  }

  /* ================= CRUD FUNCTIONS ================= */
  async function saveProduct() {
    try {
      if (selected) {
        await ProductsAPI.update(selected.id, form, token);
        alert("Updated!");
      } else {
        await ProductsAPI.create(form, token);
        alert("Created!");
      }

      setForm({ name: "", price: "", quantity: "", description: "" });
      setSelected(null);
      loadProducts();
      setView("products");

    } catch {
      alert("Save failed");
    }
  }

  async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    await ProductsAPI.delete(id, token);
    loadProducts();
  }

  /* ================= FIRST LOAD ================= */
  useEffect(() => {
    if (token) loadProducts();
  }, [token]);

  /* ====================== AUTH PAGE ====================== */
  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-box">

          <div className="tab-row">
            <button className={authView==="login" ? "active-tab" : ""} onClick={() => setAuthView("login")}>Login</button>
            <button className={authView==="register" ? "active-tab" : ""} onClick={() => setAuthView("register")}>Register</button>
          </div>

          {authView === "login" && (
            <>
              <h2>Login</h2>
              <input placeholder="Username" value={loginUser} onChange={e=>setLoginUser(e.target.value)} />
              <input type="password" placeholder="Password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} />
              <button className="auth-btn" onClick={loginUserFunc}>Login Now</button>
            </>
          )}

          {authView === "register" && (
            <>
              <h2>Register</h2>
              <input placeholder="Username" value={regUser} onChange={e=>setRegUser(e.target.value)} />
              <input type="password" placeholder="Password" value={regPass} onChange={e=>setRegPass(e.target.value)} />
              <button className="auth-btn" onClick={registerUserFunc}>Register Now</button>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ====================== DASHBOARD UI ====================== */
  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>Smart Inventory</h2>

        <button className="side-btn" onClick={() => setView("dashboard")}>Dashboard</button>
        <button className="side-btn" onClick={() => setView("products")}>Products</button>
        <button className="side-btn" onClick={() => { setSelected(null); setView("add"); }}>Add Product</button>

        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>

      {/* Main content */}
      <div className="main">

        {/* Dashboard Panel */}
        {view === "dashboard" && (
          <div>
            <h2>Dashboard Overview</h2>
            <p>Total Products: {products.length}</p>
          </div>
        )}

        {/* Product List */}
        {view === "products" && (
          <div>
            <h2>Products</h2>
            {loading && <p>Loading...</p>}

            {products.map(p => (
              <div className="product-item" key={p.id}>
                <div>
                  <b>{p.name}</b>
                  <p>Qty: {p.quantity} | Price: {p.price}</p>
                </div>

                <div>
                  <button className="small-btn" onClick={() => { setSelected(p); setForm(p); setView("add"); }}>Edit</button>
                  <button className="small-btn danger" onClick={() => deleteProduct(p.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Product Form */}
        {view === "add" && (
          <div>
            <h2>{selected ? "Edit Product" : "Add Product"}</h2>

            <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
            <input placeholder="Price" value={form.price} onChange={e=>setForm({...form, price:e.target.value})} />
            <input placeholder="Quantity" value={form.quantity} onChange={e=>setForm({...form, quantity:e.target.value})} />
            <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}></textarea>

            <button className="auth-btn" onClick={saveProduct}>{selected ? "Update" : "Create"}</button>
          </div>
        )}

      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
