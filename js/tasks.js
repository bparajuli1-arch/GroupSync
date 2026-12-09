/*
  GroupSync - Group Tasks
  Supports creating, assigning, editing,
  completing, and deleting tasks.
*/

document.addEventListener("DOMContentLoaded", () => {
  const groupId = new URLSearchParams(window.location.search).get("id");

  const tasksError = document.getElementById("tasks-error");
  const tasksContent = document.getElementById("tasks-content");
  const taskForm = document.getElementById("task-form");
  const taskTitleInput = document.getElementById("task-title");
  const taskAssignee = document.getElementById("task-assignee");
  const taskDeadline = document.getElementById("task-deadline");

  const tasksList = document.getElementById("tasks-list");
  const taskSummary = document.getElementById("task-summary");
  const noTasks = document.getElementById("no-tasks");

  const notification = document.getElementById("task-notification");
  const formMessage = document.getElementById("task-form-message");

  const formHeading = document.getElementById("task-form-heading");
  const saveButton = document.getElementById("save-task-btn");
  const cancelButton = document.getElementById("cancel-task-edit");

  let editingTaskId = null;

  // Load the selected group
  const data = loadData();

  const group = data.groups.find((group) => group.id === groupId);

  // Prevent displaying tasks for an invalid group
  if (!groupId || !group) {
    tasksError.hidden = false;
    tasksContent.hidden = true;
    return;
  }

  tasksContent.hidden = false;

  document.getElementById("tasks-group-name").textContent = group.name;

  document.getElementById("back-link").href =
    `groups.html?id=${encodeURIComponent(groupId)}`;

  // Get today's date in local time
  function getToday() {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Format deadline for display
  function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Display persistent success feedback
  function showNotification(message) {
    formMessage.textContent = "";
    notification.textContent = message;
  }

  // Display inline error feedback
  function showError(message) {
    notification.textContent = "";
    formMessage.textContent = message;
  }

  // Clear previous feedback
  function clearMessages() {
    notification.textContent = "";
    formMessage.textContent = "";
  }

  // Load current group members
  function populateMembers() {
    const currentData = loadData();

    const currentGroup = currentData.groups.find(
      (group) => group.id === groupId,
    );

    taskAssignee.replaceChildren();

    taskAssignee.appendChild(new Option("Unassigned", ""));

    if (!currentGroup) return;

    currentGroup.members.forEach((member) => {
      taskAssignee.appendChild(new Option(member, member));
    });
  }

  // Reset form after saving or cancelling
  function resetForm() {
    editingTaskId = null;

    taskForm.reset();

    populateMembers();

    taskDeadline.min = getToday();

    formHeading.textContent = "Add a Task";

    saveButton.textContent = "+ Add Task";

    cancelButton.hidden = true;

    formMessage.textContent = "";
  }

  // Update the completion progress bar
  function updateProgress(completedCount, totalCount) {
    const percentage = totalCount
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

    document.getElementById("task-progress-fill").style.width =
      `${percentage}%`;

    document.getElementById("task-progress-label").textContent =
      `${percentage}% completed`;

    document
      .getElementById("task-progress")
      .setAttribute("aria-valuenow", String(percentage));

    taskSummary.textContent = `${completedCount} of ${totalCount} completed`;
  }

  // Render the group's tasks
  function renderTasks() {
    const currentData = loadData();

    const currentGroup = currentData.groups.find(
      (group) => group.id === groupId,
    );

    if (!currentGroup) {
      tasksContent.hidden = true;
      tasksError.hidden = false;
      return;
    }

    const groupTasks = currentData.tasks
      .filter((task) => task.groupId === groupId)
      .sort((a, b) => {
        // Incomplete tasks appear first
        const completionOrder =
          Number(Boolean(a.completed)) - Number(Boolean(b.completed));

        if (completionOrder !== 0) {
          return completionOrder;
        }

        // Tasks with earlier deadlines appear first
        return (a.deadline || "9999-12-31").localeCompare(
          b.deadline || "9999-12-31",
        );
      });

    tasksList.replaceChildren();

    const completedCount = groupTasks.filter((task) => task.completed).length;

    updateProgress(completedCount, groupTasks.length);

    noTasks.hidden = groupTasks.length !== 0;

    groupTasks.forEach((task) => {
      const item = createElement("article", "task-item");

      if (task.completed) {
        item.classList.add("completed");
      }

      const taskDetails = createElement("div", "task-details");

      // Checkbox and task title
      const label = document.createElement("label");

      label.className = "task-label";

      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.checked = Boolean(task.completed);
      checkbox.id = `task-check-${task.id}`;

      checkbox.addEventListener("change", () => {
        toggleTask(task.id);
      });

      const title = createElement("span", "task-title-text", task.title);

      label.append(checkbox, title);

      taskDetails.appendChild(label);

      // Additional task information
      const metadata = createElement("div", "task-metadata");

      // Support existing tasks without an assignee
      const validAssignee =
        task.assignee && currentGroup.members.includes(task.assignee);

      const assignee = createElement(
        "p",
        "",
        validAssignee
          ? `Assigned to: ${task.assignee}`
          : "Assigned to: Unassigned",
      );

      metadata.appendChild(assignee);

      // Warn when an assigned member has been removed
      if (task.assignee && !validAssignee) {
        metadata.appendChild(
          createElement(
            "p",
            "removed-member-warning",
            "Previous assignee is no longer in this group.",
          ),
        );
      }

      // Display deadline
      const deadline = createElement(
        "p",
        "",
        task.deadline
          ? `Deadline: ${formatDate(task.deadline)}`
          : "No deadline",
      );

      metadata.appendChild(deadline);

      // Determine task status
      let statusText = "Pending";
      let statusClass = "pending";

      if (task.completed) {
        statusText = "Completed";
        statusClass = "completed-status";
      } else if (task.deadline && task.deadline < getToday()) {
        statusText = "Overdue";
        statusClass = "overdue";
      } else if (task.deadline === getToday()) {
        statusText = "Due Today";
        statusClass = "due-today";
      }

      const status = createElement(
        "span",
        `task-status ${statusClass}`,
        statusText,
      );

      metadata.appendChild(status);

      taskDetails.appendChild(metadata);

      // Task action buttons
      const actions = createElement("div", "task-actions");

      const editButton = createElement("button", "secondary-btn", "Edit");

      editButton.type = "button";

      editButton.setAttribute("aria-label", `Edit ${task.title}`);

      editButton.addEventListener("click", () => {
        editTask(task.id);
      });

      const deleteButton = createElement("button", "danger-btn", "Delete");

      deleteButton.type = "button";

      deleteButton.setAttribute("aria-label", `Delete ${task.title}`);

      deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
      });

      actions.append(editButton, deleteButton);

      item.append(taskDetails, actions);

      tasksList.appendChild(item);
    });
  }

  // Mark a task complete or incomplete
  function toggleTask(taskId) {
    clearMessages();

    const currentData = loadData();

    const task = currentData.tasks.find(
      (task) => task.id === taskId && task.groupId === groupId,
    );

    if (!task) return;

    task.completed = !task.completed;

    saveData(currentData);

    renderTasks();

    showNotification(
      task.completed
        ? `Task "${task.title}" was marked as completed.`
        : `Task "${task.title}" was marked as pending.`,
    );

    // Restore keyboard focus after rendering
    document.getElementById(`task-check-${taskId}`)?.focus();
  }

  // Load an existing task into the form
  function editTask(taskId) {
    clearMessages();

    const currentData = loadData();

    const task = currentData.tasks.find(
      (task) => task.id === taskId && task.groupId === groupId,
    );

    if (!task) {
      showError("This task no longer exists.");
      renderTasks();
      return;
    }

    resetForm();

    editingTaskId = task.id;

    taskTitleInput.value = task.title;

    // Restore assignee only if still in the group
    const assigneeExists = Array.from(taskAssignee.options).some(
      (option) => option.value === task.assignee,
    );

    taskAssignee.value = assigneeExists ? task.assignee : "";

    // Allow an existing overdue deadline to remain
    if (task.deadline && task.deadline < getToday()) {
      taskDeadline.min = task.deadline;
    }

    taskDeadline.value = task.deadline || "";

    formHeading.textContent = "Edit Task";

    saveButton.textContent = "Save Changes";

    cancelButton.hidden = false;

    taskTitleInput.focus();
  }

  // Cancel editing
  cancelButton.addEventListener("click", () => {
    resetForm();
    clearMessages();

    taskTitleInput.focus();
  });

  // Delete a task
  function deleteTask(taskId) {
    clearMessages();

    const currentData = loadData();

    const task = currentData.tasks.find(
      (task) => task.id === taskId && task.groupId === groupId,
    );

    if (!task) return;

    const confirmed = confirm(
      `Delete task "${task.title}"?\n\n` + "This action cannot be undone.",
    );

    if (!confirmed) return;

    currentData.tasks = currentData.tasks.filter(
      (item) => !(item.id === taskId && item.groupId === groupId),
    );

    saveData(currentData);

    if (editingTaskId === taskId) {
      resetForm();
    }

    renderTasks();

    showNotification(`Task "${task.title}" was successfully removed.`);

    taskTitleInput.focus();
  }

  // Clear feedback when editing form fields
  taskForm.addEventListener("input", () => {
    clearMessages();
  });

  // Add or update a task
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    clearMessages();

    const title = taskTitleInput.value.trim();
    const assignee = taskAssignee.value;
    const deadline = taskDeadline.value;

    if (!title) {
      showError("Please enter a task title.");
      taskTitleInput.focus();
      return;
    }

    const currentData = loadData();

    const currentGroup = currentData.groups.find(
      (group) => group.id === groupId,
    );

    if (!currentGroup) {
      showError("This group no longer exists.");
      return;
    }

    // Validate assigned member
    if (assignee && !currentGroup.members.includes(assignee)) {
      showError("Please select a valid group member.");
      return;
    }

    const existingTask = currentData.tasks.find(
      (task) => task.id === editingTaskId && task.groupId === groupId,
    );

    // Prevent new deadlines in the past
    // Existing overdue deadlines may remain unchanged
    if (
      deadline &&
      deadline < getToday() &&
      deadline !== existingTask?.deadline
    ) {
      showError("Please select today or a future deadline.");
      taskDeadline.focus();
      return;
    }

    // Prevent duplicate task titles within the group
    const duplicate = currentData.tasks.some(
      (task) =>
        task.id !== editingTaskId &&
        task.groupId === groupId &&
        task.title.trim().toLowerCase() === title.toLowerCase(),
    );

    if (duplicate) {
      showError("A task with this title already exists.");
      taskTitleInput.focus();
      return;
    }

    const wasEditing = editingTaskId !== null;

    if (wasEditing) {
      if (!existingTask) {
        showError("This task no longer exists.");
        return;
      }

      // Update the existing task
      existingTask.title = title;
      existingTask.assignee = assignee;
      existingTask.deadline = deadline;
    } else {
      // Create a new task
      currentData.tasks.push({
        id: crypto.randomUUID(),
        groupId: groupId,
        title: title,
        assignee: assignee,
        deadline: deadline,
        completed: false,
      });
    }

    saveData(currentData);

    resetForm();

    renderTasks();

    showNotification(
      wasEditing
        ? `Task "${title}" was updated successfully.`
        : `Task "${title}" was added successfully.`,
    );

    taskTitleInput.focus();
  });

  // Initialize page
  resetForm();
  renderTasks();
});
