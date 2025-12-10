// auth helpers using window.Api
window.Auth = (function(){
  async function register(username, password) {
    const res = await window.Api.register(username, password);
    // backend returns { token: "..." } or maybe the token property name differs:
    // if token present then store, else still return
    if (res && res.token) {
      localStorage.setItem("token", res.token);
    }
    return res;
  }

  async function login(username, password) {
    const res = await window.Api.login(username, password);
    if (res && res.token) {
      localStorage.setItem("token", res.token);
    }
    return res;
  }

  function logout() {
    localStorage.removeItem("token");
  }

  function getToken() {
    return localStorage.getItem("token") || "";
  }

  return { register, login, logout, getToken };
})();
