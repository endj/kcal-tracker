(function () {
    const KEY = "kcaltracker.todos.v1";
    const CHECKED_KEY = "kcaltracker.todos_checked.v1";

    function loadTodos() {
        try {
            const raw = localStorage.getItem(KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    function loadCheckedDays() {
        try {
            const raw = localStorage.getItem(CHECKED_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    }

    function fetchCheckedDay(day) {
        return loadCheckedDays()[day] ?? {}
    }

    function fetchTodosByDay(day) {
        const date = new Date(day);
        const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
        const dayKey = days[date.getDay()];
        return loadTodos().filter(t => t.days.find(d => d === dayKey));
    }

    function saveCheckedDays(checkedDays) {
        localStorage.setItem(CHECKED_KEY, JSON.stringify(checkedDays));
    }

    function saveTodos(todos) {
        localStorage.setItem(KEY, JSON.stringify(todos));
    }

    function addTodo(todo) {
        const {description, days} = todo
        const todos = loadTodos();
        todos.push({id: crypto.randomUUID(), description, days});
        saveTodos(todos);
    }

    function removeTodo(id) {
        const todos = loadTodos().filter((f) => f.id !== id);
        saveTodos(todos);
        return todos;
    }

    function checkTodo(id, day, enabled) {
        const checkedDays = loadCheckedDays();
        const checkedDay = checkedDays[day] ?? {};
        checkedDay[id] = enabled;
        checkedDays[day] = checkedDay;
        saveCheckedDays(checkedDays);
    }

    window.KCAL = window.KCAL || {};
        window.KCAL.todos = {loadTodos, fetchTodosByDay, fetchCheckedDay, checkTodo, addTodo, removeTodo, loadCheckedDays};
})();
