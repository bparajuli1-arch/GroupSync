/* Group Tasks JS */

/* Waits until the HTML fully loads before running, then reads the id
from the url to find the group to use */
document.addEventListener("DOMContentLoaded", () => {
  const groupId = new URLSearchParams(window.location.search).get("id");

  /* Gets references to HTML elements in tasks.html*/
  const tasksError = document.getElementById("tasks-error");
  const tasksContent = document.getElementById("tasks-content");
  const taskForm = document.getElementById("task-form");
  const taskTitleInput = document.getElementById("task-title");
  const tasksList = document.getElementById("tasks-list");
  const taskSummary = document.getElementById("task-summary");
  const noTasks = document.getElementById("no-tasks");
  const notification = document.getElementById('task-notification');
  
  let hideTimeout; //used for showNotification

  /* Loads the saved group sync data and then finds the group by its id */
  const data = loadData();
  const group = data.groups?.find((g) => g.id === groupId);

  /* Shows an error if a group doesn't exist
    (Such as when directly accessing the page, instead of through a group.)*/
  if (!groupId || !group) {
    tasksError.hidden = false;
    return;
  }

  tasksContent.hidden = false; //shows the tasks menu otherwise

  /* Function to show a success notification when a task is added or removed */
  function showNotification(message) {
    clearTimeout(hideTimeout);

    notification.textContent = message;
    notification.hidden = false;

    hideTimeout = setTimeout(() => {
    notification.hidden = true; }, 3000); //notification goes away after 3 seconds
  }

  /* Function to render the task list onto the page */
  function renderTasks() {
    const currentData = loadData();
    const groupTasks = currentData.tasks.filter((t) => t.groupId === groupId);

    /* Clears the list before rendering */
    tasksList.innerHTML = "";

    /* Counts completed tasks and updates the 'x of x completed' text*/
    const completedCount = groupTasks.filter((t) => t.completed).length;
    taskSummary.textContent = `${completedCount} of ${groupTasks.length} completed`;

    /* If the group has no tasks, it shows a message saying that. */
    if (groupTasks.length === 0) {
      noTasks.hidden = false;
      return;
    }

    noTasks.hidden = true; //removes the no tasks message when you add a task

    /* Loops through each task and builds each HTML element for the task list */
    groupTasks.forEach((task) => {
      const item = createElement("div", "task-item");
      if (task.completed) {
        item.classList.add("completed");
      }

      /* Label wrapper allows you to click the text or checkboxes */
      const label = document.createElement("label");
      label.className = "task-label";

      /* Task's Checkboxes */
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => toggleTask(task.id)); //toggle task complete status on click

      /* Task's Title */
      const title = createElement("span", "task-title-text", task.title);
      label.append(checkbox, title);

      /* Task's Delete Button */
      const deleteBtn = createElement("button", "danger-btn", "Delete");
      deleteBtn.type = "button";
      deleteBtn.setAttribute("aria-label", `Delete ${task.title}`);
      deleteBtn.addEventListener("click", () => deleteTask(task.id));

      item.append(label, deleteBtn);
      tasksList.appendChild(item);
    });
  }

  /* Function that switches the task's complete state and then saves it */
  function toggleTask(taskId) {
    const currentData = loadData();
    const task = currentData.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      saveData(currentData); //saves data
      renderTasks(); //re renders the list with changes
    }
  }

  /* Function that allows you to remove tasks from the list */
  function deleteTask(taskId) {
    const currentData = loadData();
    currentData.tasks = currentData.tasks.filter((t) => t.id !== taskId);
    saveData(currentData); //saves data
    renderTasks(); //re renders the list with changes
    showNotification('Task succesfully removed.'); //shows confirmation notif
  }
  
  /* Handles adding tasks, listens for when the form is submitted */
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault(); //prevents page refresh on submitting
    const title = taskTitleInput.value.trim();
    if (!title) return; //ignore empty submissions

    /* Adds the task with a random id */
    const currentData = loadData();
    currentData.tasks.push({
      id: crypto.randomUUID(),
      groupId: groupId,
      title: title,
      completed: false,
    });
    saveData(currentData); //saves data
    taskForm.reset(); //clear input area after submission
    renderTasks(); //re renders the list with changes
    showNotification('Task succesfully added.'); //shows confirmation notif
  });

  /* Runs the renders tasks function on page load */
  renderTasks();
});