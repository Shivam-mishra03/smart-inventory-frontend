// light dashboard helpers (compute some basic stats client-side)
window.Dashboard = (function(){
  async function computeStats() {
    // fetch many products
    const page = await window.Api.getAllProductsForDashboard();
    const items = Array.isArray(page) ? page : (page.content || []);
    const totalProducts = items.length;
    const totalQuantity = items.reduce((s, p) => s + (p.quantity || 0), 0);
    const lowStock = items.filter(p => (p.reorderLevel != null ? p.quantity <= p.reorderLevel : p.quantity <= 5)).length;
    return { totalProducts, totalQuantity, lowStock, items };
  }

  return { computeStats };
})();
