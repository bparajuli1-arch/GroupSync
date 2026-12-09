// Project: GroupSync
// Dashboard and shared application data

const STORAGE_KEY = "groupsync_data";

// Initial demonstration data
const defaultData = {
  groups: [
    {
      id: "group-1",
      name: "Art Project",
      description: "Collaborate on our final art project.",
      members: ["Sarah", "Ava", "Bryn", "John", "Jack"],
    },
    {
      id: "group-2",
      name: "CSCI Assignment",
      description: "Work together on programming assignments.",
      members: ["Sarah", "David", "Aashish"],
    },
    {
      id: "group-3",
      name: "Study Group",
      description: "Prepare for upcoming exams.",
      members: ["Sarah", "Emma", "Alex"],
    },
  ],
  meetings: [
    {
      id: "meeting-1",
      groupId: "group-1",
      title: "Art Project Meeting",
      date: "2026-12-02",
      time: "13:30",
      location: "University Library",
    },
  ],
  tasks: [
    {
      id: "task-1",
      groupId: "group-1",
      title: "Find inspiration",
      completed: true,
    },
    {
      id: "task-2",
      groupId: "group-1",
      title: "Find references",
      completed: true,
    },
    {
      id: "task-3",
      groupId: "group-1",
      title: "Complete rough draft",
      completed: false,
    },
  ],
  availability: [],
  polls: [],
};

// Load saved data
function loadData() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData) {
    return JSON.parse(savedData);
  }

  const data = structuredClone(defaultData);
  saveData(data);
  return data;
}

// Save application data
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Create an element safely
function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

// Get upcoming meetings
function getUpcomingMeetings(data) {
  return data.meetings
    .filter((meeting) => {
      const date = new Date(`${meeting.date}T${meeting.time}`);

      return date >= new Date();
    })
    .sort((a, b) => {
      return new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`);
    });
}

// Update dashboard statistics
function updateStats(data) {
  document.getElementById("group-count").textContent = data.groups.length;

  document.getElementById("meeting-count").textContent =
    getUpcomingMeetings(data).length;

  document.getElementById("task-count").textContent = data.tasks.filter(
    (task) => !task.completed,
  ).length;
}

// Display group cards
function renderGroups(data) {
  const container = document.getElementById("groups-list");
  container.replaceChildren();

  if (data.groups.length === 0) {
    container.appendChild(createElement("p", "empty-state", "No groups yet."));
    return;
  }

  data.groups.forEach((group) => {
    const card = createElement("article", "group-card");

    const icon = createElement(
      "div",
      "group-icon",
      group.name.charAt(0).toUpperCase(),
    );

    icon.setAttribute("aria-hidden", "true");

    const title = createElement("h3", "", group.name);

    const description = createElement(
      "p",
      "",
      group.description || "No description provided.",
    );

    const members = createElement(
      "p",
      "group-members",
      `${group.members.length} members`,
    );

    const actions = createElement("div", "group-actions");

    const link = createElement("a", "primary-btn", "View Group");

    link.href = `groups.html?id=${encodeURIComponent(group.id)}`;
    link.setAttribute("aria-label", `View ${group.name}`);

    actions.appendChild(link);

    card.append(icon, title, description, members, actions);
    container.appendChild(card);
  });
}

// Display upcoming meetings
function renderMeetings(data) {
  const container = document.getElementById("meetings-list");
  container.replaceChildren();

  const meetings = getUpcomingMeetings(data);

  if (meetings.length === 0) {
    container.appendChild(
      createElement("p", "empty-state", "No upcoming meetings scheduled."),
    );
    return;
  }

  meetings.forEach((meeting) => {
    const date = new Date(`${meeting.date}T${meeting.time}`);

    const card = createElement("article", "meeting-card");
    const dateBox = createElement("div", "meeting-date");

    const month = createElement(
      "span",
      "",
      date
        .toLocaleDateString("en-US", {
          month: "short",
        })
        .toUpperCase(),
    );

    const day = createElement("strong", "", date.getDate());

    dateBox.append(month, day);

    const info = createElement("div", "meeting-info");

    const title = createElement("h3", "", meeting.title);

    const time = createElement(
      "p",
      "",
      date.toLocaleString("en-US", {
        weekday: "long",
        hour: "numeric",
        minute: "2-digit",
      }),
    );

    const location = createElement("p", "", `Location: ${meeting.location}`);

    info.append(title, time, location);
    card.append(dateBox, info);
    container.appendChild(card);
  });
}

// Refresh the dashboard
function renderDashboard() {
  const data = loadData();

  updateStats(data);
  renderGroups(data);
  renderMeetings(data);
}

// Initialize group creation
function initializeGroupForm() {
  const dialog = document.getElementById("group-dialog");
  const form = document.getElementById("create-group-form");
  const nameInput = document.getElementById("group-name");
  const successMessage = document.getElementById("success-message");

  // Open the group creation dialog
  document.getElementById("create-group-btn").addEventListener("click", () => {
    successMessage.textContent = "";
    nameInput.setCustomValidity("");
    dialog.showModal();
  });

  // Close the dialog without creating a group
  document.getElementById("cancel-group-btn").addEventListener("click", () => {
    form.reset();
    nameInput.setCustomValidity("");
    dialog.close();
  });

  // Clear validation message when the user edits the name
  nameInput.addEventListener("input", () => {
    nameInput.setCustomValidity("");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();

    // Prevent empty group names
    if (!name) {
      nameInput.setCustomValidity("Please enter a group name.");
      nameInput.reportValidity();
      return;
    }

    const data = loadData();

    // Prevent duplicate group names
    const duplicateGroup = data.groups.some(
      (group) => group.name.trim().toLowerCase() === name.toLowerCase(),
    );

    if (duplicateGroup) {
      nameInput.setCustomValidity("A group with this name already exists.");
      nameInput.reportValidity();
      return;
    }

    const description = document
      .getElementById("group-description")
      .value.trim();

    const members = document
      .getElementById("group-members")
      .value.split(",")
      .map((member) => member.trim())
      .filter((member) => member !== "");

    // Prevent duplicate member names regardless of capitalization
    const uniqueMembers = ["Sarah"];

    members.forEach((member) => {
      const exists = uniqueMembers.some(
        (existingMember) =>
          existingMember.toLowerCase() === member.toLowerCase(),
      );

      if (!exists) {
        uniqueMembers.push(member);
      }
    });

    // Create the new group
    const newGroup = {
      id: crypto.randomUUID(),
      name: name,
      description: description,
      members: uniqueMembers,
    };

    // Save the new group
    data.groups.push(newGroup);
    saveData(data);

    // Reset and close the form
    form.reset();
    nameInput.setCustomValidity("");
    dialog.close();

    // Update the dashboard
    renderDashboard();

    // Provide feedback after successful group creation
    successMessage.textContent = `Group "${name}" created successfully!`;
  });
}

// Start dashboard
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("groups-list")) {
    renderDashboard();
    initializeGroupForm();
  }
});
