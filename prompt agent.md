# TASK MANAGEMENT APP — FEATURE EXPANSION & UI/UX REFINEMENT

Extend the existing Task Management application using the established design direction: elegant monochrome, high contrast, minimal, UX-friendly, anti-slop, and comfortable for long working sessions.

**Do not rebuild the application from scratch.** Inspect the existing project, components, routes, Supabase configuration, database schema, authentication, and current features before implementing changes.

Preserve existing working functionality and follow the current React.js, Tailwind CSS, React Router, and Supabase architecture.

The application must feel like a cohesive productivity workspace, not a collection of unrelated features.

## 1. Workspace-Centered Experience

Make the Workspace the central area of the application.

The workspace should give users a clear overview of their tasks, deadlines, schedules, progress, and available focus time.

The main navigation should prioritize:

* Workspace
* Tasks
* Timeline
* Pomodoro
* Settings, if already supported

Keep navigation compact and easy to understand. Avoid adding menu items that duplicate existing functionality.

### Workspace Overview

Design the workspace as a useful command center rather than a dashboard filled with decorative statistics.

Include:

* A concise greeting or contextual page heading.
* Today's date and a useful summary of the current workload.
* Tasks requiring attention.
* Upcoming deadlines.
* A compact timeline preview.
* A clear indication of delayed or potentially blocked work.
* A quick way to create a task.
* A visible entry point to start a Pomodoro session.

Users should be able to navigate from the workspace to a task's detail page or to the full Tasks page.

Every task preview should provide a clear, clickable path to its detail view.

The workspace should answer three questions immediately:

1. What should I work on next?
2. Which tasks are approaching their deadlines or falling behind?
3. What can I realistically accomplish today?

Avoid fake productivity scores, meaningless statistics, and excessive summary cards.

## 2. Task Management: Simple List-Based Interface

The Tasks page must use a clean, unified list layout.

**Do not use a Kanban board. Do not split tasks into separate vertical columns or sections such as To Do, In Progress, and Done.**

Instead, display tasks in one organized list or table with clear rows.

Each task row should support:

* Task title.
* Status selector.
* Priority.
* Start date, if supported.
* Due date.
* Task group or workspace relationship, if supported.
* A contextual action menu when needed.

Use a compact, readable layout with appropriate spacing and subtle dividers.

### Status Management

Users should be able to change a task's status directly from its row using a small dropdown or similarly compact control.

Use the existing status model if one is already defined. If a new status model is necessary, keep it minimal and consistent, for example:

* Not Started
* In Progress
* Completed

Do not require users to open the task detail page just to update its status.

Persist status changes to Supabase and reflect the result in the UI.

Handle loading, failed updates, and optimistic updates carefully. If an update fails, restore the correct state and inform the user.

### Filtering and Sorting

Provide compact controls for:

* Search by task title.
* Filter by status.
* Filter by priority.
* Filter by due date.
* Sort by deadline, priority, or creation date.

Filters should be unobtrusive and clearly indicate when they are active.

Avoid a large toolbar filled with buttons. Use dropdowns, popovers, or a compact filter panel where appropriate.

Completed tasks should remain accessible through filters. Do not hide them permanently or force them into a separate Kanban column.

## 3. Task Detail Page

Each task should have its own detail page accessible from the workspace, task list, and timeline.

Use React Router to navigate to a stable URL based on the task's existing identifier, for example `/tasks/:taskId`, adapted to the current routing structure.

The detail page should display:

* Task title and description.
* Editable status and priority.
* Start date and due date.
* Task schedule and duration where the existing data supports them.
* Relevant task group or workspace information.
* Actions to edit, complete, or delete the task.
* A clear return path to the previous workspace or task list.

Do not duplicate the task data into separate client-side records.

Fetch the correct task using its identifier, validate access, and handle loading, not-found, and permission-error states.

Use a clean content layout. Do not surround every individual field with its own card.

## 4. Task Timeline and Schedule Visualization

Implement a dedicated Timeline page that visualizes the schedule of tasks.

The timeline should help users understand:

* When a task starts.
* When a task is expected to finish.
* How task schedules overlap.
* Which tasks have approaching deadlines.
* Which tasks are overdue.
* Where workload congestion or potential bottlenecks occur.

### Timeline Visualization

Use a horizontal time-based diagram inspired by a lightweight Gantt chart.

