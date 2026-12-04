// main.js: holds the data and connects api.js with ui.js

import { fetchTasks } from "./api.js";
import {
  showDate,
  showFormError,
  showLoading,
  showLoadError,
  renderTasks,
  focusCheckbox,
  focusAfterDelete,
} from "./ui.js";

let tasks = [];       // all tasks live here, in memory
let isLoaded = false; // becomes true after the API answers

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");

// Draws the current data on the page
function render(enterIds = [], changedId = null) {
  renderTasks(tasks, enterIds, changedId);
}

// Gets the tasks from the API
async function loadTasks() {
  showLoading();

  try {
    tasks = await fetchTasks();
    isLoaded = true;
    showFormError("");
    render(tasks.map((task) => task.id)); // all rows slide in
  } catch (error) {
    console.error(error);       // details for the developer
    showLoadError(retryLoad);   // readable message for the user
  }
}

// Runs when "Try again" is clicked
function retryLoad() {
  input.focus(); // the button is about to disappear
  loadTasks();
}

// Adds a new task at the top
function addTask(title) {
  const newTask = {
    id: Date.now(), // milliseconds, used as a unique id
    title: title,
    completed: false,
  };

  tasks.unshift(newTask); // unshift adds to the start
  render([newTask.id]);
}

// Switches a task between complete and incomplete
function toggleTask(id) {
  const task = tasks.find((task) => task.id === id);
  task.completed = !task.completed;
  render([], id);
  focusCheckbox(id);
}

// Removes a task
function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);
  tasks = tasks.filter((task) => task.id !== id);
  render();
  focusAfterDelete(index);
}

// Form submit: check the input, then add
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const title = input.value.trim(); // remove outer spaces

  if (title === "") {
    showFormError("Please enter a task title.");
    input.focus();
    return;
  }

  // Adding before loading finishes would be overwritten
  if (!isLoaded) {
    showFormError("Your tasks have not loaded yet.");
    return;
  }

  addTask(title);
  input.value = "";
  input.focus();
});

// Clear the error as soon as the user types
input.addEventListener("input", () => {
  showFormError("");
});

// Event delegation: one listener for all checkboxes
list.addEventListener("change", (event) => {
  if (event.target.matches(".task-check")) {
    toggleTask(Number(event.target.dataset.id));
  }
});

// Event delegation: one listener for all delete buttons
list.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-button");

  if (button) {
    deleteTask(Number(button.dataset.id));
  }
});

showDate();
loadTasks();
