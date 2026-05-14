(function () {
  const routes = new Map();
  let fallback = null;

  function route(hash, handler) {
    routes.set(hash, handler);
  }

  function setFallback(handler) {
    fallback = handler;
  }

  function currentHash() {
    return location.hash || "#/";
  }

  function navigate(hash) {
    if (location.hash === hash) {
      dispatch();
    } else {
      location.hash = hash;
    }
  }

  function dispatch() {
    const h = currentHash();
    const handler = routes.get(h) || fallback;
    if (handler) handler(h);
  }

  function startRouter() {
    window.addEventListener("hashchange", dispatch);
    dispatch();
  }

  window.KCAL = window.KCAL || {};
  window.KCAL.router = { route, setFallback, currentHash, navigate, startRouter };
})();