The visualization should include:

* A horizontal date axis.
* Task rows.
* A bar representing each task's scheduled duration.
* Clearly visible start and end dates.
* A current-date indicator.
* Distinct but restrained visual treatment for completed, active, and overdue tasks.
* A readable label or tooltip for task details.
* Navigation between relevant date ranges.
* A way to open a task's detail page directly from its timeline bar.

Provide practical timeline scales, such as week and month views, depending on what fits the existing data model.

Keep the diagram readable on desktop and usable on smaller screens. On mobile, allow controlled horizontal scrolling rather than squeezing the timeline until its dates become illegible.

### Bottleneck Identification

The timeline must provide useful scheduling insights, not merely draw task bars.

Identify potential bottlenecks using available task data, such as:

* Multiple tasks with overlapping schedules.
* Several deadlines clustered within a short period.
* Tasks with approaching deadlines and unfinished status.
* Tasks whose planned end date has passed while they remain incomplete.
* Tasks with insufficient scheduling gaps between deadlines.

Present these as subtle warnings or a compact attention summary.

Use clear explanations such as:

* "3 unfinished tasks due within the next two days."
* "4 task deadlines fall on the same date."
* "This task is overdue by 2 days."

These messages must be calculated from actual task data, not hardcoded examples.

Do not claim to identify true project dependencies, critical paths, or resource conflicts unless the required dependency or resource data exists.

If task dependencies are not supported by the current schema, treat bottleneck detection as a scheduling-risk heuristic. Clearly distinguish actual overdue tasks from possible schedule congestion.

### Scheduling Data

Inspect the current Supabase schema before deciding how to store scheduling information.

Reuse existing start-date, due-date, status, and task-group fields when available.

If a task has a due date but no start date, do not silently invent a real start date. Display it as a deadline-only item or use an explicitly documented visual convention.

If the existing schema cannot represent the required schedule, propose the smallest backward-compatible schema change before implementing it.

Ensure timeline dates are handled consistently, including timezone considerations.

## 5. Pomodoro Timer

Add a dedicated Pomodoro feature that helps users focus on one task at a time.

The Pomodoro interface should follow the same minimalist monochrome design.

### Timer Interface

Include:

* A clear countdown timer.
* Start, pause, resume, and reset controls.
* Focus session mode.
* Short break mode.
* Long break mode.
* A configurable focus duration.
* Configurable short and long break durations.
* A visible session progress indicator.
* The ability to associate a focus session with a specific task.
* A clear indication of the currently selected task.

Use sensible default durations:

* Focus: 25 minutes.
* Short break: 5 minutes.
* Long break: 15 minutes.

Allow users to change these durations in the timer settings.

The timer should have a strong visual hierarchy, with the countdown as the primary element. Avoid unnecessary charts, decorative rings, and distracting animations.

### Pomodoro Behavior

Implement predictable timer behavior:

* Start begins the countdown.
* Pause preserves the remaining time.
* Resume continues the countdown.
* Reset restores the current session to its configured duration.
* Completing a focus session displays a subtle completion notification.
* Users can transition to a break or start another focus session.
* The associated task remains visible throughout the session.

Avoid relying exclusively on frequent React re-renders or browser timers as the source of truth for elapsed time. Calculate remaining time from a reliable end timestamp and account for tab suspension and background throttling.

Persist enough timer state to recover gracefully from a page refresh when practical.

If the browser tab becomes inactive, the timer must not drift simply because interval callbacks were delayed.

Do not automatically mark a task as completed when its Pomodoro session ends.

### Focus Session History

If practical within the existing architecture, record completed focus sessions in Supabase.

A session record may include:

* User identifier.
* Associated task identifier, when selected.
* Session type.
* Planned duration.
* Actual completion status.
* Start and completion timestamps.

Only implement persistent history if it can be integrated cleanly with the existing schema and authentication model.

Do not add complex analytics or productivity scoring merely to justify the feature.

## 6. Supabase Configuration and Existing Credentials

**Use the Supabase project URL and anon/publishable key that are already configured in the existing project.**

Before making changes:

1. Inspect the existing Supabase client initialization.
2. Identify the current environment variable names.
3. Reuse the existing client instance.
4. Verify the current database tables and relationships.
5. Inspect existing Row Level Security policies and authentication behavior.
6. Reuse existing queries and services wherever possible.

