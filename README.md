# GroupSync
A collaborative scheduling and project management web application built for college students to coordinate group projects, track tasks, and find common meeting times

## Team Members
Biplov Parajuli
Yessenia Curtiss
Aashish Neupane
David Iglesias

Fall 2026 

## Project Overview
Coordinating schedules with busy college classes and extracurriculars is a tough experience.
GroupSync gives students a single place to create project groups, share availability times,
and keep track of upcoming deadlines and meetings.

## Features and Pages
**Dashboard (`index.html`)** An overview of your active groups, upcoming meetings and pending tasks. Also where you can create a new project.

**Meeting Calendar (`calendar.html`):** Interactive monthly calendar view to schedule new meetings with specific dates, times, and locations, or delete past/canceled one.

**Group Management (`groups.html`):** Manage team rosters by adding or removing members and access group-specific workspaces.

**Group Tasks Tracking (`tasks.html`):** View a group tasks checklist that tracks pending tasks you can add or delete.

**Availability Tracker (`availability.html`):** Group members can input their free date and time windows to help the team identify overlapping times to meet.

**Scheduling Polls (`polls.html`):** Group members can create polls to try to vote on a meeting time that works for everyone. Solves the need
of throwing options in the air until one finally lands.

**Client-Side Data Storage:** Uses the browser's `localStorage` (`groupsync_data`) to save changes automatically to the device.


## Project Structure
GroupSync/
    index.html          # Main dashboard view
    calendar.html       # Monthly calendar & meeting scheduler
    groups.html         # Group details, member list & workspace hub
    availability.html   # Member availability submission & suggestions
    polls.html          # Meeting time voting
    tasks.html          # Group to-do list task tracking
  
    css/
        availability.css 
        calendar.css
        groups.css
        style.css
        tasks.css     
    js/
        app.js          # Shared data store (localStorage) and dashboard logic
        calendar.js     # Calendar grid generation
        groups.js       # Group selection and member management
        availability.js # Availability form. Also time matching
        tasks.js        # Tasks checklist, addition and deletion
    README.md           # This file. Documents important information for GroupSync

## GroupSync Progress Timeline
**November 28:**
    - GitHub Project Creation
    - Added Dashboard and Group Creation (Biplov)
    - Added Group Management (Biplov)
**November 29:**
    - Added Calendar and Meeting Scheduling functionality (Biplov)
    - Implemented Group Availability and Suggested Meeting times (Aashish)
    - Implemeneted Polls and Voting system (Yesennia)
    - Updated the readme with project information, overview and to-do list (David)
    - Added workflow image (Biplov)
**December 6:**
    - Implemented Group Tasks page and the ability to add/delete/mark as completed (David)
**December 7:**
    - Added CSS to tasks page for page elements (David)
    - Updated readme with project structure changes, and added a group progress timeline (David)

## TODO before Final Submission
[X] Complete every page
[] Polish the interface's design more (Ensure it meets accessibility standards!)
[] Ensure the full interface works as intended
[] Check for useability on mobile devices and smaller screens
[] Make sure keyboard navigation is functional
[] Have others test the prototype interface
[] Final bugtesting and fix any bugs found
[] Publish the finished product