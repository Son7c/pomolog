const DURATION = 25 * 60;
const KEY = "pomolog_v1";
const $ = (id) => document.getElementById(id);

let state = load();
let left = DURATION;
let timer = null;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { tasks: [], activeId: null }; }
  catch { return { tasks: [], activeId: null }; }
}
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function render() {
  const t = fmt(left);
  $("clock").textContent = t;
  document.title = `${t} pomo log`;
  $("toggle").textContent = timer ? "Pause" : "Start";

  const active = state.tasks.find((x) => x.id === state.activeId);
  $("active").textContent = active ? active.text : "No task selected";

  const list = $("tasks");
  list.innerHTML = "";
  for (const task of state.tasks) {
    const li = document.createElement("li");
    li.className = `${task.id === state.activeId ? "selected" : ""} ${task.done ? "done" : ""}`.trim();
    li.onclick = () => { state.activeId = task.id; save(); render(); };

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = task.done;
    cb.onclick = (e) => { e.stopPropagation(); task.done = cb.checked; save(); render(); };

    const span = document.createElement("span");
    span.textContent = task.text;

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "x";
    del.onclick = (e) => {
      e.stopPropagation();
      state.tasks = state.tasks.filter((x) => x.id !== task.id);
      if (state.activeId === task.id) state.activeId = null;
      save(); render();
    };

    li.append(cb, span, del);
    list.append(li);
  }
}

function stop() {
  clearInterval(timer);
  timer = null;
}

function reset() {
  stop();
  left = DURATION;
  render();
}

function toggle() {
  if (timer) { stop(); return render(); }
  timer = setInterval(() => {
    if (--left <= 0) return reset();
    render();
  }, 1000);
  render();
}

$("toggle").onclick = toggle;
$("reset").onclick = reset;
$("finish").onclick = reset;

$("form").onsubmit = (e) => {
  e.preventDefault();
  const text = $("input").value.trim();
  if (!text) return;
  const task = { id: Date.now(), text, done: false };
  state.tasks.unshift(task);
  if (!state.activeId) state.activeId = task.id;
  $("input").value = "";
  save(); render();
};

document.addEventListener("keydown", (e) => {
  if (document.activeElement === $("input")) return;
  if (e.key === "r" || e.key === "R") reset();
});

render();
