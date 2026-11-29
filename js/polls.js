
/*
    Project: GroupSync
    Feature: Scheduling Polls
    Description: Allows group members to create scheduling polls,
                 vote on meeting times, and view poll results.
*/

// wait until the HTML page has finished loading
document.addEventListener("DOMContentLoaded", () => {

  // Get the HTML elements that the JavaScript will interact with
  const groupSelect = document.getElementById("groupSelect");
  const pollsList = document.getElementById("pollsList");
  const createPollBtn = document.getElementById("createPollBtn");
  const pollDialog = document.getElementById("pollDialog");
  const pollForm = document.getElementById("pollForm");
  const pollOptions = document.getElementById("pollOptions");
  const addOptionBtn = document.getElementById("addOptionBtn");
  const cancelPollBtn = document.getElementById("cancelPollBtn");

  // load the saved GroupSync data from local storage
  let data = loadData();

  // make sure groups and polls exist in the data
  if (!data.groups) data.groups = [];
  if (!data.polls) data.polls = [];

  // check the URL for a group ID so the correct group can be selected
  const params = new URLSearchParams(window.location.search);
  const requestedGroupId = params.get("id");

  // get the names of the members in a group
  function getMembers(group) {
    return (group.members || []).map(member =>
      typeof member === "string" ? member : member.name
    ).filter(Boolean);
  }

  // find the group currently selected in the dropdown
  function getSelectedGroup() {
    return data.groups.find(
      group => String(group.id) === String(groupSelect.value)
    );
  }

  // save updated poll information
  function savePollData() {
    saveData(data);
  }

  // convert a date and time into an easier-to-read format
  function formatDate(date) {
    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  // fill the group dropdown with available groups
  function setupGroups() {
    groupSelect.innerHTML = "";

    data.groups.forEach(group => {
      const option = document.createElement("option");
      option.value = group.id;
      option.textContent = group.name;
      groupSelect.appendChild(option);
    });

    // select the group passed through the page URL, if available
    if (requestedGroupId &&
        data.groups.some(g => String(g.id) === requestedGroupId)) {
      groupSelect.value = requestedGroupId;
    }

    // display the polls for the selected group
    renderPolls();
  }

  // display all polls belonging to the selected group
  function renderPolls() {
    pollsList.innerHTML = "";

    const group = getSelectedGroup();

    // show a message if no group has been selected
    if (!group) {
      pollsList.innerHTML =
        '<p class="empty-polls">Create a group before making a poll.</p>';
      return;
    }

    // only show polls connected to the selected group
    const groupPolls = data.polls.filter(
      poll => String(poll.groupId) === String(group.id)
    );

    // show a message if the group has no polls yet
    if (groupPolls.length === 0) {
      pollsList.innerHTML =
        '<p class="empty-polls">No polls yet. Create one to get started!</p>';
      return;
    }

    // create a card for each poll
    groupPolls.forEach(poll => {
      const card = document.createElement("article");
      card.className = "poll-card";

      // display the poll question
      const heading = document.createElement("h2");
      heading.textContent = poll.question;
      card.appendChild(heading);

      // display the group name
      const meta = document.createElement("p");
      meta.className = "poll-meta";
      meta.textContent = "Group: " + group.name;
      card.appendChild(meta);

      // create a dropdown to simulate different group members voting
      const members = getMembers(group);
      const voterSection = document.createElement("div");
      voterSection.className = "voter-section";

      const voterLabel = document.createElement("label");
      voterLabel.textContent = "Demo voter: ";
      voterSection.appendChild(voterLabel);

      const voterSelect = document.createElement("select");

      // add each group member to the voter dropdown
      members.forEach(member => {
        const option = document.createElement("option");
        option.value = member;
        option.textContent = member;
        voterSelect.appendChild(option);
      });

      voterSection.appendChild(voterSelect);
      card.appendChild(voterSection);

      // display the available meeting times as voting options
      const voteArea = document.createElement("div");

      poll.options.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "vote-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "vote-" + poll.id;
        radio.value = index;

        // show the member's previous vote, if they already voted
        const previousVote = poll.votes[voterSelect.value];
        if (Number(previousVote) === index &&
            previousVote !== undefined) {
          radio.checked = true;
        }

        const optionText = document.createElement("span");
        optionText.textContent = formatDate(option);

        label.appendChild(radio);
        label.appendChild(optionText);
        voteArea.appendChild(label);
      });

      card.appendChild(voteArea);

      // create the button that submits a member's vote
      const voteButton = document.createElement("button");
      voteButton.className = "vote-btn";
      voteButton.textContent = "Submit Vote";

      // save the selected meeting time when the button is clicked
      voteButton.addEventListener("click", () => {
        const selected = card.querySelector(
          'input[name="vote-' + poll.id + '"]:checked'
        );

        // make sure the member selected a meeting time
        if (!selected) {
          alert("Please select a meeting time first.");
          return;
        }

        const voter = voterSelect.value;

        // make sure a demo voter is selected
        if (!voter) {
          alert("Please select a demo voter.");
          return;
        }

        // save or update this member's vote
        poll.votes[voter] = Number(selected.value);
        savePollData();

        // refresh the page content to show updated results
        renderPolls();
      });

      card.appendChild(voteButton);

      // refresh the displayed vote when a different demo member is selected
      voterSelect.addEventListener("change", () => {
        renderPolls();
      });

      // calculate how many votes each meeting time received
      const results = document.createElement("div");
      results.className = "results";

      const counts = poll.options.map((option, index) =>
        Object.values(poll.votes).filter(
          vote => Number(vote) === index
        ).length
      );

      // calculate total votes and highest vote count
      const totalVotes = Object.keys(poll.votes).length;
      const highest = Math.max(0, ...counts);

      // display poll results 
      const resultsTitle = document.createElement("h3");
      resultsTitle.textContent = "Poll Results (" + totalVotes + " votes)";
      results.appendChild(resultsTitle);

      // create a results bar for each meeting time
      poll.options.forEach((option, index) => {
        const count = counts[index];

        // calculate percentage of votes for this option
        const percentage = totalVotes
          ? Math.round((count / totalVotes) * 100)
          : 0;

        const row = document.createElement("div");
        row.className = "result-row";

        // display the meeting time and number of votes
        const resultLabel = document.createElement("div");
        resultLabel.className = "result-label";

        const name = document.createElement("span");
        name.textContent = formatDate(option);

        // highlight the option currently receiving the most votes
        if (count === highest && highest > 0) {
          name.className = "leading-option";
          name.textContent += " (Leading)";
        }

        const votes = document.createElement("span");
        votes.textContent = count + " votes";

        resultLabel.appendChild(name);
        resultLabel.appendChild(votes);

        // create the visual results bar
        const bar = document.createElement("div");
        bar.className = "result-bar";

        const fill = document.createElement("div");
        fill.className = "result-fill";
        fill.style.width = percentage + "%";

        bar.appendChild(fill);
        row.appendChild(resultLabel);
        row.appendChild(bar);
        results.appendChild(row);
      });

      // add the completed results to the poll card
      card.appendChild(results);
      pollsList.appendChild(card);
    });
  }

  // open the create-poll dialog when the button is clicked
  createPollBtn.addEventListener("click", () => {
    if (!getSelectedGroup()) {
      alert("Please create or select a group first.");
      return;
    }

    // clear the form and add two starting meeting options
    pollForm.reset();
    pollOptions.innerHTML = "";

    addOptionInput();
    addOptionInput();

    pollDialog.showModal();
  });

  // add a new date and time input to the poll form
  function addOptionInput() {
    const input = document.createElement("input");
    input.type = "datetime-local";
    input.className = "poll-option";
    input.required = true;

    pollOptions.appendChild(input);
  }

  // allow users to add more meeting time options
  addOptionBtn.addEventListener("click", () => {
    addOptionInput();
  });

  // close dialog when the cancel button is clicked
  cancelPollBtn.addEventListener("click", () => {
    pollDialog.close();
  });

  // handle the creation of a new scheduling poll
  pollForm.addEventListener("submit", event => {
    event.preventDefault();

    const group = getSelectedGroup();
    const question = document.getElementById("pollQuestion").value.trim();

    // collect all meeting times entered in the form
    const options = Array.from(
      pollOptions.querySelectorAll(".poll-option")
    ).map(input => input.value);

    // check that the question and meeting options are filled in
    if (!question || options.length < 2 || options.some(option => !option)) {
      alert("Please enter a question and at least two meeting options.");
      return;
    }

    // make sure all entered dates and times are valid
    if (options.some(option => Number.isNaN(Date.parse(option)))) {
      alert("Please enter valid meeting dates and times.");
      return;
    }

    // prevent duplicate meeting times
    if (new Set(options).size !== options.length) {
      alert("Please choose different dates and times for each option.");
      return;
    }

    // create new poll object
    const poll = {
      id: Date.now().toString(),
      groupId: group.id,
      question: question,
      options: options,
      votes: {}
    };

    // add new poll to the saved data
    data.polls.push(poll);
    savePollData();

    // close the dialog and refresh poll list
    pollDialog.close();
    renderPolls();
  });

  // update the displayed polls when a different group is selected
  groupSelect.addEventListener("change", renderPolls);

  // load the groups and display their polls when page opens
  setupGroups();
});
