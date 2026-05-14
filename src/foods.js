(function () {
  const KEY = "kcaltracker.foods.v1";

  function loadFoods() {
    try {
      const raw = localStorage.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveFoods(foods) {
    localStorage.setItem(KEY, JSON.stringify(foods));
  }

  function addFood(food) {
    const foods = loadFoods();
    foods.push(food);
    foods.sort((a, b) => a.name.localeCompare(b.name));
    saveFoods(foods);
    return foods;
  }

  function removeFood(id) {
    const foods = loadFoods().filter((f) => f.id !== id);
    saveFoods(foods);
    return foods;
  }

  function getFood(id) {
    return loadFoods().find((f) => f.id === id) || null;
  }

  window.KCAL = window.KCAL || {};
  window.KCAL.foods = { loadFoods, saveFoods, addFood, removeFood, getFood };
})();
