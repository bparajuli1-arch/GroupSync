# GroupSync

A collaborative scheduling and project management web application built for college students to coordinate group projects, track tasks, and find common meeting times.

## Live Website

https://bparajuli1-arch.github.io/GroupSync/

## GitHub Repository

https://github.com/bparajuli1-arch/GroupSync

## Team Members

- Biplov Parajuli
- Yessenia Curtiss
- Aashish Neupane
- David Iglesias

**Semester:** Fall 2026

## Project Overview

Coordinating schedules with busy college classes, work, and extracurricular activities can be difficult. Students often use multiple messaging and scheduling applications to organize group projects, which can lead to confusion, missed meetings, and forgotten deadlines.

GroupSync gives students a single place to create project groups, share availability, vote on meeting times, schedule meetings, assign tasks, and track their group's progress.

Our goal is to make student collaboration easier by combining scheduling and basic project management features into one simple interface.

## Intended Users

GroupSync is designed primarily for college students working on group projects. It is especially useful for students who have different class schedules, work responsibilities, and other commitments.

## Features and Pages

### Dashboard (`index.html`)

- View active groups, upcoming meetings, and pending tasks.
- Create new project groups.
- Add initial group members.
- Prevent duplicate group names and member names.
- Receive feedback after successfully creating a group.

### Meeting Calendar (`calendar.html`)

- View meetings through an interactive monthly calendar.
- Navigate between months and return to the current date.
- Schedule meetings with specific dates, times, and locations.
- Edit and delete existing meetings.
- Identify today's date and distinguish past and upcoming meetings.
- Prevent duplicate meetings and same-group scheduling conflicts at the same time.

### Group Management (`groups.html`)

- View and manage individual project groups.
- Add and remove group members.
- Prevent duplicate member names.
- Access group-specific availability, polls, and tasks.
- Delete groups and their associated records.
- Receive confirmation and feedback for important actions.

### Availability Tracker (`availability.html`)

- Submit available dates and time windows for group members.
- Edit or remove existing availability records.
- Track which members have submitted upcoming availability.
- Identify overlapping availability.
- View suggested meeting times ranked by member availability.
- Prevent duplicate and overlapping submissions for the same member.
- Display available members and members whose availability is not confirmed.

### Scheduling Polls (`polls.html`)

- Create polls with multiple meeting time options.
- Select a group member and submit a vote.
- Update previously submitted votes.
- View vote counts, percentages, and leading options.
- Identify tied results and members who have not voted.
- Delete polls with confirmation.
- Open the calendar to manually schedule the selected meeting time.

### Group Tasks (`tasks.html`)

- Create, edit, and delete group tasks.
- Assign tasks to individual group members.
- Set optional deadlines.
- Mark tasks as completed or pending.
- Identify overdue tasks and tasks due today.
- View task completion counts and progress percentages.
- Prevent duplicate task titles within a group.

### Client-Side Data Storage

GroupSync uses the browser's `localStorage` with the key `groupsync_data` to save groups, members, availability records, polls, meetings, and tasks.

Data remains available after refreshing the page or reopening the website in the same browser and origin.

## User Workflow

1. Create a project group from the dashboard.
2. Add group members.
3. Submit availability for each member.
4. Compare suggested meeting times.
5. Create a scheduling poll.
6. Submit votes and review the results.
7. Schedule the selected meeting time using the calendar.
8. Create and assign project tasks.
9. Track task completion and upcoming meetings.

### Workflow Diagram

![GroupSync Workflow](Workflow.png)

## Technologies Used

- HTML5 - Website structure and semantic elements.
- CSS3 - Styling, responsive layouts, and accessibility features.
- JavaScript - Application functionality and user interactions.
- LocalStorage - Client-side data persistence.
- Git and GitHub - Version control and team collaboration.
- GitHub Pages - Website hosting.

## Accessibility and Design Decisions

GroupSync incorporates several human-computer interaction and accessibility principles:

- Consistent navigation, colors, buttons, and layouts across pages.
- Clear labels and instructions for form inputs.
- Success and error messages to provide user feedback.
- Confirmation messages before destructive actions.
- Input validation to prevent common errors.
- Visible keyboard focus indicators.
- Skip-to-main-content links.
- Semantic HTML and ARIA attributes where appropriate.
- Text labels alongside visual status indicators.
- Responsive layouts for different screen sizes.
- Improved text contrast and form control visibility.
- Support for reduced-motion preferences.
- Progress bars and directly labeled poll results.

