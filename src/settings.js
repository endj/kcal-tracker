(function () {
  const KEY = "kcaltracker.settings.v1";

  const DEFAULTS = {
    kcalGoal: 2000,
    proteinGoal: 150,
    carbsGoal: 200,
    fatGoal: 70,
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? Object.assign({}, DEFAULTS, JSON.parse(raw)) : Object.assign({}, DEFAULTS);
    } catch {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }

  window.KCAL = window.KCAL || {};
  window.KCAL.settings = { loadSettings, saveSettings, DEFAULTS };
})();
