# Software Requirements Specification (SRS)

## 1. Introduction

This document defines the functional and non-functional requirements for TaskCo, a task management and collaboration application for student and small-team project workflows.

## 2. Purpose

The purpose of TaskCo is to provide a unified platform where users can create projects, assign tasks, monitor status, and collaborate efficiently.

## 3. Scope

The system will support:

- user authentication
- workspace creation and membership
- task creation and prioritization
- kanban workflow management
- dark and light mode UI themes
- dashboard and board navigation

## 4. Product Perspective

TaskCo is a frontend web application built with React and Vite, designed to be lightweight, responsive, and easy to deploy.

## 5. User Classes

### 5.1 End User

A person using the product to track tasks and collaborate with others.

### 5.2 Workspace Owner

A user with permission to create or manage workspace settings and members.

## 6. Functional Requirements

### FR1: Authentication

The system shall allow a user to register and log in.

### FR2: Workspace Creation

The system shall allow an authenticated user to create a workspace.

### FR3: Workspace Membership

The system shall allow a workspace owner to manage members and visibility of workspace tasks.

### FR4: Task Creation

The system shall allow a user to create a task with title, description, priority, and dates.

### FR5: Board Workflow

The system shall support task states of To Do, In Progress, Review, and Done.

### FR6: Drag and Drop

The system shall allow users to move tasks between stages in the board view.

### FR7: Task Details

The system shall allow a user to view and edit a task in a detail modal or related view.

### FR8: Recommendation Panel

The system shall provide suggested and prioritized tasks based on internal prioritization logic.

### FR9: Theme Switching

The system shall support both light and dark UI themes.

### FR10: Dashboard

The system shall provide a workspace dashboard overview with summary activities and task references.

## 7. Performance Requirements

- The dashboard should load within a practical interactive time for local usage.
- Task movement should appear immediate to the user.
- Theme switching should update visible UI state without reload.

## 8. Usability Requirements

- The interface must be simple enough for users to understand without a manual.
- Labels and statuses must be explicit and readable.
- The app must support standard desktop interaction patterns.

## 9. Security Requirements

- Only authenticated users should access protected functions.
- Sensitive environment configuration must be stored outside the repository.

## 10. Constraints

- The application is frontend-first and designed for quick deployment.
- It uses environment configuration for backend connectivity.
- It is intended for collaborative team use, not full enterprise-scale governance.

## 11. Assumptions

- Users have access to the web app via browser.
- Workspaces are managed by a small number of active collaborators.
- Data can be stored using a managed backend or a compatible storage layer.

## 12. Acceptance Criteria

- A user can register, log in, create a workspace, and create a task.
- A task can move across columns and reflect its updated status.
- The interface remains legible in both light and dark mode.
- The dashboard and board are understandable and presented in a modern style.
