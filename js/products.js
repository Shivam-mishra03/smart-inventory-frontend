// product helpers
window.ProductsAPI = (function(){
  async function fetchProducts(page = 0, size = 50) {
    const res = await window.Api.listProducts(page, size);
    // backend might return PageImpl with content field, or an array.
    if (Array.isArray(res)) return { content: res, pageable: null };
    if (res && res.content) return res;
    // fallback if backend wraps differently:
    return { content: res || [] };
  }

  async function createProduct(product) {
    return window.Api.addProduct(product);
  }
  async function editProduct(id, product) {
    return window.Api.updateProduct(id, product);
  }
  async function removeProduct(id) {
    return window.Api.deleteProduct(id);
  }

  return { fetchProducts, createProduct, editProduct, removeProduct };
})();
