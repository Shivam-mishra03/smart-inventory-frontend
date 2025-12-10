// Simple API helper. Exposes window.Api
const API_BASE_URL = "http://localhost:8084/api";

window.Api = (function(){
  function _fetch(path, opts = {}) {
    const url = API_BASE_URL + path;
    const headers = opts.headers || {};
    // attach JSON header by default
    if (!headers["Content-Type"] && !(opts.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    // attach token if exists and not already provided
    const token = localStorage.getItem("token");
    if (token && !headers["Authorization"]) {
      headers["Authorization"] = "Bearer " + token;
    }
    return fetch(url, {...opts, headers}).then(async res => {
      const ct = res.headers.get("content-type") || "";
      let body = null;
      if (ct.includes("application/json")) {
        body = await res.json();
      } else {
        body = await res.text();
      }
      if (!res.ok) {
        const err = new Error("HTTP " + res.status);
        err.status = res.status;
        err.body = body;
        throw err;
      }
      return body;
    });
  }

  // auth
  async function register(username, password) {
    return _fetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
  }
  async function login(username, password) {
    return _fetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
  }

  // products
  async function listProducts(page = 0, size = 50) {
    // backend returns PageImpl in many spring setups; handle both types
    return _fetch(`/products?page=${page}&size=${size}`, { method: "GET" });
  }
  async function addProduct(product) {
    return _fetch("/products", { method: "POST", body: JSON.stringify(product) });
  }
  async function updateProduct(id, product) {
    return _fetch(`/products/${id}`, { method: "PUT", body: JSON.stringify(product) });
  }
  async function deleteProduct(id) {
    return _fetch(`/products/${id}`, { method: "DELETE" });
  }

  // dashboard: simple stats endpoints can be added on backend; fallback compute on client
  async function getAllProductsForDashboard() {
    // try to fetch large page to compute
    return listProducts(0, 1000);
  }

  return {
    register, login, listProducts, addProduct, updateProduct, deleteProduct, getAllProductsForDashboard
  };
})();
