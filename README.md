# TaskBoard: CodeAlpha Task 3 - Project Management Tool

A collaborative project management web application, similar to Trello, where users create group projects, add members, create task cards on a board, assign tasks, move tasks between columns, and discuss tasks through comments.

Built as **Task 3** of the CodeAlpha Full Stack Development Internship.

---

## Features

- Register and login with JWT authentication (passwords hashed with bcrypt)
- Create group projects with a name and description
- Add team members by email (owner only)
- Project board with three columns: **To Do**, **In Progress**, **Done**
- Create, edit status, assign, and delete task cards
- Comment on each task to communicate with the team
- Only project members can see and change a project's tasks
- Only the project owner can add members or delete the project

---

## Tech Stack

| Layer    | Technology                       |
|----------|----------------------------------|
| Frontend | HTML, CSS, JavaScript            |
| Backend  | Node.js, Express.js              |
| Database | MongoDB Atlas with Mongoose      |
| Auth     | JSON Web Tokens (JWT), bcryptjs  |

---

## Project Structure

```
CodeAlpha_ProjectManager/
├── backend/
│   ├── middleware/auth.js       # Verifies JWT token
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Project.js           # Project schema (owner and members)
│   │   ├── Task.js              # Task card schema
│   │   └── Comment.js           # Task comment schema
│   ├── routes/
│   │   ├── auth.js              # Register and login
│   │   ├── projects.js          # Projects and members
│   │   └── tasks.js             # Tasks and comments
│   ├── utils/access.js          # Membership check
│   └── server.js                # Express server and DB connection
├── frontend/
│   ├── css/style.css
│   ├── js/
│   │   ├── common.js            # Shared helpers and navbar
│   │   ├── auth.js              # Register and login
│   │   ├── dashboard.js         # Projects list
│   │   └── project.js           # Board, tasks, members, comments
│   ├── auth.html
│   ├── index.html               # Dashboard (projects)
│   └── project.html             # Project board
├── .gitignore
├── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint                          | Description                        | Auth  |
|--------|-----------------------------------|------------------------------------|-------|
| POST   | `/api/auth/register`              | Register a new user                | No    |
| POST   | `/api/auth/login`                 | Login and receive a token          | No    |
| GET    | `/api/projects`                   | Projects you own or are a member of | Yes   |
| POST   | `/api/projects`                   | Create a project                   | Yes   |
| GET    | `/api/projects/:id`               | Project details and members        | Yes   |
| POST   | `/api/projects/:id/members`       | Add a member by email (owner)      | Yes   |
| DELETE | `/api/projects/:id`               | Delete a project (owner)           | Yes   |
| GET    | `/api/tasks/project/:projectId`   | Get all tasks of a project         | Yes   |
| POST   | `/api/tasks/project/:projectId`   | Create a task                      | Yes   |
| PUT    | `/api/tasks/:id`                  | Update title, status, or assignee  | Yes   |
| DELETE | `/api/tasks/:id`                  | Delete a task                      | Yes   |
| GET    | `/api/tasks/:id/comments`         | Get comments of a task             | Yes   |
| POST   | `/api/tasks/:id/comments`         | Add a comment to a task            | Yes   |

---

## Database Models

- **User:** `name`, `email`, `password` (hashed)
- **Project:** `name`, `description`, `owner`, `members`
- **Task:** `title`, `description`, `project`, `status` (todo, doing, done), `assignee`, `createdBy`
- **Comment:** `task`, `author`, `text`

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- VS Code with the **Live Server** extension (for the frontend)

### 1. Clone the repository

```bash
git clone https://github.com/USERNAME/CodeAlpha_ProjectManager.git
cd CodeAlpha_ProjectManager
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the `.env` file

Create a file named `.env` in the root folder:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/projectmanager?retryWrites=true&w=majority
JWT_SECRET=your_secret_key
```

> `.env` contains secrets and must never be uploaded to GitHub.

### 4. Start the server

```bash
npm run dev
```

Expected output:

```
MongoDB connected successfully!
Server running on http://localhost:5000
```

### 5. Open the frontend

Open `frontend/auth.html` with VS Code **Live Server**, register, and start creating projects.

---

## How to Test

1. Register two users, for example `Ali` and `Sara`.
2. Login as Ali, create a project, and open it.
3. Add Sara as a member using her email.
4. Create a task, assign it to Sara, and set its status.
5. Logout, login as Sara, and open the project. Move the task to **Done** and add a comment.
6. Login as Ali and check the comment and status change.

---

## Author

**Ashraf Khan**
CodeAlpha Full Stack Development Intern
