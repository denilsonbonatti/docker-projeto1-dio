const STORAGE_KEYS = { theme: "dio-theme", todos: "dio-todos" };

const $ = (selector) => document.querySelector(selector);

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

/* ---------- Tema claro/escuro ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#theme-toggle").textContent = theme === "dark" ? "☀️" : "🌙";
}

function initTheme() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE_KEYS.theme, next);
    applyTheme(next);
  });
}

/* ---------- Menu mobile ---------- */
function initMenu() {
  const nav = $("#nav");
  const button = $("#menu-toggle");

  button.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.tagName === "A") nav.classList.remove("open");
  });
}

/* ---------- Relógio, tempo na página e servidor ---------- */
function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

function initStats() {
  const startedAt = Date.now();

  const tick = () => {
    $("#clock").textContent = new Date().toLocaleTimeString("pt-BR");
    $("#uptime").textContent = formatDuration(Math.floor((Date.now() - startedAt) / 1000));
  };
  tick();
  setInterval(tick, 1000);

  fetch(window.location.href, { method: "HEAD", cache: "no-store" })
    .then((response) => {
      const server = response.headers.get("Server") || "Desconhecido";
      $("#server-info").textContent = server.split(" ")[0];
    })
    .catch(() => {
      $("#server-info").textContent = "Offline";
    });
}

/* ---------- Gerenciador de tarefas ---------- */
const DEFAULT_TODOS = [
  { id: 1, text: "Criar o arquivo compose.yml com o serviço httpd", done: true },
  { id: 2, text: "Mapear a pasta ./website no volume do Apache", done: true },
  { id: 3, text: "Subir o projeto para o GitHub", done: false },
];

const todoState = { items: [], filter: "all" };

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.todos));
    return Array.isArray(saved) ? saved : DEFAULT_TODOS;
  } catch {
    return DEFAULT_TODOS;
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todoState.items));
}

function filterTodos(items, filter) {
  if (filter === "active") return items.filter((item) => !item.done);
  if (filter === "done") return items.filter((item) => item.done);
  return items;
}

function createTodoElement(item) {
  const li = document.createElement("li");
  li.className = `todo-item${item.done ? " done" : ""}`;
  li.dataset.id = item.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = item.done;
  checkbox.setAttribute("aria-label", "Marcar como concluída");

  const text = document.createElement("span");
  text.className = "text";
  text.textContent = item.text;

  const remove = document.createElement("button");
  remove.className = "delete";
  remove.textContent = "✕";
  remove.setAttribute("aria-label", "Remover tarefa");

  li.append(checkbox, text, remove);
  return li;
}

function renderTodos() {
  const list = $("#todo-list");
  const visible = filterTodos(todoState.items, todoState.filter);
  list.replaceChildren(...visible.map(createTodoElement));

  const total = todoState.items.length;
  const done = todoState.items.filter((item) => item.done).length;
  const pending = total - done;

  $("#todo-counter").textContent = `${pending} ${pending === 1 ? "pendente" : "pendentes"} · ${done}/${total} concluídas`;
  $("#progress-bar").style.width = total ? `${(done / total) * 100}%` : "0%";
  $("#todo-empty").classList.toggle("show", visible.length === 0);
}

function updateTodos(nextItems) {
  todoState.items = nextItems;
  saveTodos();
  renderTodos();
}

function initTodos() {
  todoState.items = loadTodos();

  $("#todo-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#todo-input");
    const text = input.value.trim();
    if (!text) return;

    updateTodos([...todoState.items, { id: Date.now(), text, done: false }]);
    input.value = "";
    showToast("Tarefa adicionada ✅");
  });

  $("#todo-list").addEventListener("click", (event) => {
    const li = event.target.closest(".todo-item");
    if (!li) return;
    const id = Number(li.dataset.id);

    if (event.target.matches("input[type='checkbox']")) {
      updateTodos(todoState.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
    } else if (event.target.matches(".delete")) {
      updateTodos(todoState.items.filter((item) => item.id !== id));
      showToast("Tarefa removida");
    }
  });

  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      todoState.filter = button.dataset.filter;
      renderTodos();
    });
  });

  $("#clear-done").addEventListener("click", () => {
    updateTodos(todoState.items.filter((item) => !item.done));
    showToast("Concluídas removidas");
  });

  renderTodos();
}

/* ---------- Copiar comandos ---------- */
function initCopyButtons() {
  document.querySelectorAll(".copy").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        showToast("Comando copiado 📋");
      } catch {
        showToast("Não foi possível copiar");
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initStats();
  initTodos();
  initCopyButtons();
});