These design decisions aim to reduce cognitive load, improve visibility of system status, prevent errors, and make the interface easier to use.

## Project Structure

```text
GroupSync/
├── index.html
├── calendar.html
├── groups.html
├── availability.html
├── polls.html
├── tasks.html
├── css/
│   ├── style.css
│   ├── calendar.css
│   ├── groups.css
│   ├── availability.css
│   ├── polls.css
│   └── tasks.css
├── js/
│   ├── app.js
│   ├── calendar.js
│   ├── groups.js
│   ├── availability.js
│   ├── polls.js
│   └── tasks.js
├── assets/
├── docs/
├── Workflow.png
└── README.md
```

## How to Run the Project

### Option 1: Live Website

Open the following link in a web browser:

https://bparajuli1-arch.github.io/GroupSync/

### Option 2: Run Locally

Clone the repository:

```bash
git clone https://github.com/bparajuli1-arch/GroupSync.git
```

Open the GroupSync folder in Visual Studio Code.

Open `index.html` using the Live Server extension.

No backend installation or database configuration is required.

## GroupSync Progress Timeline

### November 28

- Created the GitHub project.
- Added the dashboard and group creation functionality (Biplov).
- Added group management functionality (Biplov).

### November 29

- Added the calendar and meeting scheduling functionality (Biplov).
- Implemented group availability and suggested meeting times (Aashish).
- Implemented polls and the voting system (Yessenia).
- Updated the README with project information, overview, and to-do list (David).
- Added the workflow diagram (Biplov).

### December 6

- Implemented the Group Tasks page with the ability to add, delete, and mark tasks as completed (David).

### December 7

- Added CSS styling to the tasks page (David).
- Updated the README with project structure changes and the group progress timeline (David).

### December 9

- Improved group creation and input validation (Biplov).
- Added consistent success and error feedback across pages (Biplov).
- Improved group management and member validation (Biplov).
- Improved availability tracking and meeting suggestions (Biplov).
- Fixed voting selection and improved poll results (Biplov).
- Added meeting editing and improved calendar functionality (Biplov).
- Extended the existing task management feature with task assignments, deadlines, editing, and progress tracking (Biplov).
- Improved accessibility and responsive layouts across the application (Biplov).
- Pushed the updated application to GitHub and deployed it through GitHub Pages (Biplov).

## Testing

The following areas are included in our final testing process:

- Group creation and member management.
- Availability submission and meeting suggestions.
- Poll creation, voting, and result calculations.
- Meeting creation, editing, and deletion.
- Task creation, assignment, editing, and completion.
- Input validation and error prevention.
- Data persistence after refreshing the website.
- Navigation between pages.
- Keyboard accessibility.
- Mobile and desktop layouts.

Participant usability testing and its findings are documented separately in the final project report.

## Current Limitations

- GroupSync does not currently support user registration or authentication.
- Sarah is used as the default demonstration user.
- Member availability and votes are entered through a simulated member selection interface.
- Data is stored locally in the browser and is not synchronized across different devices or users.
- Meeting times selected through polls must be manually scheduled in the calendar.
- Task assignments do not send notifications to individual members.
- The application does not currently integrate with external calendar services.

## Future Improvements

- Implement user registration and authentication.
- Connect the application to a backend server and database.
- Support real-time collaboration across multiple devices.
- Allow users to join groups through invitation links.
- Automatically schedule meetings based on poll results.
- Add meeting reminders and task deadline notifications.
- Integrate with Google Calendar and other calendar services.
- Continue usability and accessibility testing.

## Final Submission Checklist

- [x] Complete all six primary pages.
- [x] Implement group creation and management.
- [x] Implement availability tracking and meeting suggestions.
- [x] Implement scheduling polls and voting.
- [x] Implement calendar and meeting management.
- [x] Implement task management.
- [x] Improve interface design and accessibility features.
- [x] Add responsive layouts.
- [x] Push the final application to GitHub.
- [x] Publish the application through GitHub Pages.
- [X] Complete final end-to-end testing.
- [X] Complete participant usability testing documentation.
- [X] Add the final presentation video link.
- [X] Submit the final project documentation.

---

GroupSync | Fall 2026

Built for student collaboration.
