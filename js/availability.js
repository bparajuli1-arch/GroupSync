// GroupSync - Group Availability

document.addEventListener("DOMContentLoaded", () => {
  const groupId = new URLSearchParams(window.location.search).get("id");

  const form = document.getElementById("availability-form");
  const memberSelect = document.getElementById("member-select");
  const dateInput = document.getElementById("available-date");
  const startInput = document.getElementById("start-time");
  const endInput = document.getElementById("end-time");
  const message = document.getElementById("form-message");
  const successMessage = document.getElementById("success-message");

  const formHeading = document.getElementById("form-heading");
  const saveButton = document.getElementById("save-availability");
  const cancelButton = document.getElementById("cancel-edit");

  let editingId = null;

  const data = loadData();
  const group = data.groups.find((group) => group.id === groupId);

  if (!group) {
    document.getElementById("availability-error").hidden = false;
    return;
  }

  // Get today's date in local time
  function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Format dates for easier reading
  function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Format time using AM and PM
  function formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  // Check whether availability has expired
  function isUpcoming(item) {
    return new Date(`${item.date}T${item.endTime}`) > new Date();
  }

  // Display success feedback
  function showSuccess(text) {
    message.textContent = "";
    message.className = "";

    successMessage.textContent = text;
  }

  // Display error feedback
  function showError(text) {
    successMessage.textContent = "";

    message.textContent = text;
    message.className = "error-message";
  }

  // Clear feedback
  function clearMessages() {
    message.textContent = "";
    message.className = "";
    successMessage.textContent = "";
  }

  // Initialize page
  document.getElementById("availability-content").hidden = false;

  document.getElementById("availability-group-name").textContent = group.name;

  document.getElementById("back-link").href =
    `groups.html?id=${encodeURIComponent(groupId)}`;

  document.getElementById("create-poll-link").href =
    `polls.html?id=${encodeURIComponent(groupId)}`;

  dateInput.min = getToday();

  group.members.forEach((member) => {
    memberSelect.appendChild(new Option(member, member));
  });

  // Clear previous errors when the user changes the form
  form.addEventListener("input", () => {
    clearMessages();
  });

  // Reset form and exit editing mode
  function resetForm() {
    editingId = null;

    form.reset();

    dateInput.min = getToday();

    formHeading.textContent = "Add Availability";
    saveButton.textContent = "+ Add Availability";

    cancelButton.hidden = true;
  }

  // Add or update availability
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    clearMessages();

    const member = memberSelect.value;
    const date = dateInput.value;
    const startTime = startInput.value;
    const endTime = endInput.value;

    const data = loadData();

    const currentGroup = data.groups.find((group) => group.id === groupId);

    if (!currentGroup || !currentGroup.members.includes(member)) {
      showError("Please select a valid group member.");
      return;
    }

    // Prevent missing information
    if (!member || !date || !startTime || !endTime) {
      showError("Please complete all required fields.");
      return;
    }

    // Prevent past dates
    if (date < getToday()) {
      showError("Please select today or a future date.");
      dateInput.focus();
      return;
    }

    // Validate time range
    if (startTime >= endTime) {
      showError("End time must be after start time.");
      endInput.focus();
      return;
    }

    // Prevent expired availability
    if (new Date(`${date}T${endTime}`) <= new Date()) {
      showError("Please enter an availability period that has not ended.");
      endInput.focus();
      return;
    }

    // Prevent duplicate availability
    const duplicate = data.availability.some(
      (item) =>
        item.id !== editingId &&
        item.groupId === groupId &&
        item.member === member &&
        item.date === date &&
        item.startTime === startTime &&
        item.endTime === endTime,
    );

    if (duplicate) {
      showError("This availability already exists.");
      return;
    }

    // Prevent overlapping entries for the same member
    const overlap = data.availability.some(
      (item) =>
        item.id !== editingId &&
        item.groupId === groupId &&
        item.member === member &&
        item.date === date &&
        startTime < item.endTime &&
        endTime > item.startTime,
    );

    if (overlap) {
      showError(
        "This time overlaps with an existing entry. " +
          "Please edit the existing availability.",
      );
      return;
    }

    const wasEditing = editingId !== null;

    if (wasEditing) {
      // Update existing availability
      const item = data.availability.find(
        (item) => item.id === editingId && item.groupId === groupId,
      );

      if (!item) {
        resetForm();
        showError("This availability entry no longer exists.");
        renderAvailability();
        return;
      }

      item.member = member;
      item.date = date;
      item.startTime = startTime;
      item.endTime = endTime;
    } else {
      // Add new availability
      data.availability.push({
        id: crypto.randomUUID(),
        groupId: groupId,
        member: member,
        date: date,
        startTime: startTime,
        endTime: endTime,
      });
    }

    saveData(data);

    resetForm();
    renderAvailability();

    if (wasEditing) {
      showSuccess(`${member}'s availability was updated successfully.`);
    } else {
      showSuccess(`${member}'s availability was added successfully.`);
    }

    memberSelect.focus();
  });

  // Edit availability
  function editAvailability(item) {
    clearMessages();

    editingId = item.id;

    memberSelect.value = item.member;
    dateInput.value = item.date;
    startInput.value = item.startTime;
    endInput.value = item.endTime;

    formHeading.textContent = "Edit Availability";
    saveButton.textContent = "Save Changes";

    cancelButton.hidden = false;

    memberSelect.focus();
  }

  // Cancel editing
  cancelButton.addEventListener("click", () => {
    resetForm();
    clearMessages();

    memberSelect.focus();
  });

  // Remove availability
  function removeAvailability(item) {
    clearMessages();

    if (
      !confirm(
        `Remove ${item.member}'s availability for ` +
          `${formatDate(item.date)}?`,
      )
    ) {
      return;
    }

    const data = loadData();

    data.availability = data.availability.filter(
      (entry) => !(entry.id === item.id && entry.groupId === groupId),
    );

    saveData(data);

    if (editingId === item.id) {
      resetForm();
    }

    renderAvailability();

    showSuccess(`${item.member}'s availability was removed successfully.`);

    memberSelect.focus();
  }

  // Display submitted and pending members
  function renderMemberSummary(entries, members) {
    const container = document.getElementById("member-summary");

    container.replaceChildren();

    const submittedMembers = new Set(
      entries.filter(isUpcoming).map((item) => item.member),
    );

    document.getElementById("submission-count").textContent =
      `${submittedMembers.size} of ${members.length} members ` +
      "have upcoming availability.";

    members.forEach((member) => {
      const submitted = submittedMembers.has(member);

      const status = createElement(
        "span",
        submitted ? "member-status submitted" : "member-status",
        `${member}: ${submitted ? "Submitted" : "Pending"}`,
      );

      container.appendChild(status);
    });
  }

  // Display group availability
  function renderAvailability() {
    const data = loadData();

    const currentGroup = data.groups.find((group) => group.id === groupId);

    if (!currentGroup) {
      document.getElementById("availability-content").hidden = true;
      document.getElementById("availability-error").hidden = false;
      return;
    }

    const container = document.getElementById("availability-list");

    container.replaceChildren();

    // Ignore availability belonging to removed members
    const entries = data.availability
      .filter(
        (item) =>
          item.groupId === groupId &&
          currentGroup.members.includes(item.member),
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime) ||
          a.member.localeCompare(b.member),
      );

    document.getElementById("no-availability").hidden = entries.length !== 0;

    entries.forEach((item) => {
      const row = createElement("tr", "");

      const actions = createElement("td", "");

      // Edit button
      const editButton = createElement(
        "button",
        "availability-edit-btn",
        "Edit",
      );

      editButton.type = "button";

      editButton.setAttribute(
        "aria-label",
        `Edit ${item.member}'s availability on ${formatDate(item.date)} ` +
          `from ${formatTime(item.startTime)} to ${formatTime(item.endTime)}`,
      );

      editButton.addEventListener("click", () => {
        editAvailability(item);
      });

      // Remove button
      const removeButton = createElement(
        "button",
        "availability-delete-btn",
        "Remove",
      );

      removeButton.type = "button";

      removeButton.setAttribute(
        "aria-label",
        `Remove ${item.member}'s availability on ${formatDate(item.date)} ` +
          `from ${formatTime(item.startTime)} to ${formatTime(item.endTime)}`,
      );

      removeButton.addEventListener("click", () => {
        removeAvailability(item);
      });

      actions.append(editButton, removeButton);

      row.append(
        createElement("td", "", item.member),
        createElement("td", "", formatDate(item.date)),
        createElement("td", "", formatTime(item.startTime)),
        createElement("td", "", formatTime(item.endTime)),
        actions,
      );

      container.appendChild(row);
    });

    renderMemberSummary(entries, currentGroup.members);

    renderSuggestions(entries.filter(isUpcoming), currentGroup.members);
  }

  // Calculate suggested meeting times
  function renderSuggestions(entries, groupMembers) {
    const container = document.getElementById("suggestions-list");

    container.replaceChildren();

    const suggestions = [];

    const dates = [...new Set(entries.map((item) => item.date))].sort();

    dates.forEach((date) => {
      const dailyEntries = entries.filter((item) => item.date === date);

      const times = [
        ...new Set(
          dailyEntries.flatMap((item) => [item.startTime, item.endTime]),
        ),
      ].sort();

      for (let i = 0; i < times.length - 1; i++) {
        const start = times[i];
        const end = times[i + 1];

        // Exclude meeting intervals that have already started
        if (new Date(`${date}T${start}`) < new Date()) {
          continue;
        }

        const members = [
          ...new Set(
            dailyEntries
              .filter((item) => item.startTime <= start && item.endTime >= end)
              .map((item) => item.member),
          ),
        ].sort();

        if (members.length >= 2) {
          const previous = suggestions[suggestions.length - 1];

          // Combine adjacent intervals with the same members
          if (
            previous &&
            previous.date === date &&
            previous.end === start &&
            previous.members.length === members.length &&
            previous.members.every((member, index) => member === members[index])
          ) {
            previous.end = end;
          } else {
            suggestions.push({
              date: date,
              start: start,
              end: end,
              members: members,
            });
          }
        }
      }
    });

    // Prioritize meeting times with the most available members
    suggestions.sort(
      (a, b) =>
        b.members.length - a.members.length ||
        a.date.localeCompare(b.date) ||
        a.start.localeCompare(b.start),
    );

    if (suggestions.length === 0) {
      container.appendChild(
        createElement(
          "p",
          "empty-state",
          "No upcoming overlapping availability yet. " +
            "Add more availability to find common meeting times.",
        ),
      );

      return;
    }

    suggestions.forEach((item) => {
      const fullAvailability = item.members.length === groupMembers.length;

      const card = createElement(
        "article",
        fullAvailability
          ? "suggestion-card full-availability"
          : "suggestion-card",
      );

      const title = createElement("h3", "", formatDate(item.date));

      const time = createElement(
        "p",
        "suggestion-time",
        `${formatTime(item.start)} - ${formatTime(item.end)}`,
      );

      const count = createElement(
        "p",
        "",
        `${item.members.length} of ${groupMembers.length} members available`,
      );

      // Visual comparison of member availability
      const percentage = (item.members.length / groupMembers.length) * 100;

      const progress = createElement("div", "suggestion-progress");

      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-label", "Members available");
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", String(groupMembers.length));
      progress.setAttribute("aria-valuenow", String(item.members.length));

      const bar = createElement("div", "suggestion-progress-bar");

      bar.style.width = `${percentage}%`;

      progress.appendChild(bar);

      const available = createElement(
        "p",
        "",
        `Available: ${item.members.join(", ")}`,
      );

      const missingMembers = groupMembers.filter(
        (member) => !item.members.includes(member),
      );

      const missing = createElement(
        "p",
        "",
        missingMembers.length > 0
          ? `Not confirmed for this time: ${missingMembers.join(", ")}`
          : "All group members are available.",
      );

      card.append(title, time, count, progress, available, missing);

      if (fullAvailability) {
        const label = createElement(
          "p",
          "full-availability-label",
          "Everyone is available!",
        );

        card.appendChild(label);
      }

      container.appendChild(card);
    });
  }

  // Initialize page
  renderAvailability();
});
