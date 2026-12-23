(function () {
  "use strict";

  var STORAGE_KEY = "todo.tasks";

  var form = document.getElementById("todo-form");
  var input = document.getElementById("todo-input");
  var list = document.getElementById("todo-list");
  var emptyState = document.getElementById("empty-state");

  var tasks = load();

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (t) {
          return t && typeof t.id === "string" && typeof t.text === "string";
        })
        .map(function (t) {
          return { id: t.id, text: t.text, done: Boolean(t.done) };
        });
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      // Ignore storage errors (e.g. private mode restrictions).
    }
  }

  function uid() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  function addTask(text) {
    var trimmed = text.trim();
    if (!trimmed) return;
    tasks.push({ id: uid(), text: trimmed, done: false });
    save();
    render();
  }

  function toggleTask(id) {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) {
        tasks[i].done = !tasks[i].done;
        save();
        render();
        return;
      }
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) {
      return t.id !== id;
    });
    save();
    render();
  }

  function render() {
    list.innerHTML = "";

    if (tasks.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    for (var i = 0; i < tasks.length; i++) {
      var task = tasks[i];

      var li = document.createElement("li");
      li.className = "todo-item" + (task.done ? " completed" : "");
      li.dataset.id = task.id;

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = task.done;
      checkbox.setAttribute("aria-label", "Mark task complete");

      var span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = task.text;

      var del = document.createElement("button");
      del.type = "button";
      del.className = "btn-delete";
      del.dataset.action = "delete";
      del.textContent = "Delete";
      del.setAttribute("aria-label", "Delete task");

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(del);
      list.appendChild(li);
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    addTask(input.value);
    input.value = "";
    input.focus();
  });

  list.addEventListener("click", function (e) {
    var target = e.target;
    var item = target.closest(".todo-item");
    if (!item) return;
    var id = item.dataset.id;

    if (target.dataset.action === "delete") {
      deleteTask(id);
      return;
    }

    if (target.classList.contains("todo-checkbox")) {
      toggleTask(id);
    }
  });

  render();
})();
