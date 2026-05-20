(function () {
    const {getDay} = window.KCAL.storage;
    const {loadFoods} = window.KCAL.foods;
    const {formatHuman} = window.KCAL.date;
    const {loadSettings} = window.KCAL.settings;
    const {removeTodo, checkTodo, loadCheckedDays} = window.KCAL.todos;

    function totals(entries) {
        return entries.reduce(
            (t, e) => ({
                kcal: t.kcal + e.kcal,
                protein: t.protein + e.protein,
                carbs: t.carbs + e.carbs,
                fat: t.fat + e.fat,
            }),
            {kcal: 0, protein: 0, carbs: 0, fat: 0}
        );
    }

    function round(n) {
        return Math.round(n * 10) / 10;
    }

    function setBar(fillId, currentId, goalId, current, goal, unit) {
        const pct = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
        const over = goal > 0 && current > goal;
        const fill = document.getElementById(fillId);
        fill.style.width = pct + "%";
        fill.classList.toggle("goal-bar-over", over);
        document.getElementById(currentId).textContent = round(current);
        document.getElementById(goalId).textContent = goal;
    }

    function renderGoalBars(entries) {
        const t = totals(entries);
        const s = loadSettings();
        setBar("bar-kcal", "bar-kcal-current", "bar-kcal-goal", t.kcal, s.kcalGoal);
        setBar("bar-protein", "bar-protein-current", "bar-protein-goal", t.protein, s.proteinGoal);
        setBar("bar-carbs", "bar-carbs-current", "bar-carbs-goal", t.carbs, s.carbsGoal);
        setBar("bar-fat", "bar-fat-current", "bar-fat-goal", t.fat, s.fatGoal);
    }

    function renderFoodSelect() {
        const select = document.querySelector("#add-entry-form select[name=foodId]");
        const foods = loadFoods();
        const current = select.value;
        select.innerHTML = '<option value="">Select a food…</option>';
        for (const f of foods) {
            const opt = document.createElement("option");
            opt.value = f.id;
            opt.textContent = f.name;
            select.appendChild(opt);
        }
        if (foods.some((f) => f.id === current)) select.value = current;

        const hint = document.getElementById("no-foods-hint");
        const form = document.getElementById("add-entry-form");
        const empty = foods.length === 0;
        hint.hidden = !empty;
        form.hidden = empty;
    }

    function renderDay(date) {
        document.getElementById("date-label").textContent = formatHuman(date);

        const list = document.getElementById("entry-list");
        const entries = getDay(date);
        list.innerHTML = "";

        if (entries.length === 0) {
            const empty = document.createElement("li");
            empty.className = "empty";
            empty.textContent = "No entries yet — add one above.";
            list.appendChild(empty);
        } else {
            for (const e of entries) {
                const li = document.createElement("li");
                li.className = "entry";
                li.innerHTML = `
          <span class="entry-main">
            <span class="entry-name"></span>
            <span class="entry-grams"></span>
          </span>
          <span class="entry-macros">
            <span class="kcal"></span>
            <span class="macro">P <span class="p"></span></span>
            <span class="macro">C <span class="c"></span></span>
            <span class="macro">F <span class="f"></span></span>
          </span>
          <button class="delete" aria-label="Delete entry">×</button>
        `;
                li.querySelector(".entry-name").textContent = e.name;
                li.querySelector(".entry-grams").textContent =
                    e.grams != null ? `${round(e.grams)} g` : "";
                li.querySelector(".kcal").textContent = `${round(e.kcal)} kcal`;
                li.querySelector(".p").textContent = `${round(e.protein)}g`;
                li.querySelector(".c").textContent = `${round(e.carbs)}g`;
                li.querySelector(".f").textContent = `${round(e.fat)}g`;
                li.querySelector(".delete").dataset.id = e.id;
                list.appendChild(li);
            }
        }

        const t = totals(entries);
        document.getElementById("total-kcal").textContent = round(t.kcal);
        document.getElementById("total-protein").textContent = round(t.protein);
        document.getElementById("total-carbs").textContent = round(t.carbs);
        document.getElementById("total-fat").textContent = round(t.fat);
        renderGoalBars(entries);
        renderDailyTodo(date)
    }


    function renderSettingsTodos() {
        const container = document.getElementById("todo-list-settings");
        const todos = KCAL.todos.loadTodos()
        if (!todos.length) {
            container.innerHTML = "<p>No todos added yet.</p>";
            return;
        }

        container.innerHTML = todos
            .map((todo) => {
                return `
                <div class="todo-item">
                    <div class="todo-content">
                        <strong>${todo.description}</strong>
                        <div class="todo-days">
                            ${todo.days.join(", ")}
                        </div>
                    </div>

                   <button
                        class="todo-delete-btn"
                        data-id="${todo.id}"
                    >
                        Delete
                    </button>
                    
                </div>
            `;
            })
            .join("");

        container
            .querySelectorAll(".todo-delete-btn")
            .forEach((button) => {
                button.addEventListener("click", () => {
                    removeTodo(button.dataset.id);
                    renderSettingsTodos();
                });
            });
    }

    function renderDailyTodo(day) {
        const container = document.getElementById("todo-list-day");
        const todaysChecked = KCAL.todos.fetchCheckedDay(day)

        const todos = KCAL.todos.fetchTodosByDay(day);
        if (!todos.length) {
            container.innerHTML = "<p>No todos added yet.</p>";
            return;
        }

        container.innerHTML = todos
            .map((todo) => {
                return `
                <div class="todo-item">
                    <div class="todo-content">
                        <strong>${todo.description}</strong>
                        <div class="todo-days">
                            ${todo.days.join(", ")}
                        </div>
                    </div>
                    <input class="todo-checkbox" 
                        ${todaysChecked[todo.id] ? "checked" : ""}
                        type="checkbox"
                        data-day="${day}"
                        data-id="${todo.id}"/>
                </div>
            `;
            })
            .join("");

        container
            .querySelectorAll(".todo-checkbox")
            .forEach((checkbox) => {
                checkbox.addEventListener("change", () => {
                    checkTodo(checkbox.dataset.id, checkbox.dataset.day, checkbox.checked);
                    renderDailyTodo(day);
                });
            });
    }

    function renderFoods() {
        const list = document.getElementById("foods-list");
        const foods = loadFoods();
        list.innerHTML = "";

        if (foods.length === 0) {
            const empty = document.createElement("li");
            empty.className = "empty";
            empty.textContent = "No foods yet — add one above.";
            list.appendChild(empty);
            return;
        }

        for (const f of foods) {
            const li = document.createElement("li");
            li.className = "entry";
            li.innerHTML = `
        <span class="entry-main">
          <span class="entry-name"></span>
          <span class="entry-grams">per 100g</span>
        </span>
        <span class="entry-macros">
          <span class="kcal"></span>
          <span class="macro">P <span class="p"></span></span>
          <span class="macro">C <span class="c"></span></span>
          <span class="macro">F <span class="f"></span></span>
        </span>
        <button class="delete" aria-label="Delete food">×</button>
      `;
            li.querySelector(".entry-name").textContent = f.name;
            li.querySelector(".kcal").textContent = `${round(f.kcalPer100g)} kcal`;
            li.querySelector(".p").textContent = `${round(f.proteinPer100g)}g`;
            li.querySelector(".c").textContent = `${round(f.carbsPer100g)}g`;
            li.querySelector(".f").textContent = `${round(f.fatPer100g)}g`;
            li.querySelector(".delete").dataset.id = f.id;
            list.appendChild(li);
        }
    }

    function renderSettings() {
        const s = loadSettings();
        document.getElementById("set-kcal").value = s.kcalGoal;
        document.getElementById("set-protein").value = s.proteinGoal;
        document.getElementById("set-carbs").value = s.carbsGoal;
        document.getElementById("set-fat").value = s.fatGoal;
    }

    function renderCalendar(yearMonth, selectedDate) {
        const [year, month] = yearMonth.split("-").map(Number);
        const label = new Date(year, month - 1, 1).toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
        });
        document.getElementById("cal-month-label").textContent = label;

        const log = window.KCAL.storage.loadLog();
        const today = window.KCAL.date.todayISO();

        const firstDow = new Date(year, month - 1, 1).getDay(); // 0=Sun
        const offset = (firstDow + 6) % 7; // shift so Mon=0
        const daysInMonth = new Date(year, month, 0).getDate();

        const container = document.getElementById("cal-days");
        container.innerHTML = "";

        // leading empty cells
        for (let i = 0; i < offset; i++) {
            const empty = document.createElement("div");
            empty.className = "cal-cell cal-cell-empty";
            container.appendChild(empty);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            const entries = log[iso] || [];
            const kcal = round(entries.reduce((s, e) => s + e.kcal, 0));

            const cell = document.createElement("div");
            cell.className = "cal-cell";
            if (iso === today) cell.classList.add("cal-cell-today");
            if (iso === selectedDate) cell.classList.add("cal-cell-selected");
            cell.dataset.date = iso;

            const numEl = document.createElement("span");
            numEl.className = "cal-day-num";
            numEl.textContent = d;
            cell.appendChild(numEl);

            if (entries.length > 0) {
                const s = window.KCAL.settings.loadSettings();
                const pct = s.kcalGoal > 0 ? Math.min((kcal / s.kcalGoal) * 100, 100) : 0;
                const over = s.kcalGoal > 0 && kcal > s.kcalGoal;

                const kcalEl = document.createElement("span");
                kcalEl.className = "cal-day-kcal";
                kcalEl.textContent = kcal + " kcal";
                cell.appendChild(kcalEl);

                const track = document.createElement("div");
                track.className = "cal-mini-track";
                const fill = document.createElement("div");
                fill.className = "cal-mini-fill" + (over ? " cal-mini-over" : "");
                fill.style.width = pct + "%";
                track.appendChild(fill);
                cell.appendChild(track);
            }

            container.appendChild(cell);
        }
    }

    function renderCalendarDetail(date) {
        const detail = document.getElementById("cal-detail");
        if (!date) {
            detail.hidden = true;
            return;
        }

        const entries = window.KCAL.storage.getDay(date);
        const s = window.KCAL.settings.loadSettings();
        const t = totals(entries);
        const label = window.KCAL.date.formatHuman(date);

        detail.hidden = false;
        detail.innerHTML = "";

        const title = document.createElement("div");
        title.className = "cal-detail-title";
        title.textContent = label;
        detail.appendChild(title);

        if (entries.length === 0) {
            const empty = document.createElement("p");
            empty.className = "cal-detail-empty";
            empty.textContent = "No entries for this day.";
            detail.appendChild(empty);
            return;
        }

        const bars = [
            {label: "Calories", current: t.kcal, goal: s.kcalGoal, unit: "kcal", cls: ""},
            {label: "Protein", current: t.protein, goal: s.proteinGoal, unit: "g", cls: "goal-bar-protein"},
            {label: "Carbs", current: t.carbs, goal: s.carbsGoal, unit: "g", cls: "goal-bar-carbs"},
            {label: "Fat", current: t.fat, goal: s.fatGoal, unit: "g", cls: "goal-bar-fat"},
        ];

        for (const b of bars) {
            const pct = b.goal > 0 ? Math.min((b.current / b.goal) * 100, 100) : 0;
            const over = b.goal > 0 && b.current > b.goal;

            const row = document.createElement("div");
            row.className = "goal-bar-row";
            row.innerHTML = `
        <div class="goal-bar-labels">
          <span class="goal-bar-name"></span>
          <span class="goal-bar-values"></span>
        </div>
        <div class="goal-bar-track">
          <div class="goal-bar-fill ${b.cls}${over ? " goal-bar-over" : ""}" style="width:${pct}%"></div>
        </div>
      `;
            row.querySelector(".goal-bar-name").textContent = b.label;
            row.querySelector(".goal-bar-values").textContent =
                `${round(b.current)} / ${b.goal} ${b.unit}`;
            detail.appendChild(row);
        }
    }

    function setActiveTab(hash) {
        for (const a of document.querySelectorAll(".tab")) {
            a.classList.toggle("active", a.dataset.tab === hash);
        }
    }

    function showView(name) {
        document.getElementById("view-today").hidden = name !== "today";
        document.getElementById("view-foods").hidden = name !== "foods";
        document.getElementById("view-calendar").hidden = name !== "calendar";
        document.getElementById("view-settings").hidden = name !== "settings";
    }

    window.KCAL.render = {
        renderFoodSelect,
        renderDay,
        renderFoods,
        renderTodos: renderDailyTodo,
        renderSettingsTodos,
        renderSettings,
        renderCalendar,
        renderCalendarDetail,
        setActiveTab,
        showView,
    };
})();
