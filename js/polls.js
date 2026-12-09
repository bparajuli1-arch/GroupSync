/*
  Project: GroupSync
  Feature: Scheduling Polls
*/

document.addEventListener("DOMContentLoaded", () => {
  const groupSelect = document.getElementById("groupSelect");
  const pollsList = document.getElementById("pollsList");
  const createPollBtn = document.getElementById("createPollBtn");
  const pollDialog = document.getElementById("pollDialog");
  const pollForm = document.getElementById("pollForm");
  const pollOptions = document.getElementById("pollOptions");
  const addOptionBtn = document.getElementById("addOptionBtn");
  const cancelPollBtn = document.getElementById("cancelPollBtn");
  const pollQuestion = document.getElementById("pollQuestion");
  const formMessage = document.getElementById("pollFormMessage");
  const successMessage = document.getElementById("success-message");

  let data = loadData();

  if (!data.groups) data.groups = [];
  if (!data.polls) data.polls = [];

  // Remember the selected voter for each poll
  const selectedVoters = new Map();

  const params = new URLSearchParams(window.location.search);
  const requestedGroupId = params.get("id");

  // Display success feedback
  function showSuccess(text) {
    successMessage.textContent = text;
  }

  function clearSuccess() {
    successMessage.textContent = "";
  }

  // Get current group members
  function getMembers(group) {
    return (group.members || [])
      .map((member) => (typeof member === "string" ? member : member.name))
      .filter(Boolean);
  }

  // Get selected group
  function getSelectedGroup() {
    return data.groups.find(
      (group) => String(group.id) === String(groupSelect.value),
    );
  }

  // Format dates for display
  function formatDate(date) {
    return new Date(date).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  // Get current local date and time
  function getLocalDateTime() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  // Keep navigation consistent with the selected group
  function updateGroupURL() {
    const url = new URL(window.location.href);
    const group = getSelectedGroup();

    if (group) {
      url.searchParams.set("id", group.id);

      document.getElementById("back-link").href =
        `groups.html?id=${encodeURIComponent(group.id)}`;
    } else {
      url.searchParams.delete("id");

      document.getElementById("back-link").href = "groups.html";
    }

    history.replaceState(null, "", url);
  }

  // Populate group dropdown
  function setupGroups() {
    groupSelect.replaceChildren();

    if (data.groups.length === 0) {
      groupSelect.appendChild(new Option("No groups available", ""));

      groupSelect.disabled = true;
      createPollBtn.disabled = true;
    } else {
      groupSelect.disabled = false;
      createPollBtn.disabled = false;

      data.groups.forEach((group) => {
        groupSelect.appendChild(new Option(group.name, group.id));
      });

      if (
        requestedGroupId &&
        data.groups.some((group) => String(group.id) === requestedGroupId)
      ) {
        groupSelect.value = requestedGroupId;
      }
    }

    updateGroupURL();
    renderPolls();
  }

  // Check whether a member has a valid saved vote
  function hasVote(poll, member) {
    if (!Object.hasOwn(poll.votes, member)) {
      return false;
    }

    const vote = poll.votes[member];

    return Number.isInteger(vote) && vote >= 0 && vote < poll.options.length;
  }

  // Display polls
  function renderPolls() {
    pollsList.replaceChildren();

    const group = getSelectedGroup();

    if (!group) {
      pollsList.appendChild(
        createElement(
          "p",
          "empty-polls",
          "Create a group before making a poll.",
        ),
      );

      return;
    }

    const groupPolls = data.polls.filter(
      (poll) => String(poll.groupId) === String(group.id),
    );

    if (groupPolls.length === 0) {
      pollsList.appendChild(
        createElement(
          "p",
          "empty-polls",
          "No polls yet. Create one to get started!",
        ),
      );

      return;
    }

    groupPolls.forEach((poll) => {
      if (!poll.votes) poll.votes = {};

      const card = createElement("article", "poll-card");

      const heading = createElement("h2", "", poll.question);

      const meta = createElement("p", "poll-meta", `Group: ${group.name}`);

      card.append(heading, meta);

      const members = getMembers(group);

      // Demo voter selection
      const voterSection = createElement("div", "voter-section");

      const voterLabel = createElement("label", "", "Demo voter");

      const voterSelect = document.createElement("select");

      voterSelect.id = `voter-${poll.id}`;
      voterLabel.htmlFor = voterSelect.id;

      members.forEach((member) => {
        voterSelect.appendChild(new Option(member, member));
      });

      // Restore the previously selected voter
      const rememberedVoter = selectedVoters.get(poll.id);

      if (members.includes(rememberedVoter)) {
        voterSelect.value = rememberedVoter;
      }

      voterSection.append(voterLabel, voterSelect);

      const voterHelp = createElement(
        "p",
        "poll-help",
        "Select a group member to simulate their vote.",
      );

      voterSection.appendChild(voterHelp);
      card.appendChild(voterSection);

      // Meeting time options
      const voteArea = createElement("fieldset", "vote-area");

      voteArea.appendChild(
        createElement("legend", "", "Choose a meeting time"),
      );

      poll.options.forEach((option, index) => {
        const label = createElement("label", "vote-option");

        const radio = document.createElement("input");

        radio.type = "radio";
        radio.name = `vote-${poll.id}`;
        radio.value = index;

        const optionText = createElement("span", "", formatDate(option));

        // Prevent new votes for expired meeting times
        if (new Date(option) <= new Date()) {
          radio.disabled = true;
          optionText.textContent += " (Past)";
        }

        label.append(radio, optionText);
        voteArea.appendChild(label);
      });

      card.appendChild(voteArea);

      const voteMessage = createElement("p", "poll-error");

      voteMessage.setAttribute("role", "alert");

      const voteButton = createElement(
        "button",
        "primary-btn vote-btn",
        "Submit Vote",
      );

      voteButton.type = "button";

      // Show the selected member's previous vote
      function updateVoterSelection() {
        const voter = voterSelect.value;

        selectedVoters.set(poll.id, voter);

        const voted = hasVote(poll, voter);

        voteArea.querySelectorAll("input").forEach((radio) => {
          radio.checked = voted && Number(radio.value) === poll.votes[voter];
        });

        voteButton.textContent = voted ? "Update Vote" : "Submit Vote";

        voteMessage.textContent = "";

        voteButton.disabled =
          !voter ||
          !Array.from(voteArea.querySelectorAll("input")).some(
            (radio) => !radio.disabled,
          );
      }

      // Update only the voting controls, not the entire page
      voterSelect.addEventListener("change", () => {
        clearSuccess();
        updateVoterSelection();
      });

      voteArea.addEventListener("change", () => {
        voteMessage.textContent = "";
        clearSuccess();
      });

      // Submit or update a vote
      voteButton.addEventListener("click", () => {
        clearSuccess();
        voteMessage.textContent = "";

        const selected = voteArea.querySelector("input:checked");

        const voter = voterSelect.value;

        if (!members.includes(voter)) {
          voteMessage.textContent = "Please select a valid group member.";
          return;
        }

        if (!selected) {
          voteMessage.textContent = "Please select a meeting time first.";
          return;
        }

        const selectedIndex = Number(selected.value);

        // Reload data before modifying it
        const latestData = loadData();

        const latestGroup = latestData.groups.find(
          (item) => String(item.id) === String(group.id),
        );

        const latestPoll = latestData.polls.find(
          (item) =>
            item.id === poll.id && String(item.groupId) === String(group.id),
        );

        if (
          !latestGroup ||
          !latestPoll ||
          !getMembers(latestGroup).includes(voter)
        ) {
          voteMessage.textContent =
            "This poll or member is no longer available. Refresh the page.";
          return;
        }

        if (
          !Number.isInteger(selectedIndex) ||
          selectedIndex < 0 ||
          selectedIndex >= latestPoll.options.length ||
          new Date(latestPoll.options[selectedIndex]) <= new Date()
        ) {
          voteMessage.textContent = "Please choose a future meeting time.";
          return;
        }

        if (!latestPoll.votes) latestPoll.votes = {};

        const wasVoted = hasVote(latestPoll, voter);

        // Avoid submitting an unchanged vote again
        if (wasVoted && latestPoll.votes[voter] === selectedIndex) {
          showSuccess(`${voter}'s vote is already saved.`);
          return;
        }

        // Each member has only one vote
        Object.defineProperty(latestPoll.votes, voter, {
          value: selectedIndex,
          writable: true,
          enumerable: true,
          configurable: true,
        });

        saveData(latestData);

        data = latestData;

        selectedVoters.set(poll.id, voter);

        renderPolls();

        showSuccess(
          wasVoted
            ? `${voter}'s vote was updated successfully.`
            : `${voter}'s vote was submitted successfully.`,
        );

        document.getElementById(`voter-${poll.id}`)?.focus();
      });

      card.append(voteMessage, voteButton);

      updateVoterSelection();

      // Count votes from current group members only
      const votedMembers = members.filter((member) => hasVote(poll, member));

      const pendingMembers = members.filter((member) => !hasVote(poll, member));

      const counts = poll.options.map(
        (option, index) =>
          votedMembers.filter((member) => poll.votes[member] === index).length,
      );

      const totalVotes = votedMembers.length;
      const highest = Math.max(0, ...counts);

      const tied =
        highest > 0 && counts.filter((count) => count === highest).length > 1;

      // Display poll results
      const results = createElement("div", "results");

      const resultsTitle = createElement(
        "h3",
        "",
        `Poll Results (${totalVotes} votes)`,
      );

      const participation = createElement(
        "p",
        "participation-count",
        `${totalVotes} of ${members.length} members have voted.`,
      );

      results.append(resultsTitle, participation);

      // Display voting participation
      const voterSummary = createElement("div", "voter-summary");

      members.forEach((member) => {
        const voted = votedMembers.includes(member);

        voterSummary.appendChild(
          createElement(
            "span",
            voted ? "voter-status voted" : "voter-status",
            `${member}: ${voted ? "Voted" : "Pending"}`,
          ),
        );
      });

      results.appendChild(voterSummary);

      if (totalVotes === 0) {
        results.appendChild(createElement("p", "poll-help", "No votes yet."));
      } else if (tied) {
        results.appendChild(
          createElement(
            "p",
            "tie-message",
            "There is currently a tie between the leading options.",
          ),
        );
      }

      // Display result bars
      poll.options.forEach((option, index) => {
        const count = counts[index];

        const percentage = totalVotes
          ? Math.round((count / totalVotes) * 100)
          : 0;

        const row = createElement("div", "result-row");

        const resultLabel = createElement("div", "result-label");

        const name = createElement("span", "", formatDate(option));

        if (count === highest && highest > 0) {
          name.className = "leading-option";

          name.textContent += tied ? " (Tied for lead)" : " (Leading)";
        }

        const votes = createElement(
          "span",
          "",
          `${count} ${count === 1 ? "vote" : "votes"} (${percentage}%)`,
        );

        resultLabel.append(name, votes);

        const bar = createElement("div", "result-bar");

        // The visible text already describes the result
        bar.setAttribute("aria-hidden", "true");

        const fill = createElement("div", "result-fill");

        fill.style.width = `${percentage}%`;

        bar.appendChild(fill);

        row.append(resultLabel, bar);
        results.appendChild(row);
      });

      if (pendingMembers.length > 0) {
        results.appendChild(
          createElement(
            "p",
            "poll-help",
            `Waiting for: ${pendingMembers.join(", ")}`,
          ),
        );
      } else if (members.length > 0) {
        results.appendChild(
          createElement("p", "all-voted", "All group members have voted."),
        );
      }

      card.appendChild(results);

      // Poll actions
      const actions = createElement("div", "poll-actions");

      const calendarLink = createElement("a", "secondary-btn", "Open Calendar");

      calendarLink.href = "calendar.html";

      const deleteButton = createElement("button", "danger-btn", "Delete Poll");

      deleteButton.type = "button";

      deleteButton.setAttribute("aria-label", `Delete poll: ${poll.question}`);

      deleteButton.addEventListener("click", () => {
        deletePoll(poll);
      });

      actions.append(calendarLink, deleteButton);

      card.appendChild(actions);
      pollsList.appendChild(card);
    });
  }

  // Delete a poll
  function deletePoll(poll) {
    clearSuccess();

    if (
      !confirm(
        `Delete "${poll.question}" and all its votes?\n\n` +
          "This action cannot be undone.",
      )
    ) {
      return;
    }

    const latestData = loadData();

    latestData.polls = latestData.polls.filter(
      (item) =>
        !(item.id === poll.id && String(item.groupId) === String(poll.groupId)),
    );

    saveData(latestData);

    data = latestData;

    selectedVoters.delete(poll.id);

    renderPolls();

    showSuccess(`Poll "${poll.question}" was successfully deleted.`);

    createPollBtn.focus();
  }

  // Update option labels after adding or removing options
  function updateOptionLabels() {
    const rows = pollOptions.querySelectorAll(".poll-option-row");

    rows.forEach((row, index) => {
      const input = row.querySelector("input");
      const label = row.querySelector("label");
      const removeButton = row.querySelector("button");

      input.id = `poll-option-${index + 1}`;

      label.htmlFor = input.id;
      label.textContent = `Meeting option ${index + 1}`;

      removeButton.hidden = rows.length <= 2;

      removeButton.setAttribute(
        "aria-label",
        `Remove meeting option ${index + 1}`,
      );
    });
  }

  // Add a meeting option input
  function addOptionInput() {
    const row = createElement("div", "poll-option-row");

    const label = document.createElement("label");

    const input = document.createElement("input");

    input.type = "datetime-local";
    input.className = "poll-option";
    input.required = true;
    input.min = getLocalDateTime();

    const removeButton = createElement(
      "button",
      "secondary-btn remove-option-btn",
      "Remove Option",
    );

    removeButton.type = "button";

    removeButton.addEventListener("click", () => {
      if (pollOptions.children.length <= 2) {
        return;
      }

      row.remove();

      updateOptionLabels();

      formMessage.textContent = "";

      addOptionBtn.focus();
    });

    row.append(label, input, removeButton);

    pollOptions.appendChild(row);

    updateOptionLabels();

    return input;
  }

  // Open create poll dialog
  createPollBtn.addEventListener("click", () => {
    if (!getSelectedGroup()) return;

    clearSuccess();

    pollForm.reset();
    formMessage.textContent = "";
    pollOptions.replaceChildren();

    addOptionInput();
    addOptionInput();

    pollDialog.showModal();

    pollQuestion.focus();
  });

  // Add another meeting option
  addOptionBtn.addEventListener("click", () => {
    const input = addOptionInput();

    formMessage.textContent = "";

    input.focus();
  });

  // Clear errors when form values change
  pollForm.addEventListener("input", () => {
    formMessage.textContent = "";
  });

  // Cancel poll creation
  cancelPollBtn.addEventListener("click", () => {
    pollDialog.close();
  });

  // Reset form whenever the dialog closes
  pollDialog.addEventListener("close", () => {
    pollForm.reset();

    formMessage.textContent = "";

    pollOptions.replaceChildren();
  });

  // Create a new scheduling poll
  pollForm.addEventListener("submit", (event) => {
    event.preventDefault();

    formMessage.textContent = "";

    const group = getSelectedGroup();

    const question = pollQuestion.value.trim();

    const options = Array.from(
      pollOptions.querySelectorAll(".poll-option"),
    ).map((input) => input.value);

    if (!group) {
      formMessage.textContent = "Please select a group.";
      return;
    }

    if (!question) {
      formMessage.textContent = "Please enter a poll question.";
      pollQuestion.focus();
      return;
    }

    if (options.length < 2 || options.some((option) => !option)) {
      formMessage.textContent = "Please enter at least two meeting options.";
      return;
    }

    if (options.some((option) => Number.isNaN(Date.parse(option)))) {
      formMessage.textContent = "Please enter valid meeting dates and times.";
      return;
    }

    if (options.some((option) => new Date(option) <= new Date())) {
      formMessage.textContent = "All meeting options must be in the future.";
      return;
    }

    if (new Set(options).size !== options.length) {
      formMessage.textContent =
        "Please choose different dates and times for each option.";
      return;
    }

    const latestData = loadData();

    if (
      !latestData.groups.some((item) => String(item.id) === String(group.id))
    ) {
      formMessage.textContent =
        "This group no longer exists. Refresh the page.";
      return;
    }

    // Preserve the existing poll data structure
    const poll = {
      id: crypto.randomUUID(),
      groupId: group.id,
      question: question,
      options: options.sort(),
      votes: {},
    };

    latestData.polls.push(poll);

    saveData(latestData);

    data = latestData;

    pollDialog.close();

    renderPolls();

    showSuccess(`Poll "${question}" was created successfully.`);
  });

  // Change selected group
  groupSelect.addEventListener("change", () => {
    clearSuccess();

    data = loadData();

    updateGroupURL();
    renderPolls();
  });

  // Initialize page
  setupGroups();
});