Do not replace valid credentials with placeholders, generate new credentials, or create a second Supabase client unnecessarily.

Do not ask the user to paste credentials that are already configured in the project.

Do not overwrite `.env` or `.env.local` without first inspecting their contents and preserving the existing configuration.

If the project uses Vite, preserve the existing environment variable naming convention, typically:

* `VITE_SUPABASE_URL`
* `VITE_SUPABASE_ANON_KEY`

If the existing project uses the newer publishable-key naming convention, retain it rather than renaming variables without a reason.

The Supabase anon/publishable key is intended for client-side use when the project is secured correctly with Row Level Security. Never expose the service-role key or other privileged server secrets in the frontend.

### Data Integrity and Security

* Respect the existing authentication system.
* Ensure users can only access records they are authorized to access.
* Preserve existing table relationships and foreign keys.
* Avoid duplicate task records.
* Use appropriate error handling for failed queries and mutations.
* Verify that newly added features work with actual persisted data.
* Do not bypass RLS to make the UI appear functional.

## 7. Unified Visual System

Keep the existing monochrome art direction consistent across all features.

### Light Mode

Use warm off-white backgrounds rather than pure white, and deep charcoal text rather than pure black.

Suggested tokens:

* Background: `#F4F3EF`
* Surface: `#FCFBF8`
* Secondary surface: `#EAE9E4`
* Primary text: `#242521`
* Secondary text: `#686962`
* Border: `#DCDCD5`

### Dark Mode

Use layered charcoal surfaces rather than pure black.

Suggested tokens:

* Background: `#20211F`
* Surface: `#292A27`
* Secondary surface: `#32332F`
* Primary text: `#EAE9E3`
* Secondary text: `#B5B5AC`
* Border: `#41423D`

Maintain adequate contrast for text, controls, timeline labels, and task states.

Use the existing typography and spacing system. Prefer Inter for interface text and use Manrope for selected headings only if it improves the visual hierarchy.

The Pomodoro timer, task list, timeline, and workspace should all feel like parts of the same product.

Avoid gradients, excessive rounded cards, unnecessary shadows, colorful status chips, oversized headings, and generic dashboard decorations.

## 8. Implementation Order

Implement the work incrementally.

**Phase 1: Inspect**

* Review the existing file structure.
* Identify the current routes and layout components.
* Inspect the Supabase client, schema, relationships, and RLS.
* Map existing features to the requested experience.
* Identify missing data fields and technical constraints.

**Phase 2: Establish the application structure**

* Preserve the existing router.
* Build or refine the workspace layout.
* Establish shared UI components and design tokens.
* Ensure light and dark modes remain consistent.

**Phase 3: Improve task management**

* Implement the unified task list.
* Add inline status changes.
* Implement task detail navigation.
* Preserve existing task creation and editing behavior.

**Phase 4: Implement the timeline**

* Render actual task schedules.
* Add timeline navigation and task interactions.
* Calculate overdue items and schedule-congestion warnings.
* Handle missing start dates and incomplete scheduling information.

**Phase 5: Implement Pomodoro**

* Build the timer controls and session modes.
* Associate sessions with tasks.
* Handle pause, resume, reset, background tabs, and page refresh.
* Add session persistence if supported by the existing architecture.

**Phase 6: Verify**

* Test all routes and navigation.
* Verify CRUD operations against Supabase.
* Test permissions and RLS behavior.
* Verify the timer lifecycle.
* Check light mode and dark mode.
* Test responsive layouts.
* Fix runtime errors and regressions.

Do not attempt to implement every feature in one giant component.

Do not stop at a visual mockup. The finished features must work with the existing application and its real data.

## Final Acceptance Criteria

The application is complete when:

* The workspace provides a meaningful overview of current work.
* Every task can be opened from relevant task previews and timeline items.
* The Tasks page remains a single clean list rather than a Kanban board.
* Status can be changed directly from the task row.
* The timeline accurately visualizes available task schedules.
* Scheduling-risk indicators are derived from real task data.
* Pomodoro can start, pause, resume, reset, and transition between sessions.
* Timer behavior remains reliable when the browser tab is inactive.
* Supabase credentials, schema, authentication, and RLS are preserved and respected.
* Both themes work consistently across the entire application.
* Existing functionality remains intact.

Prioritize correctness, clarity, and everyday usability over adding more UI elements.
