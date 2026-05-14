(function () {
  const KEY = "kcaltracker.log.v1";

  function loadLog() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveLog(log) {
    localStorage.setItem(KEY, JSON.stringify(log));
  }

  function addEntry(date, entry) {
    const log = loadLog();
    if (!log[date]) log[date] = [];
    log[date].push(entry);
    saveLog(log);
    return log;
  }

  function removeEntry(date, id) {
    const log = loadLog();
    if (!log[date]) return log;
    log[date] = log[date].filter((e) => e.id !== id);
    if (log[date].length === 0) delete log[date];
    saveLog(log);
    return log;
  }

  function getDay(date) {
    return loadLog()[date] || [];
  }

  window.KCAL = window.KCAL || {};
  window.KCAL.storage = { loadLog, saveLog, addEntry, removeEntry, getDay };
})();
