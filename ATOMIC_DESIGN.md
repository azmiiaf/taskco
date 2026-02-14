# TaskCo - Atomic Design Structure

## 📐 Atomic Design Methodology

TaskCo menggunakan **Atomic Design Pattern** untuk mengorganisir komponen React secara sistematis dan scalable. Struktur ini memudahkan development, maintenance, dan reusability.

---

## 🔬 Component Hierarchy

```
src/components/
├── atoms/              # Level 1: Komponen paling basic
├── molecules/          # Level 2: Kombinasi atoms
├── organisms/          # Level 3: Komponen kompleks
├── templates/          # Level 4: Layout templates
└── pages/              # Level 5: Complete pages dengan data
```

---

## ⚛️ Level 1: Atoms

**Komponen Basic Building Blocks** - Tidak bisa dipecah lagi

### Komponen yang Tersedia:

#### `Button.jsx`
```jsx
import { Button } from '../atoms';

<Button variant="primary" size="md" icon={icon}>
  Click Me
</Button>
```

**Props:**
- `variant`: `'primary'` | `'secondary'` | `'ghost'` | `'danger'`
- `size`: `'sm'` | `'md'` | `'lg'`
- `icon`: React element untuk icon
- `fullWidth`: boolean
- Standard HTML button props

---

#### `Input.jsx`
```jsx
import { Input } from '../atoms';

<Input 
  label="Email"
  placeholder="Enter email"
  icon={<EmailIcon />}
  error="Invalid email"
/>
```

**Props:**
- `label`: string
- `icon`: React element
- `error`: string untuk error message
- Standard HTML input props

---

#### `TextArea.jsx`
```jsx
import { TextArea } from '../atoms';

<TextArea 
  label="Description"
  rows={4}
  placeholder="Enter description"
/>
```

---

#### `Select.jsx`
```jsx
import { Select } from '../atoms';

<Select 
  label="Priority"
  options={[
    { value: 'low', label: 'Low' },
    { value: 'high', label: 'High' }
  ]}
/>
```

---

#### `Badge.jsx`
```jsx
import { Badge } from '../atoms';

<Badge variant="primary">New</Badge>
<Badge variant="success">Done</Badge>
<Badge variant="todo">To Do</Badge>
```

**Variants:**
- Status: `todo`, `in-progress`, `review`, `done`
- Semantic: `default`, `primary`, `success`, `warning`, `danger`, `info`

---

#### `Avatar.jsx`
```jsx
import { Avatar } from '../atoms';

<Avatar 
  src="/path/to/image.jpg"
  alt="John Doe"
  size="md"
/>
```

**Sizes:** `sm`, `md`, `lg`, `xl`

---

#### `Card.jsx`
```jsx
import { Card } from '../atoms';

<Card hover={true}>
  {/* Content */}
</Card>
```

---

#### `Loading.jsx`
```jsx
import { Loading } from '../atoms';

<Loading size="md" />
```

---

## 🧬 Level 2: Molecules

**Kombinasi dari 2+ Atoms dengan logic sederhana**

### `Overlays.jsx`

#### Modal
```jsx
import { Modal } from '../molecules';

<Modal
  isOpen={true}
  onClose={handleClose}
  title="Create Task"
  size="lg"
  footer={
    <>
      <Button variant="secondary">Cancel</Button>
      <Button variant="primary">Save</Button>
    </>
  }
>
  {/* Modal content */}
</Modal>
```

#### Dropdown
```jsx
import { Dropdown } from '../molecules';

<Dropdown
  trigger={<Button>Options</Button>}
  align="right"
>
  {/* Dropdown items */}
</Dropdown>
```

#### EmptyState
```jsx
import { EmptyState } from '../molecules';

<EmptyState
  icon="📁"
  title="No data"
  description="Create your first item"
  action={<Button>Create</Button>}
/>
```

---

### `UserComponents.jsx`

#### UserInfo
```jsx
import { UserInfo } from '../molecules';

<UserInfo 
  user={userObject}
  showEmail={true}
  size="md"
/>
```

#### MemberList
```jsx
import { MemberList } from '../molecules';

<MemberList 
  members={membersArray}
  max={5}
  size="sm"
/>
```

---

## 🦠 Level 3: Organisms

**Komponen kompleks yang menggabungkan molecules & atoms**

### `Header.jsx`
```jsx
import { Header } from '../organisms';

<Header
  logo={<Logo />}
  title="Dashboard"
  subtitle="Manage your workspace"
  user={currentUser}
  onLogout={handleLogout}
  actions={<Button>Action</Button>}
  backButton={<BackButton />}
/>
```

---

### `WorkspaceCard.jsx`
```jsx
import { WorkspaceCard } from '../organisms';

<WorkspaceCard
  workspace={workspaceData}
  currentUserId={user.id}
  onOpen={handleOpen}
  onDelete={handleDelete}
/>
```

---

### `TaskCard.jsx`
```jsx
import { TaskCard } from '../organisms';

<TaskCard
  task={taskData}
  onClick={handleClick}
  onDragStart={handleDragStart}
  isDragging={false}
/>
```

---

### `CommentSection.jsx`
```jsx
import { CommentSection } from '../organisms';

<CommentSection
  taskId={task.id}
  currentUser={user}
/>
```

**Features:**
- Display comments list
- Add new comment
- Delete own comment
- Real-time updates

---

## 📋 Level 4: Templates

**Reusable layout templates**

