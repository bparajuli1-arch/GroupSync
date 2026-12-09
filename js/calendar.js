// GroupSync - Meeting Calendar

document.addEventListener("DOMContentLoaded", () => {
  let currentDate = new Date();
  let editingMeetingId = null;

  const calendarGrid = document.getElementById("calendar-grid");
  const currentMonth = document.getElementById("current-month");
  const meetingsList = document.getElementById("calendar-meetings");

  const meetingDialog = document.getElementById("meeting-dialog");
  const meetingForm = document.getElementById("meeting-form");
  const meetingGroup = document.getElementById("meeting-group");

  const titleInput = document.getElementById("meeting-title");
  const dateInput = document.getElementById("meeting-date");
  const timeInput = document.getElementById("meeting-time");
  const locationInput = document.getElementById("meeting-location");

  const dialogTitle = document.getElementById("meeting-dialog-title");
  const saveButton = document.getElementById("save-meeting-btn");
  const addMeetingButton = document.getElementById("add-meeting-btn");

  const successMessage = document.getElementById("success-message");
  const calendarError = document.getElementById("calendar-error");
  const formMessage = document.getElementById("meeting-form-message");

  // Format date as YYYY-MM-DD
  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Convert time to readable format
  function formatTime(time) {
    const [hours, minutes] = time.split(":");

    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";

    return `${hour % 12 || 12}:${minutes} ${period}`;
  }

  // Convert date to readable format
  function readableDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Check whether a meeting is in the past
  function isPastMeeting(meeting) {
    return new Date(`${meeting.date}T${meeting.time}`) < new Date();
  }

  // Display success feedback
  function showSuccess(message) {
    calendarError.textContent = "";
    formMessage.textContent = "";

    successMessage.textContent = message;
  }

  // Display page-level error
  function showPageError(message) {
    successMessage.textContent = "";

    calendarError.textContent = message;
  }

  // Clear feedback
  function clearMessages() {
    successMessage.textContent = "";
    calendarError.textContent = "";
    formMessage.textContent = "";
  }

  // Display calendar
  function renderCalendar() {
    const data = loadData();

    calendarGrid.replaceChildren();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    currentMonth.textContent = currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = formatDate(new Date());

    // Empty cells before the first day
    for (let i = 0; i < firstDay; i++) {
      const emptyCell = createElement("div", "calendar-day empty-day");

      emptyCell.setAttribute("aria-hidden", "true");

      calendarGrid.appendChild(emptyCell);
    }

    // Generate calendar dates
    for (let day = 1; day <= totalDays; day++) {
      const date = formatDate(new Date(year, month, day));

      const dayCell = createElement("div", "calendar-day");

      if (date === today) {
        dayCell.classList.add("today");
        dayCell.setAttribute("aria-current", "date");
      }

      const dayNumber = createElement("span", "day-number", String(day));

      dayNumber.setAttribute(
        "aria-label",
        readableDate(date) + (date === today ? ", Today" : ""),
      );

      dayCell.appendChild(dayNumber);

      // Find meetings scheduled for this date
      const dayMeetings = data.meetings
        .filter((meeting) => meeting.date === date)
        .sort((a, b) => a.time.localeCompare(b.time));

      dayMeetings.forEach((meeting) => {
        const event = createElement(
          "button",
          "calendar-event",
          `${formatTime(meeting.time)} - ${meeting.title}`,
        );

        event.type = "button";

        event.setAttribute(
          "aria-label",
          `Edit ${meeting.title}, ${readableDate(meeting.date)}, ` +
            `${formatTime(meeting.time)}`,
        );

        if (isPastMeeting(meeting)) {
          event.classList.add("past-event");
        }

        event.addEventListener("click", () => {
          editMeeting(meeting.id);
        });

        dayCell.appendChild(event);
      });

      calendarGrid.appendChild(dayCell);
    }

    // Complete the final calendar row
    const remainingCells = (7 - ((firstDay + totalDays) % 7)) % 7;

    for (let i = 0; i < remainingCells; i++) {
      const emptyCell = createElement("div", "calendar-day empty-day");

      emptyCell.setAttribute("aria-hidden", "true");

      calendarGrid.appendChild(emptyCell);
    }
  }

  // Display scheduled meetings
  function renderMeetings() {
    const data = loadData();

    meetingsList.replaceChildren();

    const meetings = [...data.meetings].sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
    );

    const upcoming = meetings.filter((meeting) => !isPastMeeting(meeting));

    const past = meetings.filter(isPastMeeting);

    document.getElementById("meeting-count").textContent =
      `${upcoming.length} upcoming | ${past.length} past meetings`;

    if (meetings.length === 0) {
      meetingsList.appendChild(
        createElement("p", "empty-state", "No meetings scheduled yet."),
      );

      return;
    }

    // Show upcoming meetings first
    const orderedMeetings = [...upcoming, ...past.reverse()];

    orderedMeetings.forEach((meeting) => {
      const group = data.groups.find((group) => group.id === meeting.groupId);

      const date = new Date(`${meeting.date}T00:00:00`);

      const card = createElement("article", "calendar-meeting-card");

      const dateBox = createElement("div", "meeting-date");

      dateBox.setAttribute("aria-hidden", "true");

      const monthLabel = createElement(
        "span",
        "",
        date
          .toLocaleDateString("en-US", {
            month: "short",
          })
          .toUpperCase(),
      );

      const dayLabel = createElement(
        "strong",
        "",
        String(date.getDate()).padStart(2, "0"),
      );

      dateBox.append(monthLabel, dayLabel);

      const info = createElement("div", "meeting-info");

      const title = createElement("h3", "", meeting.title);

      const groupName = createElement(
        "p",
        "",
        `Group: ${group ? group.name : "Unknown Group"}`,
      );

      const meetingTime = createElement(
        "p",
        "",
        `${readableDate(meeting.date)} at ${formatTime(meeting.time)}`,
      );

      const location = createElement("p", "", `Location: ${meeting.location}`);

      const pastMeeting = isPastMeeting(meeting);

      const status = createElement(
        "span",
        pastMeeting ? "meeting-status past" : "meeting-status upcoming",
        pastMeeting ? "Past meeting" : "Upcoming",
      );

      info.append(title, groupName, meetingTime, location, status);

      const actions = createElement("div", "meeting-actions");

      // Edit meeting button
      const editButton = createElement("button", "secondary-btn", "Edit");

      editButton.type = "button";

      editButton.setAttribute("aria-label", `Edit ${meeting.title}`);

      editButton.addEventListener("click", () => {
        editMeeting(meeting.id);
      });

      // Delete meeting button
      const deleteButton = createElement("button", "danger-btn", "Delete");

      deleteButton.type = "button";

      deleteButton.setAttribute("aria-label", `Delete ${meeting.title}`);

      deleteButton.addEventListener("click", () => {
        deleteMeeting(meeting.id);
      });

      actions.append(editButton, deleteButton);

      card.append(dateBox, info, actions);

      meetingsList.appendChild(card);
    });
  }

  // Load available groups into the form
  function populateGroups() {
    const data = loadData();

    meetingGroup.replaceChildren();

    meetingGroup.appendChild(new Option("Choose a group", ""));

    data.groups.forEach((group) => {
      meetingGroup.appendChild(new Option(group.name, group.id));
    });
  }

  // Reset meeting form
  function resetForm() {
    editingMeetingId = null;

    meetingForm.reset();

    formMessage.textContent = "";

    dialogTitle.textContent = "Schedule a Meeting";
    saveButton.textContent = "Save Meeting";

    dateInput.min = formatDate(new Date());
  }

  // Open new meeting form
  addMeetingButton.addEventListener("click", () => {
    clearMessages();

    const data = loadData();

    if (data.groups.length === 0) {
      showPageError("Please create a group before scheduling a meeting.");

      return;
    }

    resetForm();
    populateGroups();

    dateInput.value = formatDate(new Date());

    // Preselect a group when provided through the URL
    const requestedGroupId = new URLSearchParams(window.location.search).get(
      "id",
    );

    if (
      requestedGroupId &&
      data.groups.some((group) => group.id === requestedGroupId)
    ) {
      meetingGroup.value = requestedGroupId;
    }

    meetingDialog.showModal();

    titleInput.focus();
  });

  // Open existing meeting for editing
  function editMeeting(meetingId) {
    clearMessages();

    const data = loadData();

    const meeting = data.meetings.find((meeting) => meeting.id === meetingId);

    if (!meeting) {
      showPageError("This meeting no longer exists.");
      renderCalendar();
      renderMeetings();
      return;
    }

    resetForm();
    populateGroups();

    editingMeetingId = meeting.id;

    dialogTitle.textContent = "Edit Meeting";
    saveButton.textContent = "Save Changes";

    titleInput.value = meeting.title;
    meetingGroup.value = meeting.groupId;
    dateInput.value = meeting.date;
    timeInput.value = meeting.time;
    locationInput.value = meeting.location;

    meetingDialog.showModal();

    titleInput.focus();
  }

  // Cancel meeting form
  document
    .getElementById("cancel-meeting-btn")
    .addEventListener("click", () => {
      meetingDialog.close();
    });

  // Reset the form whenever the dialog closes
  meetingDialog.addEventListener("close", () => {
    resetForm();
  });

  // Clear errors when users edit the form
  meetingForm.addEventListener("input", () => {
    formMessage.textContent = "";
  });

  // Create or update a meeting
  meetingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    formMessage.textContent = "";

    const data = loadData();

    const title = titleInput.value.trim();
    const groupId = meetingGroup.value;
    const date = dateInput.value;
    const time = timeInput.value;
    const location = locationInput.value.trim();

    // Validate required information
    if (!title || !groupId || !date || !time || !location) {
      formMessage.textContent = "Please complete all fields.";
      return;
    }

    // Validate selected group
    if (!data.groups.some((group) => group.id === groupId)) {
      formMessage.textContent = "Please select a valid group.";
      return;
    }

    // Validate meeting date and time
    const meetingDateTime = new Date(`${date}T${time}`);

    if (
      Number.isNaN(meetingDateTime.getTime()) ||
      meetingDateTime <= new Date()
    ) {
      formMessage.textContent = "Please select a future meeting date and time.";

      return;
    }

    // Prevent duplicate meetings
    const duplicate = data.meetings.some(
      (meeting) =>
        meeting.id !== editingMeetingId &&
        meeting.groupId === groupId &&
        meeting.title.trim().toLowerCase() === title.toLowerCase() &&
        meeting.date === date &&
        meeting.time === time,
    );

    if (duplicate) {
      formMessage.textContent =
        "A meeting with this title, group, date, and time already exists.";

      return;
    }

    // Prevent two meetings for the same group at the same time
    const conflict = data.meetings.some(
      (meeting) =>
        meeting.id !== editingMeetingId &&
        meeting.groupId === groupId &&
        meeting.date === date &&
        meeting.time === time,
    );

    if (conflict) {
      formMessage.textContent =
        "This group already has a meeting scheduled at this time.";

      return;
    }

    const wasEditing = editingMeetingId !== null;

    if (wasEditing) {
      // Update existing meeting
      const meeting = data.meetings.find(
        (meeting) => meeting.id === editingMeetingId,
      );

      if (!meeting) {
        formMessage.textContent = "This meeting no longer exists.";

        return;
      }

      meeting.title = title;
      meeting.groupId = groupId;
      meeting.date = date;
      meeting.time = time;
      meeting.location = location;
    } else {
      // Create new meeting
      const newMeeting = {
        id: crypto.randomUUID(),
        groupId: groupId,
        title: title,
        date: date,
        time: time,
        location: location,
      };

      data.meetings.push(newMeeting);
    }

    saveData(data);

    meetingDialog.close();

    resetForm();

    // Display the month containing the saved meeting
    currentDate = new Date(`${date}T00:00:00`);

    renderCalendar();
    renderMeetings();

    showSuccess(
      wasEditing
        ? `Meeting "${title}" was updated successfully.`
        : `Meeting "${title}" was scheduled successfully.`,
    );

    addMeetingButton.focus();
  });

  // Delete meeting
  function deleteMeeting(meetingId) {
    clearMessages();

    const data = loadData();

    const meeting = data.meetings.find((meeting) => meeting.id === meetingId);

    if (!meeting) {
      showPageError("This meeting no longer exists.");
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${meeting.title}"?\n\n` +
        "This action cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    data.meetings = data.meetings.filter((meeting) => meeting.id !== meetingId);

    saveData(data);

    renderCalendar();
    renderMeetings();

    showSuccess(`Meeting "${meeting.title}" was deleted successfully.`);

    addMeetingButton.focus();
  }

  // Previous month
  document.getElementById("prev-month").addEventListener("click", () => {
    currentDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1,
      1,
    );

    renderCalendar();
  });

  // Next month
  document.getElementById("next-month").addEventListener("click", () => {
    currentDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      1,
    );

    renderCalendar();
  });

  // Return to current month
  document.getElementById("today-btn").addEventListener("click", () => {
    currentDate = new Date();

    renderCalendar();
  });

  // Initial display
  renderCalendar();
  renderMeetings();
});
