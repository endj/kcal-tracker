(function () {
    const {todayISO, shiftDay} = window.KCAL.date;
    const {addEntry, removeEntry} = window.KCAL.storage;
    const {downloadJsonFile, validateFoodInput, copyToClipboard} = window.KCAL.data;
    const {addFood, removeFood, getFood, loadFoods} = window.KCAL.foods;
    const {addTodo} = window.KCAL.todos;
    const {saveSettings} = window.KCAL.settings;
    const {
        renderDay,
        renderFoods,
        renderSettingsTodos,
        renderFoodSelect,
        renderSettings,
        renderCalendar,
        renderCalendarDetail,
        setActiveTab,
        showView,
    } = window.KCAL.render;
    const {route, setFallback, startRouter} = window.KCAL.router;

    let currentDate = todayISO();
    let calMonth = todayISO().slice(0, 7); // "YYYY-MM"
    let calSelected = null;

    function readNumber(input, {allowZero = true} = {}) {
        const v = parseFloat(input.value);
        if (Number.isNaN(v)) return null;
        if (v < 0) return null;
        if (!allowZero && v === 0) return null;
        return v;
    }

    function handleFreeFormEntry(e) {
        e.preventDefault();
        const form = e.target;
        const {kcal, carbs, fat, name, protein } = form

        addEntry(currentDate, {
            id: crypto.randomUUID(),
            foodId: null,
            name: name.value,
            grams: null,
            kcal: readNumber(kcal, {allowZero: false}),
            protein: readNumber(protein),
            carbs: readNumber(carbs),
            fat: readNumber(fat),
        });
        form.reset();
        name.focus();
        renderDay(currentDate);
    }

    function handleAddEntry(e) {
        e.preventDefault();
        const form = e.target;
        const foodId = form.elements.foodId.value;
        const grams = readNumber(form.elements.grams, {allowZero: false});
        if (!foodId || grams === null) {
            form.elements.foodId.focus();
            return;
        }
        const food = getFood(foodId);
        if (!food) {
            alert("That food no longer exists.");
            renderFoodSelect();
            return;
        }
        const factor = grams / 100;
        addEntry(currentDate, {
            id: crypto.randomUUID(),
            foodId: food.id,
            name: food.name,
            grams,
            kcal: food.kcalPer100g * factor,
            protein: food.proteinPer100g * factor,
            carbs: food.carbsPer100g * factor,
            fat: food.fatPer100g * factor,
        });
        form.reset();
        renderDay(currentDate);
    }

    function handleEntryListClick(e) {
        const btn = e.target.closest(".delete");
        if (!btn) return;
        removeEntry(currentDate, btn.dataset.id);
        renderDay(currentDate);
    }

    function handleAddFood(e) {
        e.preventDefault();
        const form = e.target;
        const name = form.elements.name.value.trim();
        const kcal = readNumber(form.elements.kcal);
        const protein = readNumber(form.elements.protein);
        const carbs = readNumber(form.elements.carbs);
        const fat = readNumber(form.elements.fat);
        if (!name || kcal === null || protein === null || carbs === null || fat === null) {
            form.elements.name.focus();
            return;
        }
        addFood({
            id: crypto.randomUUID(),
            name,
            kcalPer100g: kcal,
            proteinPer100g: protein,
            carbsPer100g: carbs,
            fatPer100g: fat,
        });
        form.reset();
        form.elements.name.focus();
        renderFoods();
    }

    function handleFoodsListClick(e) {
        const btn = e.target.closest(".delete");
        if (!btn) return;
        removeFood(btn.dataset.id);
        renderFoods();
    }

    function handleSaveSettings(e) {
        e.preventDefault();
        const form = e.target;
        const kcalGoal = readNumber(form.elements.kcalGoal);
        const proteinGoal = readNumber(form.elements.proteinGoal);
        const carbsGoal = readNumber(form.elements.carbsGoal);
        const fatGoal = readNumber(form.elements.fatGoal);
        if (kcalGoal === null || proteinGoal === null || carbsGoal === null || fatGoal === null) return;
        saveSettings({kcalGoal, proteinGoal, carbsGoal, fatGoal});

        const btn = form.querySelector("button[type=submit]");
        const orig = btn.textContent;
        btn.textContent = "Saved!";
        btn.disabled = true;
        setTimeout(() => {
            btn.textContent = orig;
            btn.disabled = false;
        }, 1500);
    }

    function showToday() {
        setActiveTab("#/");
        showView("today");
        renderFoodSelect();
        renderDay(currentDate);
    }

    function showFoods() {
        setActiveTab("#/foods");
        showView("foods");
        renderFoods();
    }

    function showSettings() {
        setActiveTab("#/settings");
        showView("settings");
        renderSettings();
        renderSettingsTodos()
    }

    function shiftMonth(yearMonth, delta) {
        const [y, m] = yearMonth.split("-").map(Number);
        const dt = new Date(y, m - 1 + delta, 1);
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    }

    function showCalendar() {
        setActiveTab("#/calendar");
        showView("calendar");
        renderCalendar(calMonth, calSelected);
        renderCalendarDetail(calSelected);
    }

    function handleCalDayClick(e) {
        const cell = e.target.closest(".cal-cell[data-date]");
        if (!cell) return;
        const date = cell.dataset.date;
        calSelected = calSelected === date ? null : date;
        renderCalendar(calMonth, calSelected);
        renderCalendarDetail(calSelected);
    }

    function handleExportFoodDatabase(e) {
        e.preventDefault();
        const foods = loadFoods();
        if (!foods) return;
        const dateTime = new Date()
            .toISOString()
            .replace(/[:.]/g, "-");
        const fileName = `food-db-${dateTime}.txt`;
        downloadJsonFile(foods, fileName);
    }

    function handleImportFoodDatabase(e) {
        e.preventDefault();
        const textContent = document.getElementById("import-text").value;
        const json = JSON.parse(textContent)
        const foodItems = Array.isArray(json) ? json : [json];
        for (const item of foodItems) {
            addFood({id: crypto.randomUUID(), ...item})
        }
        renderFoods()
        document.getElementById("import-text").value = ""
        document.getElementById("import-food-data").disabled = true
    }

    function getErrorText(errors, exampleValidObject) {
        return `${errors.join("\n")}

Valid Example:
 
${JSON.stringify(exampleValidObject, null, 2)}
 
Or
 
[
  ${JSON.stringify(exampleValidObject, null, 2)}
]
`;
    }

    function handleImportInput(e) {
        const {valid, errors, exampleValidObject, isJson} = validateFoodInput(e.target.value);
        const warnContainer = document.getElementById("import-alert");
        const importButton = document.getElementById("import-food-data")

        const noInput = !e.target.value;
        if (noInput) {
            warnContainer.hidden = true;
            importButton.disabled = true;
            return
        }

        if (!valid) {
            warnContainer.innerText = getErrorText(errors, exampleValidObject)
            warnContainer.hidden = false
            importButton.disabled = true
        } else {
            warnContainer.hidden = true
            importButton.disabled = false
        }
        if (isJson) {
            e.target.value = JSON.stringify(JSON.parse(e.target.value), null, 2)
        }
    }

    async function handleFoodCopy() {
        const food = loadFoods();
        await copyToClipboard(JSON.stringify(food))
    }

    function handleAddTodo() {
        const form = document.getElementById("todo-form");
        const input = document.getElementById("todoInput");

        const description = input.value.trim();

        if (!description) {
            return;
        }

        const checkedDays = Array.from(
            document.querySelectorAll(
                '#days input[type="checkbox"]:checked'
            )
        ).map((checkbox) => checkbox.value);

        const days = checkedDays.length
            ? checkedDays
            : ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

        addTodo({
            description,
            days
        });

        form.reset();

        renderTodos();
    }

    function init() {
        document.getElementById("add-entry-form").addEventListener("submit", handleAddEntry);
        document.getElementById("add-free-form").addEventListener("submit", handleFreeFormEntry);
        document.getElementById("entry-list").addEventListener("click", handleEntryListClick);
        document.getElementById("add-food-form").addEventListener("submit", handleAddFood);
        document.getElementById("foods-list").addEventListener("click", handleFoodsListClick);
        document.getElementById("settings-form").addEventListener("submit", handleSaveSettings);
        document.getElementById("todo-form").addEventListener("submit", handleAddTodo)
        document.getElementById("export-food-database").addEventListener("click", handleExportFoodDatabase);
        document.getElementById("import-food-data").addEventListener("click", handleImportFoodDatabase);
        document.getElementById("copy-food-database").addEventListener("click", handleFoodCopy);
        document.getElementById("cal-days").addEventListener("click", handleCalDayClick);
        document.getElementById("import-text").addEventListener("input", handleImportInput)
        document.getElementById("cal-prev").addEventListener("click", () => {
            calMonth = shiftMonth(calMonth, -1);
            renderCalendar(calMonth, calSelected);
        });
        document.getElementById("cal-next").addEventListener("click", () => {
            calMonth = shiftMonth(calMonth, 1);
            renderCalendar(calMonth, calSelected);
        });

        document.getElementById("prev-day").addEventListener("click", () => {
            currentDate = shiftDay(currentDate, -1);
            renderDay(currentDate);
        });
        document.getElementById("next-day").addEventListener("click", () => {
            currentDate = shiftDay(currentDate, 1);
            renderDay(currentDate);
        });
        document.getElementById("today").addEventListener("click", () => {
            currentDate = todayISO();
            renderDay(currentDate);
        });

        route("#/", showToday);
        route("#/foods", showFoods);
        route("#/calendar", showCalendar);
        route("#/settings", showSettings);
        setFallback(showToday);
        startRouter();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
