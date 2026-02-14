# TaskCo - GDSC Collaboration Platform

<div align="center">

![TaskCo](.github/banner.png)

**A modern task management and collaboration platform built for Google Developer Student Clubs (GDSC)**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## 🌟 Features

### 🔐 Authentication
- **Login & Register** - Secure user authentication system
- **User Profiles** - Avatar generation and profile management
- **Session Management** - Persistent login state

### 📊 Workspace Management
- **Create Workspaces** - Organize projects by teams or initiatives
- **Multi-member Support** - Collaborate with your GDSC team
- **Owner Controls** - Manage workspace settings and permissions
- **Beautiful Dashboard** - Overview of all your workspaces

### ✅ Task Management
- **Kanban Board** - Visual task organization with 4 columns:
  - 📋 To Do
  - ⚡ In Progress
  - 👀 Review
  - ✅ Done
- **Drag & Drop** - Intuitive task status updates
- **Priority Levels** - Low, Medium, High priority tasks
- **Task Assignment** - Assign tasks to team members
- **Rich Descriptions** - Detailed task information
- **Tags & Labels** - Organize tasks with custom tags

### 👥 Collaboration Features
- **Comments System** - Discuss tasks with your team
- **Real-time Updates** - See changes as they happen
- **Member Mentions** - Track who's working on what
- **Activity Tracking** - See who created and modified tasks

### 🎨 Modern UI/UX
- **Dark Mode** - Eye-friendly dark theme
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Glassmorphism** - Modern frosted glass effects
- **Smooth Animations** - Polished micro-interactions
- **Gradient Accents** - Beautiful indigo/purple color scheme
- **Custom Typography** - Inter & Space Grotesk fonts

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/taskco.git

# Navigate to project directory
cd taskco

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

---

## 📁 Project Structure

```
taskco/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthPage.jsx          # Login & Registration
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx         # Workspace Dashboard
│   │   ├── tasks/
│   │   │   ├── TaskBoard.jsx         # Kanban Board
│   │   │   ├── TaskCard.jsx          # Individual Task Card
│   │   │   └── TaskDetail.jsx        # Task Detail Modal
│   │   └── ui/
│   │       └── index.jsx             # Reusable UI Components
│   ├── utils/
│   │   └── storage.js                # LocalStorage Management
│   ├── App.jsx                       # Main App Component
│   ├── main.jsx                      # React Entry Point
│   └── index.css                     # Global Styles & Design System
├── index.html                        # HTML Template
├── package.json                      # Dependencies
├── vite.config.js                    # Vite Configuration
└── README.md                         # This file
```

---

## 🎨 Design System

### Color Palette

```css
Primary (Indigo):   #6366f1
Secondary (Purple): #8b5cf6
Accent (Cyan):      #06b6d4

Background Dark:    #0f172a
Background Medium:  #1e293b
Background Light:   #334155

Text Primary:       #f8fafc
Text Secondary:     #cbd5e1
Text Muted:         #94a3b8
```

### Typography
- **Headings**: Space Grotesk (700)
- **Body**: Inter (300-800)

### Component Library
- Button (Primary, Secondary, Ghost, Danger)
- Input, TextArea, Select
- Card, Badge, Avatar
- Modal, Dropdown
- Loading, EmptyState

---

## 💾 Data Storage

Currently using **localStorage** for data persistence. The storage layer is designed for easy migration to **Supabase** in the future.

### Storage Structure
```javascript
// Users
taskco_user: Current logged-in user
taskco_all_users: All registered users

// Workspaces
taskco_workspaces: All workspaces

// Tasks
taskco_tasks: All tasks across workspaces

// Comments
taskco_comments: All task comments
```

---

## 🔄 Future Enhancements

### Phase 1 - Backend Integration
- [ ] Migrate to Supabase
- [ ] Real-time synchronization
- [ ] Proper authentication with JWT
- [ ] File attachments for tasks

### Phase 2 - Advanced Features
- [ ] Real-time notifications
- [ ] Email invitations
- [ ] Task templates
- [ ] Custom workflows
- [ ] Advanced filtering & search
- [ ] Calendar view
- [ ] Time tracking
- [ ] Reports & analytics

### Phase 3 - Collaboration
- [ ] @mentions in comments
- [ ] Activity feed
- [ ] Task dependencies
- [ ] Subtasks
- [ ] Custom fields
- [ ] Integrations (Slack, Discord)

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 18.3
- **Build Tool**: Vite 5.4
- **Styling**: Tailwind CSS 4.1 + Custom CSS
- **State Management**: React Hooks
- **Data Storage**: LocalStorage (Supabase ready)
- **Fonts**: Google Fonts (Inter, Space Grotesk)

---

## 📱 Responsive Breakpoints

```css
Mobile:  < 640px
Tablet:  640px - 1024px
Desktop: > 1024px
```

---

## 🎯 Usage Guide

### Creating Your First Workspace

1. **Register** - Create an account with your email
2. **Create Workspace** - Click "Create New Workspace"
3. **Add Details** - Name your workspace and add description
4. **Start Collaborating** - Invite team members

### Managing Tasks

1. **Create Task** - Click "New Task" button
2. **Fill Details** - Add title, description, priority
3. **Assign Member** - Select team member
4. **Drag & Drop** - Move tasks between columns
5. **Add Comments** - Collaborate on task details

### Keyboard Shortcuts

- `Esc` - Close modals
- Click & Drag - Move tasks
- Enter - Submit forms

---

## 🤝 Contributing

We welcome contributions from the GDSC community!

```bash
# Fork the repository
# Create your feature branch
git checkout -b feature/AmazingFeature

# Commit your changes
git commit -m 'Add some AmazingFeature'

# Push to the branch
git push origin feature/AmazingFeature

# Open a Pull Request
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

Built with ❤️ for the **Google Developer Student Clubs** community

---

## 🐛 Known Issues

- localStorage has size limitations (~5-10MB)
- No server-side validation yet
- Single-device only (no sync)

These will be resolved with Supabase integration.

---

## 📞 Support

For support, email gdsc@example.com or join our Discord community.

---

## 🙏 Acknowledgments

- GDSC for inspiration
- React community for amazing tools
- All contributors and users

---

<div align="center">

**Made with ⚡ by GDSC DevTeam**

[Website](https://taskco.example.com) • [Demo](https://demo.taskco.example.com) • [Documentation](https://docs.taskco.example.com)

</div>
