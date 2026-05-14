(function () {
    const KEY = "kcaltracker.todos.v1";

    function loadTodos() {
        try {
            const raw = localStorage.getItem(KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    function fetchTodosByDay(day) {
        const date = new Date(day);
        console.log(day)
        const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
        const dayKey = days[date.getDay()];
        return loadTodos().filter(t => t.days.find(d => d === dayKey));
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

    function getTodo(id) {
        return loadTodos().find((f) => f.id === id) || null;
    }

    window.KCAL = window.KCAL || {};
        window.KCAL.todos = {loadTodos, fetchTodosByDay, saveTodos, addTodo, removeTodo, getTodo};
})();