### `TaskDetailModal.jsx`
Complete modal template untuk task detail dengan:
- Task metadata editing
- Status & priority management
- Assignment management
- Comment section
- Delete functionality

```jsx
import { TaskDetailModal } from '../templates';

<TaskDetailModal
  task={selectedTask}
  workspace={workspace}
  onClose={handleClose}
  onUpdate={handleUpdate}
  onDelete={handleDelete}
  user={currentUser}
/>
```

---

## 📄 Level 5: Pages

**Complete pages dengan data management**

### `AuthPage.jsx`
- Login form
- Registration form
- Form validation
- Error handling

```jsx
import { AuthPage } from '../pages';

<AuthPage onLogin={handleLogin} />
```

---

### `DashboardPage.jsx`
- Workspace grid
- Create workspace modal
- Delete workspace functionality
- Empty state

```jsx
import { DashboardPage } from '../pages';

<DashboardPage
  user={currentUser}
  onSelectWorkspace={handleSelect}
  onLogout={handleLogout}
/>
```

---

### `TaskBoardPage.jsx`
- Kanban board (4 columns)
- Drag & drop
- Create task
- Task detail modal
- Statistics

```jsx
import { TaskBoardPage } from '../pages';

<TaskBoardPage
  workspace={workspace}
  user={currentUser}
  onBack={handleBack}
/>
```

---

## 📦 Import Pattern

### ❌ **JANGAN:**
```jsx
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Card from '../atoms/Card';
```

### ✅ **GUNAKAN:**
```jsx
import { Button, Input, Card } from '../atoms';
import { Modal, EmptyState } from '../molecules';
import { Header, TaskCard } from '../organisms';
import { TaskDetailModal } from '../templates';
import { AuthPage, DashboardPage } from '../pages';
```

---

## 🎯 Best Practices

### 1. **Atoms** harus:
- Stateless (no internal state)
- Reusable
- Tidak depend pada business logic
- Accept props untuk customization

### 2. **Molecules** harus:
- Combine 2+ atoms
- Have simple logic
- Single responsibility
- Reusable across pages

### 3. **Organisms** harus:
- Complex components
- Can have internal state
- Business logic allowed
- May not be 100% reusable

### 4. **Templates** harus:
- Layout focused
- Reusable structure
- Content agnostic
- Composable

### 5. **Pages** harus:
- Data management
- API calls / storage operations
- Route specific
- Use templates & organisms

---

## 🔄 Migration Guide

Jika Anda memiliki komponen lama yang ingin direfactor:

### Step 1: Identifikasi Level
```
Is it a basic element? → Atom
Combines 2-3 atoms? → Molecule
Complex with state? → Organism
Layout template? → Template
Full page? → Page
```

### Step 2: Extract & Reorganize
1. Pindahkan file ke folder yang sesuai
2. Update imports
3. Tambahkan ke barrel export (`index.js`)
4. Update consumers

### Step 3: Test
1. Check import paths
2. Verify functionality
3. Test reusability

---

## 📊 Current Component Count

```
Atoms:      8 components
Molecules:  5 components
Organisms:  4 components
Templates:  1 component
Pages:      3 pages
```

---

## 🚀 Adding New Components

### Example: Membuat Notification Atom

1. **Buat file:** `src/components/atoms/Notification.jsx`
```jsx
import React from 'react';

export const Notification = ({ type, message, onClose }) => {
  return (
    <div className={`notification notification-${type}`}>
      <p>{message}</p>
      <button onClick={onClose}>×</button>
    </div>
  );
};
```

2. **Tambahkan ke barrel export:** `src/components/atoms/index.js`
```jsx
export { Button } from './Button';
export { Input } from './Input';
// ... other exports
export { Notification } from './Notification';  // ← Add this
```

3. **Gunakan di komponen lain:**
```jsx
import { Notification } from '../atoms';

<Notification 
  type="success"
  message="Task created!"
  onClose={handleClose}
/>
```

---

## 🎨 Styling Guidelines

### Gunakan Tailwind classes dari `index.css`:
- Base classes: `.btn`, `.input`, `.card`, `.badge`
- Utility classes: Tailwind utilities
- Custom animations: `.animate-fade-in`, `.animate-slide-in`
- Glass effect: `.glass`

### Example:
```jsx
// ✅ Good
<div className="card hover:shadow-lg">
  <Button className="btn-primary">Click</Button>
</div>

// ❌ Bad - jangan inline styles
<div style={{ background: 'red' }}>
  <button style={{ padding: '10px' }}>Click</button>
</div>
```

---

## 📝 Naming Conventions

1. **File names:** PascalCase (`Button.jsx`, `TaskCard.jsx`)
2. **Component names:** PascalCase
3. **Props:** camelCase
4. **CSS classes:** kebab-case
5. **Barrel exports:** `index.js` (bukan `index.jsx`)

---

## 🔗 Dependencies Between Levels

```
Pages
  ↓
Templates
  ↓
Organisms
  ↓
Molecules
  ↓
Atoms
```

**Rules:**
- Atoms tidak boleh import dari level lain
- Molecules hanya import atoms
- Organisms import molecules & atoms
- Templates import organisms, molecules, & atoms
- Pages import semua level

---

## 📚 Resources

- [Atomic Design by Brad Frost](https://atomicdesign.bradfrost.com/)
- [React Component Patterns](https://reactpatterns.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

**Created with ❤️ for GDSC TaskCo**
