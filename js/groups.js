// GroupSync - Group Management

document.addEventListener("DOMContentLoaded", () => {
  const groupSelect = document.getElementById("group-select");
  const groupDetails = document.getElementById("group-details");
  const emptyState = document.getElementById("group-empty");
  const memberDialog = document.getElementById("member-dialog");
  const memberForm = document.getElementById("add-member-form");
  const memberInput = document.getElementById("member-name");
  const successMessage = document.getElementById("success-message");

  let selectedGroupId = new URLSearchParams(window.location.search).get("id");

  // Display success feedback
  function showSuccess(message) {
    successMessage.textContent = message;
  }

  // Clear previous feedback
  function clearSuccess() {
    successMessage.textContent = "";
  }

  // Keep the URL consistent with the selected group
  function updateGroupURL() {
    const url = new URL(window.location.href);

    if (selectedGroupId) {
      url.searchParams.set("id", selectedGroupId);
    } else {
      url.searchParams.delete("id");
    }

    history.replaceState(null, "", url);
  }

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

    updateGroupURL();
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
        member.toLowerCase() === "sarah" ? "You" : "Group member",
      );

      info.append(name, role);
      row.append(avatar, info);

      // Prevent removal of the current demo user
      if (member.toLowerCase() !== "sarah") {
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

    clearSuccess();
    updateGroupURL();
    renderGroup();
  });

  // Open add member dialog
  document.getElementById("add-member-btn").addEventListener("click", () => {
    clearSuccess();
    memberForm.reset();
    memberInput.setCustomValidity("");
    memberDialog.showModal();
  });

  // Cancel adding a member
  document.getElementById("cancel-member-btn").addEventListener("click", () => {
    memberForm.reset();
    memberInput.setCustomValidity("");
    memberDialog.close();
  });

  // Clear validation when the user edits the input
  memberInput.addEventListener("input", () => {
    memberInput.setCustomValidity("");
  });

  // Add new member
  memberForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = memberInput.value.trim();

    // Prevent empty member names
    if (!name) {
      memberInput.setCustomValidity("Please enter a member name.");
      memberInput.reportValidity();
      return;
    }

    const data = loadData();

    const group = data.groups.find((group) => group.id === selectedGroupId);

    if (!group) {
      memberDialog.close();
      populateGroups();
      return;
    }

    // Prevent duplicate member names
    const exists = group.members.some(
      (member) => member.trim().toLowerCase() === name.toLowerCase(),
    );

    if (exists) {
      memberInput.setCustomValidity("This member already exists in the group.");
      memberInput.reportValidity();
      return;
    }

    // Save the new member
    group.members.push(name);
    saveData(data);

    memberForm.reset();
    memberInput.setCustomValidity("");
    memberDialog.close();

    renderGroup();

    // Provide success feedback
    showSuccess(`${name} was successfully added to ${group.name}.`);
  });

  // Remove group member
  function removeMember(member) {
    // Protect the current demo user
    if (member.toLowerCase() === "sarah") {
      return;
    }

    clearSuccess();

    if (!confirm(`Remove ${member} from this group?`)) {
      return;
    }

    const data = loadData();

    const group = data.groups.find((group) => group.id === selectedGroupId);

    if (!group || !group.members.includes(member)) {
      return;
    }

    group.members = group.members.filter((name) => name !== member);

    saveData(data);
    renderGroup();

    // Return keyboard focus to an available control
    document.getElementById("add-member-btn").focus();

    // Provide success feedback
    showSuccess(`${member} was successfully removed from ${group.name}.`);
  }

  // Delete selected group
  document.getElementById("delete-group-btn").addEventListener("click", () => {
    clearSuccess();

    const data = loadData();

    const group = data.groups.find((group) => group.id === selectedGroupId);

    if (!group) {
      return;
    }

    // Confirm the destructive action
    if (
      !confirm(
        `Are you sure you want to delete "${group.name}"?\n\n` +
          "All associated meetings, tasks, availability, and polls " +
          "will also be deleted. This action cannot be undone.",
      )
    ) {
      return;
    }

    const deletedGroupName = group.name;

    // Delete the group
    data.groups = data.groups.filter((group) => group.id !== selectedGroupId);

    // Delete associated meetings
    data.meetings = data.meetings.filter(
      (meeting) => meeting.groupId !== selectedGroupId,
    );

    // Delete associated tasks
    data.tasks = data.tasks.filter((task) => task.groupId !== selectedGroupId);

    // Delete associated availability
    data.availability = data.availability.filter(
      (item) => item.groupId !== selectedGroupId,
    );

    // Delete associated polls
    data.polls = data.polls.filter((poll) => poll.groupId !== selectedGroupId);

    saveData(data);

    selectedGroupId = "";

    populateGroups();

    // Return keyboard focus to the group selector
    groupSelect.focus();

    // Provide success feedback
    showSuccess(`Group "${deletedGroupName}" was successfully deleted.`);
  });

  // Initialize page
  populateGroups();
});
