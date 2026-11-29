// GroupSync - Group Management

document.addEventListener("DOMContentLoaded", () => {
  const groupSelect = document.getElementById("group-select");
  const groupDetails = document.getElementById("group-details");
  const emptyState = document.getElementById("group-empty");
  const memberDialog = document.getElementById("member-dialog");

  let selectedGroupId = new URLSearchParams(window.location.search).get("id");

  // Populate group dropdown
  function populateGroups() {
    const data = loadData();

    groupSelect.replaceChildren();

    const placeholder = new Option("Choose a group", "");
    groupSelect.appendChild(placeholder);

    data.groups.forEach((group) => {
      groupSelect.appendChild(new Option(group.name, group.id));
    });

    if (!data.groups.some((group) => group.id === selectedGroupId)) {
      selectedGroupId = data.groups[0]?.id || "";
    }

    groupSelect.value = selectedGroupId;
    renderGroup();
  }

  // Display selected group
  function renderGroup() {
    const data = loadData();

    const group = data.groups.find((group) => group.id === selectedGroupId);

    if (!group) {
      groupDetails.hidden = true;
      emptyState.hidden = false;
      return;
    }

    groupDetails.hidden = false;
    emptyState.hidden = true;

    document.getElementById("selected-group-name").textContent = group.name;

    document.getElementById("selected-group-description").textContent =
      group.description || "No description provided.";

    document.getElementById("selected-member-count").textContent =
      `${group.members.length} members`;

    // Connect group features
    const groupId = encodeURIComponent(group.id);

    document.getElementById("availability-link").href =
      `availability.html?id=${groupId}`;

    document.getElementById("polls-link").href = `polls.html?id=${groupId}`;

    document.getElementById("tasks-link").href = `tasks.html?id=${groupId}`;

    renderMembers(group);
  }

  // Display group members
  function renderMembers(group) {
    const container = document.getElementById("members-list");

    container.replaceChildren();

    group.members.forEach((member) => {
      const row = createElement("div", "member-row");

      const avatar = createElement(
        "div",
        "member-avatar",
        member.charAt(0).toUpperCase(),
      );

      avatar.setAttribute("aria-hidden", "true");

      const info = createElement("div", "member-info");

      const name = createElement("strong", "", member);

      const role = createElement(
        "p",
        "",
        member === "Sarah" ? "You" : "Group member",
      );

      info.append(name, role);
      row.append(avatar, info);

      if (member !== "Sarah") {
        const removeButton = createElement("button", "danger-btn", "Remove");

        removeButton.type = "button";

        removeButton.setAttribute("aria-label", `Remove ${member}`);

        removeButton.addEventListener("click", () => {
          removeMember(member);
        });

        row.appendChild(removeButton);
      }

      container.appendChild(row);
    });
  }

  // Change selected group
  groupSelect.addEventListener("change", () => {
    selectedGroupId = groupSelect.value;

    const url = new URL(window.location.href);

    if (selectedGroupId) {
      url.searchParams.set("id", selectedGroupId);
    } else {
      url.searchParams.delete("id");
    }

    history.replaceState(null, "", url);

    renderGroup();
  });

  // Open add member dialog
  document.getElementById("add-member-btn").addEventListener("click", () => {
    memberDialog.showModal();
  });

  // Close dialog
  document.getElementById("cancel-member-btn").addEventListener("click", () => {
    memberDialog.close();
  });

  // Add new member
  document
    .getElementById("add-member-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();

      const input = document.getElementById("member-name");
      const name = input.value.trim();

      const data = loadData();

      const group = data.groups.find((group) => group.id === selectedGroupId);

      if (!group || !name) {
        return;
      }

      const exists = group.members.some(
        (member) => member.toLowerCase() === name.toLowerCase(),
      );

      if (exists) {
        alert("This member already exists.");
        return;
      }

      group.members.push(name);

      saveData(data);

      event.target.reset();
      memberDialog.close();

      renderGroup();
    });

  // Remove group member
  function removeMember(member) {
    if (!confirm(`Remove ${member} from this group?`)) {
      return;
    }

    const data = loadData();

    const group = data.groups.find((group) => group.id === selectedGroupId);

    if (!group) {
      return;
    }

    group.members = group.members.filter((name) => name !== member);

    saveData(data);
    renderGroup();
  }

  // Delete selected group
  document.getElementById("delete-group-btn").addEventListener("click", () => {
    if (
      !confirm(
        "Are you sure you want to delete this group and its associated data?",
      )
    ) {
      return;
    }

    const data = loadData();

    data.groups = data.groups.filter((group) => group.id !== selectedGroupId);

    data.meetings = data.meetings.filter(
      (meeting) => meeting.groupId !== selectedGroupId,
    );

    data.tasks = data.tasks.filter((task) => task.groupId !== selectedGroupId);

    data.availability = data.availability.filter(
      (item) => item.groupId !== selectedGroupId,
    );

    data.polls = data.polls.filter((poll) => poll.groupId !== selectedGroupId);

    saveData(data);

    selectedGroupId = "";

    const url = new URL(window.location.href);
    url.searchParams.delete("id");
    history.replaceState(null, "", url);

    populateGroups();
  });

  // Initialize page
  populateGroups();
});
