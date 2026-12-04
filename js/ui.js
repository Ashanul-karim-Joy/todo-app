// ui.js: builds and updates the HTML only. It never gets data itself.

const today = document.querySelector("#today");
const input = document.querySelector("#task-input");
const formError = document.querySelector("#form-error");
const progress = document.querySelector("#progress");
const count = document.querySelector("#count");
const progressBar = document.querySelector("#progress-bar");
const progressFill = document.querySelector("#progress-fill");
const statusBox = document.querySelector("#status");
const list = document.querySelector("#task-list");

// Shows today's date, for example "Friday 4 December"
export function showDate() {
  const options = { weekday: "long", day: "numeric", month: "long" };
  today.textContent = new Date().toLocaleDateString("en-GB", options);
}

// Shows an error under the input. An empty string clears it.
export function showFormError(message) {
  formError.textContent = message;
}

// Loading state: a message and three placeholder rows
export function showLoading() {
  list.innerHTML = "";
  progress.hidden = true;
  statusBox.innerHTML = "";
  statusBox.append(createMessage("Loading your tasks...", "message"));

  for (let i = 0; i < 3; i++) {
    const row = document.createElement("div");
    row.className = "skeleton";
    row.setAttribute("aria-hidden", "true");
    statusBox.append(row);
  }
}

// Error state. onRetry is the function to run on "Try again".
export function showLoadError(onRetry) {
  statusBox.innerHTML = "";

  const box = document.createElement("div");
  box.className = "error-box";

  const text = createMessage(
    "We could not load your tasks. Please check your internet connection and try again.",
    ""
  );

  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.textContent = "Try again";
  button.addEventListener("click", onRetry);

  box.append(text, button);
  statusBox.append(box);
}

// Rebuilds the whole list from the array.
// enterIds: tasks that slide in. changedId: task that was just ticked.
export function renderTasks(tasks, enterIds, changedId) {
  list.innerHTML = "";

  for (const task of tasks) {
    const item = createTaskElement(task);

    if (enterIds.includes(task.id)) {
      item.classList.add("enter");
    }
    if (task.id === changedId) {
      item.classList.add("changed");
    }

    list.append(item);
  }

  updateProgress(tasks);
  updateStatus(tasks);
}

// Keeps keyboard users in place after the list is rebuilt
export function focusCheckbox(id) {
  document.querySelector(`#task-${id}`).focus();
}

// After a delete, focus the next delete button, or the input
export function focusAfterDelete(index) {
  const buttons = list.querySelectorAll(".delete-button");

  if (buttons.length === 0) {
    input.focus();
  } else {
    // Math.min covers the case where the last task was deleted
    buttons[Math.min(index, buttons.length - 1)].focus();
  }
}

// Updates the count text and the progress bar
function updateProgress(tasks) {
  const done = tasks.filter((task) => task.completed).length;
  const text = `${done} of ${tasks.length} completed`;

  // avoid dividing by zero when there are no tasks
  const percent = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);

  progress.hidden = false;
  count.textContent = text;
  progressFill.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", percent);
  progressBar.setAttribute("aria-valuetext", text);
}

// Shows the empty or "all done" message
function updateStatus(tasks) {
  statusBox.innerHTML = "";

  if (tasks.length === 0) {
    const text = "You're all caught up. Add your first task above.";
    statusBox.append(createMessage(text, "message empty"));
  } else if (tasks.every((task) => task.completed)) {
    statusBox.append(createMessage("All done. Nice work!", "message all-done"));
  }
}

// Builds a paragraph with some text
function createMessage(text, className) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  paragraph.className = className;
  return paragraph;
}

// Builds one <li>: checkbox, title, delete button
function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = task.completed ? "task completed" : "task";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.completed;
  checkbox.dataset.id = task.id;

  // Clicking the label also ticks the checkbox
  const title = document.createElement("label");
  title.className = "task-title";
  title.htmlFor = checkbox.id;
  title.textContent = task.title; // plain text, never HTML

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.textContent = "✕";
  deleteButton.setAttribute("aria-label", `Delete task: ${task.title}`);
  deleteButton.dataset.id = task.id;

  item.append(checkbox, title, deleteButton);
  return item;
}
