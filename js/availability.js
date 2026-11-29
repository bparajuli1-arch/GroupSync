
// GroupSync - Group Availability

document.addEventListener("DOMContentLoaded", () => {
  const groupId = new URLSearchParams(window.location.search).get("id");

  const form = document.getElementById("availability-form");
  const memberSelect = document.getElementById("member-select");
  const dateInput = document.getElementById("available-date");
  const startInput = document.getElementById("start-time");
  const endInput = document.getElementById("end-time");
  const message = document.getElementById("form-message");

  const data = loadData();
  const group = data.groups.find((group) => group.id === groupId);

  if (!group) {
    document.getElementById("availability-error").hidden = false;
    return;
  }

  // Initialize page
  document.getElementById("availability-content").hidden = false;

  document.getElementById("availability-group-name").textContent =
    group.name;

  document.getElementById("back-link").href =
    `groups.html?id=${encodeURIComponent(groupId)}`;

  document.getElementById("create-poll-link").href =
    `polls.html?id=${encodeURIComponent(groupId)}`;

  group.members.forEach((member) => {
    memberSelect.appendChild(new Option(member, member));
  });

  // Add availability
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const member = memberSelect.value;
    const date = dateInput.value;
    const startTime = startInput.value;
    const endTime = endInput.value;

    if (startTime >= endTime) {
      alert("End time must be after start time.");
      return;
    }

    const data = loadData();

    const duplicate = data.availability.some(
      (item) =>
        item.groupId === groupId &&
        item.member === member &&
        item.date === date &&
        item.startTime === startTime &&
        item.endTime === endTime,
    );

    if (duplicate) {
      alert("This availability already exists.");
      return;
    }

    data.availability.push({
      id: crypto.randomUUID(),
      groupId: groupId,
      member: member,
      date: date,
      startTime: startTime,
      endTime: endTime,
    });

    saveData(data);

    form.reset();
    message.textContent = "Availability added successfully.";

    renderAvailability();
  });

  // Remove availability
  function removeAvailability(id) {
    const data = loadData();

    data.availability = data.availability.filter(
      (item) => item.id !== id,
    );

    saveData(data);
    renderAvailability();
  }

  // Display group availability
  function renderAvailability() {
    const data = loadData();
    const container = document.getElementById("availability-list");

    container.replaceChildren();

    const entries = data.availability.filter(
      (item) =>
        item.groupId === groupId &&
        group.members.includes(item.member),
    );

    document.getElementById("no-availability").hidden =
      entries.length !== 0;

    entries.forEach((item) => {
      const row = createElement("tr", "");

      const actions = createElement("td", "");

      const removeButton = createElement(
        "button",
        "availability-delete-btn",
        "Remove",
      );

      removeButton.type = "button";

      removeButton.addEventListener("click", () => {
        removeAvailability(item.id);
      });

      actions.appendChild(removeButton);

      row.append(
        createElement("td", "", item.member),
        createElement("td", "", item.date),
        createElement("td", "", item.startTime),
        createElement("td", "", item.endTime),
        actions,
      );

      container.appendChild(row);
    });

    renderSuggestions(entries);
  }

  // Calculate suggested meeting times
  function renderSuggestions(entries) {
    const container = document.getElementById("suggestions-list");

    container.replaceChildren();

    const suggestions = [];
    const dates = [...new Set(entries.map((item) => item.date))];

    dates.forEach((date) => {
      const dailyEntries = entries.filter(
        (item) => item.date === date,
      );

      const times = [
        ...new Set(
          dailyEntries.flatMap((item) => [
            item.startTime,
            item.endTime,
          ]),
        ),
      ].sort();

      for (let i = 0; i < times.length - 1; i++) {
        const start = times[i];
        const end = times[i + 1];

        const members = [
          ...new Set(
            dailyEntries
              .filter(
                (item) =>
                  item.startTime <= start &&
                  item.endTime >= end,
              )
              .map((item) => item.member),
          ),
        ];

        if (members.length >= 2) {
          suggestions.push({
            date: date,
            start: start,
            end: end,
            members: members,
          });
        }
      }
    });

    suggestions.sort(
      (a, b) => b.members.length - a.members.length,
    );

    if (suggestions.length === 0) {
      container.appendChild(
        createElement("p", "empty-state", "No overlapping availability yet."),
      );
      return;
    }

    suggestions.forEach((item) => {
      const card = createElement("article", "suggestion-card");

      const title = createElement(
        "h3",
        "",
        `${item.date} | ${item.start} - ${item.end}`,
      );

      const count = createElement(
        "p",
        "",
        `${item.members.length} of ${group.members.length} members available`,
      );

      const members = createElement(
        "p",
        "",
        `Available: ${item.members.join(", ")}`,
      );

      card.append(title, count, members);
      container.appendChild(card);
    });
  }

  // Initialize page
  renderAvailability();
});
