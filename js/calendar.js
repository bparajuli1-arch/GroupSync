document.addEventListener("DOMContentLoaded", () => {
  let currentDate = new Date();

  const calendarGrid = document.getElementById("calendar-grid");
  const currentMonth = document.getElementById("current-month");
  const meetingsList = document.getElementById("calendar-meetings");

  const meetingDialog = document.getElementById("meeting-dialog");
  const meetingForm = document.getElementById("meeting-form");
  const meetingGroup = document.getElementById("meeting-group");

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

  // Display calendar
  function renderCalendar() {
    const data = loadData();

    calendarGrid.innerHTML = "";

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

      dayCell.appendChild(dayNumber);

      // Find meetings scheduled for this date
      const dayMeetings = data.meetings
        .filter((meeting) => meeting.date === date)
        .sort((a, b) => a.time.localeCompare(b.time));

      dayMeetings.forEach((meeting) => {
        const event = createElement(
          "div",
          "calendar-event",
          `${formatTime(meeting.time)} - ${meeting.title}`,
        );

        dayCell.appendChild(event);
      });

      calendarGrid.appendChild(dayCell);
    }

    // Complete the final calendar row
    const remainingCells = (7 - ((firstDay + totalDays) % 7)) % 7;

    for (let i = 0; i < remainingCells; i++) {
      calendarGrid.appendChild(createElement("div", "calendar-day empty-day"));
    }
  }

  // Display scheduled meetings
  function renderMeetings() {
    const data = loadData();

    meetingsList.innerHTML = "";

    const meetings = [...data.meetings].sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
    );

    if (meetings.length === 0) {
      meetingsList.appendChild(
        createElement("p", "empty-state", "No meetings scheduled yet."),
      );

      return;
    }

    meetings.forEach((meeting) => {
      const group = data.groups.find((group) => group.id === meeting.groupId);

      const date = new Date(`${meeting.date}T00:00:00`);

      const card = createElement("div", "calendar-meeting-card");

      const dateBox = createElement("div", "meeting-date");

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
        group ? group.name : "Unknown Group",
      );

      const meetingTime = createElement(
        "p",
        "",
        `${date.toLocaleDateString("en-US")} at ${formatTime(meeting.time)}`,
      );

      const location = createElement("p", "", `Location: ${meeting.location}`);

      info.append(title, groupName, meetingTime, location);

      const deleteButton = createElement("button", "danger-btn", "Delete");

      deleteButton.type = "button";

      deleteButton.setAttribute("aria-label", `Delete ${meeting.title}`);

      deleteButton.addEventListener("click", () => {
        deleteMeeting(meeting.id);
      });

      card.append(dateBox, info, deleteButton);

      meetingsList.appendChild(card);
    });
  }

  // Load available groups into the form
  function populateGroups() {
    const data = loadData();

    meetingGroup.innerHTML = '<option value="">Choose a group</option>';

    data.groups.forEach((group) => {
      const option = document.createElement("option");

      option.value = group.id;
      option.textContent = group.name;

      meetingGroup.appendChild(option);
    });
  }

  // Open meeting form
  document.getElementById("add-meeting-btn").addEventListener("click", () => {
    const data = loadData();

    if (data.groups.length === 0) {
      alert("Please create a group first.");
      return;
    }

    meetingForm.reset();

    populateGroups();

    document.getElementById("meeting-date").value = formatDate(new Date());

    document.getElementById("meeting-date").min = formatDate(new Date());

    meetingDialog.showModal();
  });

  // Close meeting form
  document
    .getElementById("cancel-meeting-btn")
    .addEventListener("click", () => {
      meetingDialog.close();
    });

  // Save new meeting
  meetingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = loadData();

    const title = document.getElementById("meeting-title").value.trim();

    const groupId = meetingGroup.value;

    const date = document.getElementById("meeting-date").value;

    const time = document.getElementById("meeting-time").value;

    const location = document.getElementById("meeting-location").value.trim();

    if (!title || !groupId || !date || !time || !location) {
      alert("Please complete all fields.");
      return;
    }

    if (!data.groups.some((group) => group.id === groupId)) {
      alert("Please select a valid group.");
      return;
    }

    if (new Date(`${date}T${time}`) < new Date()) {
      alert("Please select a future meeting time.");
      return;
    }

    const newMeeting = {
      id: crypto.randomUUID(),
      groupId: groupId,
      title: title,
      date: date,
      time: time,
      location: location,
    };

    data.meetings.push(newMeeting);

    saveData(data);

    meetingDialog.close();

    meetingForm.reset();

    currentDate = new Date(`${date}T00:00:00`);

    renderCalendar();
    renderMeetings();
  });

  // Delete meeting
  function deleteMeeting(meetingId) {
    const confirmed = confirm("Are you sure you want to delete this meeting?");

    if (!confirmed) {
      return;
    }

    const data = loadData();

    data.meetings = data.meetings.filter((meeting) => meeting.id !== meetingId);

    saveData(data);

    renderCalendar();
    renderMeetings();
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
