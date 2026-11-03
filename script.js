const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const STORAGE = "nutritrack_v1";
const nutrients = [
  ["Calories", "calories", "kcal"], ["Carbohydrates", "carbs", "g"], ["Protein", "protein", "g"], ["Total fat", "fat", "g"], ["Dietary fibre", "fibre", "g"], ["Total sugars", "sugars", "g"], ["Saturated fat", "saturatedFat", "g"], ["Monounsaturated fat", "monounsaturatedFat", "g"], ["Polyunsaturated fat", "polyunsaturatedFat", "g"], ["Cholesterol", "cholesterol", "mg"],
  ["Vitamin A (RAE)", "vitaminA", "mcg"], ["Vitamin B1 (Thiamin)", "vitaminB1", "mg"], ["Vitamin B2 (Riboflavin)", "vitaminB2", "mg"], ["Vitamin B3 (Niacin)", "vitaminB3", "mg"], ["Vitamin B5 (Pantothenic acid)", "vitaminB5", "mg"], ["Vitamin B6", "vitaminB6", "mg"], ["Biotin (B7)", "biotin", "mcg"], ["Folate (B9)", "folate", "mcg"], ["Vitamin B12", "vitaminB12", "mcg"], ["Vitamin C", "vitaminC", "mg"], ["Vitamin D", "vitaminD", "mcg"], ["Vitamin E", "vitaminE", "mg"], ["Vitamin K", "vitaminK", "mcg"], ["Potassium", "potassium", "mg"], ["Magnesium", "magnesium", "mg"],
  ["Sodium", "sodium", "mg"], ["Calcium", "calcium", "mg"], ["Vitamin B12", "vitaminB12", "mcg"], ["Iron", "iron", "mg"], ["Omega-3", "omega3", "g"], ["Phosphorus", "phosphorus", "mg"], ["Zinc", "zinc", "mg"]
];
const microRefs = { potassium: 4700, magnesium: 420, vitaminC: 90, vitaminB6: 1.7, folate: 400, sodium: 2300, calcium: 1000, vitaminB12: 2.4, iron: 18, omega3: 1.6, phosphorus: 700, zinc: 11 };
let foods = [], state = loadState(), selectedFood = null, recipeIngredients = [], charts = {};
function loadState() { try { return JSON.parse(localStorage.getItem(STORAGE)) || { diary: {}, profile: {}, targets: { calories: 2000, protein: 50, carbs: 275, fat: 78 }, burned: {}, recipes: [], customFoods: [], theme: "light" } } catch { return { diary: {}, profile: {}, targets: { calories: 2000, protein: 50, carbs: 275, fat: 78 }, burned: {}, recipes: [], customFoods: [], theme: "light" } } }
function save() { localStorage.setItem(STORAGE, JSON.stringify(state)) }
function dateKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }
function fmt(n, d = 0) { if (n === null || n === undefined || n === "") return "—"; return Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d }) }
function sumItems(items) { let total = {}, seen = {}; nutrients.forEach(([, k]) => { total[k] = 0; seen[k] = 0 }); items.forEach(item => nutrients.forEach(([, k]) => { if (item[k] !== null && item[k] !== undefined && item[k] !== "" && Number.isFinite(Number(item[k]))) { total[k] += Number(item[k]); seen[k]++ } })); nutrients.forEach(([, k]) => { if (!seen[k]) total[k] = null }); return total }
function dayItems(day = dateKey()) { return state.diary[day] || [] }
function calcFood(food, qty, unit) { let grams = Number(qty) || 0; if (unit === "kg") grams *= 1000; else if (unit === "piece") grams *= 100; return Object.fromEntries(nutrients.map(([, k]) => [k, food[k] === null || food[k] === undefined ? null : Number(food[k]) * grams / 100])) }
function allFoods() { return [...foods, ...(state.customFoods || [])] }
function toast(msg) { let el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600) }
function setTheme(theme) { state.theme = theme; document.documentElement.dataset.theme = theme; $("#themeToggle").textContent = theme === "dark" ? "☀" : "☾"; save() }
function showView(name) { $$(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`)); $$(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.view === name)); $("#breadcrumbTitle").textContent = ({ dashboard: "Overview", diary: "Food diary", foods: "Food database", analysis: "Nutrient analysis", history: "7-day history", recipes: "My recipes", profile: "My profile", settings: "Settings" })[name] || "Overview"; $("#sidebar").classList.remove("open"); location.hash = name; if (name === "foods") renderFoods(); if (name === "analysis") renderAnalysis(); if (name === "history") renderHistory(); if (name === "recipes") renderRecipes(); if (name === "diary") renderDiary(); if (name === "profile") populateProfile(); if (name === "settings") populateTargets(); window.scrollTo({ top: 0, behavior: "smooth" }) }

function initNavigation() {
    const sidebar = $("#sidebar");
    const menuButton = $("#menuToggle");

    // Navigation links
    $$(".nav-link").forEach(a => {
        a.addEventListener("click", e => {
            e.preventDefault();
            showView(a.dataset.view);
        });
    });

    // Dashboard and other navigation buttons
    $$("[data-go]").forEach(b => {
        b.addEventListener("click", () => showView(b.dataset.go));
    });

    // Open or close sidebar using hamburger button
    menuButton.addEventListener("click", e => {
        e.stopPropagation();
        sidebar.classList.toggle("open");
    });

    // Close sidebar when clicking anywhere outside it
    document.addEventListener("click", e => {
        const isMobile = window.matchMedia("(max-width: 800px)").matches;

        if (!isMobile) return;
        if (!sidebar.classList.contains("open")) return;

        // Do not close when clicking inside sidebar or menu button
        if (sidebar.contains(e.target) || menuButton.contains(e.target)) {
            return;
        }

        sidebar.classList.remove("open");
    });

    // Automatically close mobile sidebar when scrolling the page
// Automatically close sidebar only when scrolling outside it
document.addEventListener("scroll", (e) => {
    const isMobile = window.matchMedia("(max-width: 800px)").matches;

    if (!isMobile) return;

    // Ignore scrolling inside the sidebar
    if (e.target.closest && e.target.closest("#sidebar")) {
        return;
    }

    // Close sidebar when main page scrolls
    sidebar.classList.remove("open");

}, {
    capture: true,
    passive: true
});

    // Close sidebar using Escape key
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            sidebar.classList.remove("open");
        }
    });

    // Theme button
    $("#themeToggle").onclick = () =>
        setTheme(state.theme === "dark" ? "light" : "dark");

    // Profile shortcut
    $("#profileShortcut").onclick = () => showView("profile");
}

function updateClock() { let d = new Date(); $("#liveDate").textContent = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); $("#liveClock").textContent = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); $("#todayLabel").textContent = d.toLocaleDateString("en-IN", { weekday: "long" }); $("#todayFullDate").textContent = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }); $("#year").textContent = d.getFullYear() }
function chartOptions() { return { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#263d2d", padding: 10, cornerRadius: 8 } }, scales: { x: { grid: { display: false }, ticks: { color: getComputedStyle(document.body).getPropertyValue("--muted"), font: { size: 9 } } }, y: { beginAtZero: true, grid: { color: getComputedStyle(document.body).getPropertyValue("--line") }, ticks: { color: getComputedStyle(document.body).getPropertyValue("--muted"), font: { size: 9 } } } } } }
function drawChart(id, type, data, options = {}) { if (!window.Chart) return; let el = $("#" + id); if (!el) return; if (charts[id]) charts[id].destroy(); charts[id] = new Chart(el, { type, data, options: { ...chartOptions(), ...options } }) }
function renderDashboard() { let total = sumItems(dayItems()), t = state.targets; $("#dashCalories").textContent = fmt(total.calories); $("#dashProtein").textContent = fmt(total.protein, 1); $("#dashCarbs").textContent = fmt(total.carbs, 1); $("#dashFat").textContent = fmt(total.fat, 1); $("#calorieBar").style.width = Math.min(100, total.calories / (t.calories || 2000) * 100) + "%"; $("#calorieTargetText").textContent = `${fmt(total.calories / (t.calories || 2000) * 100)}% of target`; $("#proteinBar").style.width = Math.min(100, total.protein / (t.protein || 50) * 100) + "%"; $("#carbsBar").style.width = Math.min(100, total.carbs / (t.carbs || 275) * 100) + "%"; $("#fatBar").style.width = Math.min(100, total.fat / (t.fat || 78) * 100) + "%"; $("#proteinTargetText").textContent = `${fmt(total.protein, 1)} / ${t.protein} g`; $("#macroTotal").textContent = fmt(total.calories); $("#macroProtein").textContent = fmt(total.protein, 1) + " g"; $("#macroCarbs").textContent = fmt(total.carbs, 1) + " g"; $("#macroFat").textContent = fmt(total.fat, 1) + " g"; $("#energyConsumed").textContent = fmt(total.calories); $("#energyTarget").textContent = fmt(t.calories); $("#energyProgress").style.width = Math.min(100, total.calories / (t.calories || 2000) * 100) + "%"; $("#energyRemaining").textContent = total.calories > t.calories ? `${fmt(total.calories - t.calories)} kcal above target` : `${fmt(t.calories - total.calories)} kcal remaining`; let burned = state.burned[dateKey()] || 0; $("#burnedLabel").textContent = `Burned: ${fmt(burned)} kcal`; $("#burnedInput").value = burned || ""; $("#macroChart") && drawChart("macroChart", "doughnut", { labels: ["Protein", "Carbs", "Fat"], datasets: [{ data: [total.protein * 4, total.carbs * 4, total.fat * 9], backgroundColor: ["#4b9566", "#e4b66b", "#7899c9"], borderWidth: 0, hoverOffset: 4 }] }, { cutout: "76%", plugins: { legend: { display: false } } }); let days = last7(); drawChart("weeklyChart", "bar", { labels: days.map(d => new Date(d + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short" })), datasets: [{ data: days.map(d => sumItems(dayItems(d)).calories), backgroundColor: days.map(d => d === dateKey() ? "#347b55" : "#b8d5c0"), borderRadius: 6, maxBarThickness: 28 }] }); let list = $("#dashboardFoodList"); let items = dayItems(); $("#diaryCount").textContent = items.length ? `${items.length} food entries` : "Nothing logged yet"; list.innerHTML = items.slice(-5).reverse().map(i => `<div class="compact-food-row"><div class="food-avatar">${foodEmoji(i.category)}</div><div><strong>${esc(i.name)}</strong><small>${fmt(i.quantity, 1)} ${esc(i.unit)} · ${esc(i.meal)}</small></div><b>${fmt(i.calories)} kcal</b></div>`).join("") || `<div class="empty-state small-empty"><span>＋</span><p>Your meals will appear here.</p></div>` }
function last7() { let a = []; for (let i = 6; i >= 0; i--) { let d = new Date(); d.setDate(d.getDate() - i); a.push(dateKey(d)) } return a }
function foodEmoji(cat) { return ({ Fruits: "🍎", Vegetables: "🥦", Grains: "🌾", Pulses: "🫘", Dairy: "🥛", "Eggs & meat": "🍳", "Nuts & seeds": "🥜", "Indian meals": "🍛", Snacks: "🥙", Sweets: "🍮", Beverages: "☕", Pantry: "🫒" })[cat] || "🥗" }
function renderDiary() { let day = $("#diaryDate").value || dateKey(); let items = dayItems(day), total = sumItems(items); $("#diaryCalories").textContent = fmt(total.calories); $("#diaryProtein").textContent = fmt(total.protein, 1); $("#diaryCarbs").textContent = fmt(total.carbs, 1); $("#diaryFat").textContent = fmt(total.fat, 1); $("#mealSections").innerHTML = ["Breakfast", "Lunch", "Dinner", "Snacks"].map(meal => { let list = items.map((x, i) => ({ ...x, _index: i })).filter(x => x.meal === meal); return `<div class="meal-section"><div class="meal-title"><h3>${meal}</h3><span>${list.length} items · ${fmt(list.reduce((s, x) => s + x.calories, 0))} kcal</span></div>${list.map(x => `<div class="meal-food"><div class="food-avatar">${foodEmoji(x.category)}</div><div class="meal-food-info"><strong>${esc(x.name)}</strong><small>${fmt(x.quantity, 1)} ${esc(x.unit)} · ${esc(x.preparation || "")}</small></div><div class="meal-food-nutrition"><strong>${fmt(x.calories)} kcal</strong><small>P ${fmt(x.protein, 1)}g · C ${fmt(x.carbs, 1)}g · F ${fmt(x.fat, 1)}g</small></div><button class="remove-food" data-remove="${x._index}" aria-label="Remove ${esc(x.name)}">×</button></div>`).join("") || `<div class="empty-state small-empty"><p>No ${meal.toLowerCase()} entries yet.</p></div>`}</div>` }).join(""); $$("[data-remove]").forEach(b => b.onclick = () => { items.splice(Number(b.dataset.remove), 1); state.diary[day] = items; save(); renderDiary(); renderDashboard(); toast("Food removed from diary") }); $("#nutrientTotals").innerHTML = nutrients.map(([label, key, unit]) => `<tr><td>${label}</td><td>${fmt(total[key], key === "calories" ? 0 : 2)}</td><td>${unit}</td></tr>`).join(""); }
function searchFoods(q) { return allFoods().filter(f => (f.name + " " + f.category + " " + f.preparation + " " + f.description).toLowerCase().includes(q.toLowerCase())).slice(0, 12) }
function setupFoodSearch() { let input = $("#foodSearch"), results = $("#searchResults"); input.addEventListener("input", () => { let q = input.value.trim(); if (!q) { results.classList.add("hidden"); return } let matches = searchFoods(q); results.innerHTML = matches.map((f, i) => `<button class="search-result" data-result="${i}"><span><strong>${esc(f.name)}</strong><small>${esc(f.category)} · ${esc(f.preparation)} · per 100 g</small></span><b>${fmt(f.calories)} kcal</b></button>`).join("") || `<div class="search-result">No match. Try another spelling or create a custom food.</div>`; results.classList.remove("hidden"); $$("[data-result]", results).forEach(b => b.onclick = () => { selectedFood = matches[Number(b.dataset.result)]; input.value = selectedFood.name; results.classList.add("hidden"); $("#addFoodBtn").disabled = false; $("#selectedFoodHint").textContent = `${selectedFood.name}: ${selectedFood.description} Approx. ${fmt(selectedFood.calories)} kcal per 100 g.` }) }); document.addEventListener("click", e => { if (!e.target.closest(".food-search-field")) results.classList.add("hidden") }); $("#addFoodBtn").onclick = () => { if (!selectedFood) return; let qty = Number($("#foodQty").value), unit = $("#foodUnit").value; if (!qty || qty <= 0) { toast("Enter a valid quantity"); return } let gram = unit === "kg" ? qty * 1000 : unit === "piece" ? qty * 100 : qty; let calc = calcFood(selectedFood, qty, unit); let day = $("#diaryDate").value || dateKey(); state.diary[day] ??= []; state.diary[day].push({ ...calc, id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), name: selectedFood.name, category: selectedFood.category, preparation: selectedFood.preparation, quantity: qty, unit: unit === "piece" ? "piece" : unit, grams: gram, meal: $("#mealType").value }); save(); selectedFood = null; $("#foodSearch").value = ""; $("#foodQty").value = 100; $("#addFoodBtn").disabled = true; $("#selectedFoodHint").textContent = "Food added. Search for another item to continue."; renderDiary(); renderDashboard(); toast("Added to your food diary") } }
function renderFoods() { let cats = ["All", ...new Set(allFoods().map(f => f.category))]; let filter = $("#categoryFilter").value || "All"; $("#categoryFilter").innerHTML = cats.map(c => `<option ${c === filter ? "selected" : ""}>${esc(c)}</option>`).join(""); $("#categoryChips").innerHTML = cats.map(c => `<button class="chip ${c === filter ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join(""); $$("[data-cat]").forEach(b => b.onclick = () => { $("#categoryFilter").value = b.dataset.cat; renderFoods() }); let q = $("#databaseSearch").value.toLowerCase(), prep = $("#prepFilter").value; let found = allFoods().filter(f => (filter === "All" || f.category === filter) && (prep === "All" || f.preparation === prep) && (`${f.name} ${f.description} ${f.category}`).toLowerCase().includes(q)); $("#foodCount").textContent = `${found.length} foods shown · ${allFoods().length} in your database`; $("#foodGrid").innerHTML = found.map((f, i) => `<article class="food-card"><div class="food-card-art">${foodEmoji(f.category)}</div><div class="food-card-body"><h3>${esc(f.name)}</h3><p>${esc(f.description)}</p><div class="food-card-meta"><span>${esc(f.category)} · ${esc(f.preparation)}</span><strong>${fmt(f.calories)} kcal</strong></div><div class="food-card-actions"><button class="btn btn-outline btn-small" data-detail="${i}">Nutrition details</button><button class="btn btn-small" data-quick="${i}">＋ Add</button></div></div></article>`).join("") || `<div class="empty-state">No foods found. Try a broader search or create a custom food.</div>`; $$("[data-detail]").forEach(b => b.onclick = () => showFoodDetail(found[Number(b.dataset.detail)])); $$("[data-quick]").forEach(b => b.onclick = () => { let f = found[Number(b.dataset.quick)]; selectedFood = f; showView("diary"); $("#foodSearch").value = f.name; $("#addFoodBtn").disabled = false; $("#selectedFoodHint").textContent = `${f.name} selected. Enter a quantity and add it.` }) }
function showFoodDetail(f) { let c = $("#foodModalContent"); c.innerHTML = `<div class="food-detail-title">${foodEmoji(f.category)} ${esc(f.name)}</div><p class="food-detail-desc">${esc(f.description)}</p><div class="food-detail-stats"><div class="food-detail-stat"><strong>${fmt(f.calories)}</strong><span>Calories · kcal</span></div><div class="food-detail-stat"><strong>${fmt(f.protein, 1)} g</strong><span>Protein</span></div><div class="food-detail-stat"><strong>${fmt(f.carbs, 1)} g</strong><span>Carbohydrates</span></div><div class="food-detail-stat"><strong>${fmt(f.fat, 1)} g</strong><span>Total fat</span></div><div class="food-detail-stat"><strong>${fmt(f.fibre, 1)} g</strong><span>Fibre</span></div><div class="food-detail-stat"><strong>${esc(f.preparation)}</strong><span>Preparation</span></div></div><h3 style="font:700 13px Manrope">Full nutrient profile per 100 g</h3><div class="table-scroll"><table class="nutrient-table"><tbody>${nutrients.map(([label, key, unit]) => `<tr><td>${label}</td><td>${f[key] === undefined ? "Not available" : fmt(f[key], 2)}</td><td>${unit}</td></tr>`).join("")}</tbody></table></div><p class="footnote">${esc(f.sourceNote || "Custom food value.")} Nutrients not included in this starter dataset are not assumed to be zero.</p>`; $("#foodModal").showModal() }
function renderAnalysis() { let total = sumItems(dayItems()); $("#analysisCalories").innerHTML = `${fmt(total.calories)} <small>kcal</small>`; $("#analysisFoodCount").textContent = `${dayItems().length} food entries recorded today`; let macros = [["Protein", total.protein, "g", 50], ["Carbohydrates", total.carbs, "g", 275], ["Fat", total.fat, "g", 78], ["Fibre", total.fibre, "g", 28], ["Potassium", total.potassium, "mg", 4700], ["Calcium", total.calcium, "mg", 1000]]; $("#analysisCards").innerHTML = macros.map(([n, v, u, t]) => `<div class="analysis-card"><span>${n}</span><strong>${fmt(v, 1)} ${u}</strong><small>${fmt(v / t * 100)}% of general reference</small><div class="analysis-progress"><i style="width:${Math.min(100, v / t * 100)}%"></i></div></div>`).join(""); $("#microTable").innerHTML = nutrients.filter(([, k]) => microRefs[k]).map(([name, key, unit]) => `<tr><td>${name}</td><td>${fmt(total[key], 2)} ${unit}</td><td>${fmt(microRefs[key])} ${unit}</td></tr>`).join(""); drawChart("analysisMacroChart", "doughnut", { labels: ["Protein", "Carbs", "Fat"], datasets: [{ data: [total.protein * 4, total.carbs * 4, total.fat * 9], backgroundColor: ["#c8e5a5", "#e4b66b", "#91b4d6"], borderWidth: 0 }] }, { cutout: "72%", plugins: { legend: { display: false } } }) }
function renderHistory() { let days = last7(); drawChart("historyChart", "line", { labels: days.map(d => new Date(d + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })), datasets: [{ label: "Calories", data: days.map(d => sumItems(dayItems(d)).calories), borderColor: "#347b55", backgroundColor: "rgba(52,123,85,.12)", fill: true, tension: .35, pointRadius: 4, pointBackgroundColor: "#347b55" }] }); $("#historyList").innerHTML = days.slice().reverse().map(d => { let total = sumItems(dayItems(d)); return `<div class="history-day"><strong>${new Date(d + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</strong><span>${dayItems(d).length} food entries</span><b>${fmt(total.calories)} kcal</b></div>` }).join("") }
function populateProfile() { let p = state.profile; $("#pName").value = p.name || ""; $("#pAge").value = p.age || ""; $("#pGender").value = p.gender || ""; $("#pWeight").value = p.weight || ""; $("#pHeight").value = p.height || ""; $("#pActivity").value = p.activity || ""; $("#pGoal").value = p.goal || ""; $("#pDiet").value = p.diet || ""; $("#pAllergies").value = p.allergies || ""; $("#pWater").value = p.water || ""; $("#pCalories").value = p.calories || ""; renderBMI() }
function renderBMI() { let w = Number($("#pWeight").value), h = Number($("#pHeight").value) / 100; $("#bmiResult").textContent = w > 0 && h > 0 ? `Estimated BMI: ${(w / (h * h)).toFixed(1)} — a screening indicator only.` : "No profile measurements added." }
function setupProfile() { $("#profileForm").onsubmit = e => { e.preventDefault(); let val = id => $("#" + id).value; state.profile = { name: val("pName"), age: val("pAge"), gender: val("pGender"), weight: val("pWeight"), height: val("pHeight"), activity: val("pActivity"), goal: val("pGoal"), diet: val("pDiet"), allergies: val("pAllergies"), water: val("pWater"), calories: val("pCalories") }; if (state.profile.calories) state.targets.calories = Number(state.profile.calories); save(); renderDashboard(); renderBMI(); toast("Profile saved on this device") };["pWeight", "pHeight"].forEach(id => $("#" + id).addEventListener("input", renderBMI)); $("#clearProfile").onclick = () => { if (confirm("Clear optional profile information?")) { state.profile = {}; save(); populateProfile(); toast("Profile cleared") } } }
function populateTargets() { for (let k of ["calories", "protein", "carbs", "fat"]) $("#t" + k[0].toUpperCase() + k.slice(1)).value = state.targets[k] }
function setupSettings() { $("#targetsForm").onsubmit = e => { e.preventDefault(); for (let k of ["calories", "protein", "carbs", "fat"]) state.targets[k] = Number($("#t" + k[0].toUpperCase() + k.slice(1)).value) || state.targets[k]; save(); renderDashboard(); toast("Daily targets updated") }; $$("[data-theme]").forEach(b => b.onclick = () => setTheme(b.dataset.theme)); $("#backupData").onclick = () => download("nutritrack-backup.json", JSON.stringify(state, null, 2), "application/json"); $("#restoreData").onchange = async e => { let f = e.target.files[0]; if (!f) return; try { let data = JSON.parse(await f.text()); if (!data.diary || !data.targets) throw Error(); state = { ...state, ...data }; save(); location.reload() } catch { toast("That backup file could not be read") } }; $("#clearDiary").onclick = () => { if (confirm("Delete all food diary entries, burned calories and saved recipes from this browser? This cannot be undone.")) { state.diary = {}; state.burned = {}; state.recipes = []; save(); renderDashboard(); renderDiary(); renderHistory(); renderRecipes(); toast("Diary data cleared") } } }
function download(name, data, type) { let a = document.createElement("a"), url = URL.createObjectURL(new Blob([data], { type })); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url) }
function setupCustomFood() { let fields = [["calories", "Calories (kcal)"], ["carbs", "Carbs (g)"], ["protein", "Protein (g)"], ["fat", "Fat (g)"], ["fibre", "Fibre (g)"], ["sugars", "Sugars (g)"], ["saturatedFat", "Saturated fat (g)"], ["monounsaturatedFat", "Monounsaturated fat (g)"], ["polyunsaturatedFat", "Polyunsaturated fat (g)"], ["cholesterol", "Cholesterol (mg)"], ["vitaminA", "Vitamin A (mcg)"], ["vitaminB1", "Vitamin B1 (mg)"], ["vitaminB2", "Vitamin B2 (mg)"], ["vitaminB3", "Vitamin B3 (mg)"], ["vitaminB5", "Vitamin B5 (mg)"], ["vitaminB6", "Vitamin B6 (mg)"], ["biotin", "Biotin B7 (mcg)"], ["folate", "Folate B9 (mcg)"], ["vitaminB12", "Vitamin B12 (mcg)"], ["vitaminC", "Vitamin C (mg)"], ["vitaminD", "Vitamin D (mcg)"], ["vitaminE", "Vitamin E (mg)"], ["vitaminK", "Vitamin K (mcg)"], ["potassium", "Potassium (mg)"], ["magnesium", "Magnesium (mg)"], ["sodium", "Sodium (mg)"], ["calcium", "Calcium (mg)"], ["iron", "Iron (mg)"], ["omega3", "Omega-3 (g)"], ["phosphorus", "Phosphorus (mg)"], ["zinc", "Zinc (mg)"]]; $("#customNutrientFields").innerHTML = fields.map(([k, l]) => `<label>${l}<input type="number" min="0" step="any" name="${k}" value="0"></label>`).join(""); $("#openCustomFood").onclick = () => $("#customFoodModal").showModal(); $("#customFoodForm").onsubmit = e => { e.preventDefault(); let fd = new FormData(e.target), f = { name: fd.get("name"), category: fd.get("category"), preparation: fd.get("preparation"), description: "User-created food. Nutrient values entered by the user per 100 g.", serving: 100, unit: "g", sourceNote: "User-entered values; check against the product label or recipe." }; fields.forEach(([k]) => { let raw = fd.get(k); f[k] = raw === "" ? null : Number(raw) }); state.customFoods.push(f); save(); $("#customFoodModal").close(); e.target.reset(); renderFoods(); toast("Custom food saved") } }
function setupRecipe() { let dl = $("#foodOptions"); dl.innerHTML = allFoods().map(f => `<option value="${esc(f.name)}">`).join(""); $("#addIngredient").onclick = () => { let f = allFoods().find(x => x.name.toLowerCase() === $("#recipeFoodSearch").value.trim().toLowerCase()); let q = Number($("#recipeQty").value); if (!f || q <= 0) { toast("Choose a food from the database and enter quantity"); return } recipeIngredients.push({ food: f, grams: q }); $("#recipeFoodSearch").value = ""; renderRecipeIngredients() }; function renderRecipeIngredients() { $("#recipeIngredients").innerHTML = recipeIngredients.map((x, i) => `<div class="ingredient-row"><span>${esc(x.food.name)} · ${x.grams} g</span><button class="remove-food" data-ing="${i}">×</button></div>`).join("") || `<p class="muted">No ingredients added yet.</p>`; $$("[data-ing]").forEach(b => b.onclick = () => { recipeIngredients.splice(Number(b.dataset.ing), 1); renderRecipeIngredients() }) } $("#saveRecipe").onclick = () => { let name = $("#recipeName").value.trim(), servings = Math.max(1, Number($("#recipeServings").value) || 1); if (!name || !recipeIngredients.length) { toast("Add a recipe name and at least one ingredient"); return } let total = {}; nutrients.forEach(([, k]) => total[k] = 0); recipeIngredients.forEach(x => { let c = calcFood(x.food, x.grams, "g"); nutrients.forEach(([, k]) => total[k] += c[k]) }); let recipe = { name, servings, ingredients: recipeIngredients.map(x => ({ name: x.food.name, grams: x.grams })), perServing: Object.fromEntries(nutrients.map(([, k]) => [k, total[k] / servings])) }; state.recipes.push(recipe); save(); recipeIngredients = []; $("#recipeName").value = ""; renderRecipeIngredients(); renderRecipes(); $("#recipeResult").textContent = `Saved ${name}: ${fmt(recipe.perServing.calories)} kcal per serving (estimated).`; toast("Recipe saved") } }
function renderRecipes() { $("#savedRecipes").innerHTML = state.recipes.map((r, i) => `<article class="saved-recipe"><h3>${esc(r.name)}</h3><p>${r.ingredients.map(x => `${esc(x.name)} ${x.grams}g`).join(" · ")}</p><strong>${fmt(r.perServing.calories)} kcal / serving</strong> <button class="remove-food" data-recipe="${i}">Delete</button></article>`).join("") || `<div class="empty-state">Your saved recipes will appear here.</div>`; $$("[data-recipe]").forEach(b => b.onclick = () => { state.recipes.splice(Number(b.dataset.recipe), 1); save(); renderRecipes() }) }
function setupExport() { $("#exportCsv").onclick = () => { let day = $("#diaryDate").value || dateKey(), items = dayItems(day), total = sumItems(items); let cols = ["Food item", "Quantity", "Meal", ...nutrients.map(x => x[0])]; let rows = items.map(x => [x.name, `${x.quantity} ${x.unit}`, x.meal, ...nutrients.map(([, k]) => x[k])]); rows.push(["TOTAL", "", "", ...nutrients.map(([, k]) => total[k])]); download(`nutritrack-${day}.csv`, "\ufeff" + [cols, ...rows].map(r => r.map(v => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n"), "text/csv;charset=utf-8") } }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) }
async function init() { try { let r = await fetch("data/foods.json"); foods = await r.json() } catch { foods = [] } setTheme(state.theme || "light"); initNavigation(); updateClock(); setInterval(updateClock, 30000); $("#diaryDate").value = dateKey(); $("#diaryDate").onchange = renderDiary; setupFoodSearch(); setupProfile(); setupSettings(); setupCustomFood(); setupRecipe(); setupExport(); $("#databaseSearch").oninput = renderFoods; $("#categoryFilter").onchange = renderFoods; $("#prepFilter").onchange = renderFoods; $("#saveBurned").onclick = () => { state.burned[dateKey()] = Number($("#burnedInput").value) || 0; save(); renderDashboard(); toast("Calories burned saved") }; renderDashboard(); renderDiary(); renderFoods(); let route = location.hash.replace("#", ""); if (["dashboard", "diary", "foods", "analysis", "history", "recipes", "profile", "settings"].includes(route)) showView(route); if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("service-worker.js").catch(() => { }); if (location.protocol === "file:") toast("For PWA/offline support, run with a local server (see README).") }
document.addEventListener("DOMContentLoaded", init);

// ========================================
// BASIC SOURCE CODE ACCESS DETERRENCE
// ========================================



document.addEventListener("keydown", function (e) {
    const key = e.key.toLowerCase();

    // Block F12
    if (key === "f12") {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }

    // Block Ctrl + U (View Source)
    if (e.ctrlKey && key === "u") {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }

    // Block Ctrl + Shift + I (Inspect)
    if (e.ctrlKey && e.shiftKey && key === "i") {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }

    // Block Ctrl + Shift + J (Console)
    if (e.ctrlKey && e.shiftKey && key === "j") {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }

    // Block Ctrl + Shift + C (Element Inspector)
    if (e.ctrlKey && e.shiftKey && key === "c") {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }
}, true);

// ======================================
// DISABLE RIGHT-CLICK ONLY
// KEEP KEYBOARD SHORTCUTS WORKING
// ======================================

document.addEventListener("contextmenu", function (event) {
    event.preventDefault();
});