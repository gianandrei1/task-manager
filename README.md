# TaskMaster Pro

A modern, responsive **Task Management Application** built with **React, Vite, Tailwind CSS, and Supabase**.

🌐 **Live Demo:** https://task-manager-olive-nine-19.vercel.app/

## ✨ Features

* **Authentication** — Secure email and password login/registration using Supabase Auth.
* **Task Management** — Create, edit, delete, and toggle completion status of personal tasks.
* **Priority & Status Tracking** — Organize tasks by Low, Medium, and High priority, with Pending, In-Progress, and Completed statuses.
* **User Directory** — View registered users on the platform.
* **Search & Filtering** — Quickly search and filter tasks or users by relevant information.
* **Responsive UI** — Clean, modern, and responsive interface designed for desktop and mobile devices.

## 🛠️ Tech Stack

* **Frontend:** React + Vite
* **Styling:** Tailwind CSS
* **Backend & Database:** Supabase
* **Authentication:** Supabase Auth
* **Deployment:** Vercel

---

## 🚀 Getting Started

### Prerequisites

Make sure you have **Node.js** installed on your machine.

### 1. Clone the Repository

```bash
git clone https://github.com/gianandrei1/task-manager.git
cd task-manager
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:5173
```

---

## 🗄️ Supabase Database Setup

To make the application fully functional, configure the required tables and Row Level Security policies in your Supabase project.

### 1. Create the Tasks Table

```sql
create table public.task (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  priority text default 'medium',
  status text default 'pending',
  created_at timestamp with time zone default now()
);

alter table public.task enable row level security;

create policy "Users can manage their own tasks"
  on public.task for all
  using (auth.uid() = user_id);
```

### 2. Create the Profiles Table

The `profiles` table is used to display registered users without directly exposing the `auth.users` table.

```sql
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  full_name text,
  username text,
  created_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

create policy "Authenticated users can view all profiles"
  on public.profiles for select
  using (auth.role() = 'authenticated');
```

### 3. Automatically Create Profiles for New Users

```sql
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### 4. Backfill Existing Users

```sql
insert into public.profiles (id, email, created_at)
select id, email, created_at
from auth.users
on conflict (id) do nothing;
```

---

## 📖 How to Use

### 🔐 Authentication

1. Open the application.
2. Create an account using the registration form.
3. Log in using your email and password.

### 📋 Task Management

1. Open **My Tasks** from the sidebar.
2. Click **New Task** to create a task.
3. Enter a title and optional description.
4. Select the task priority and status.
5. Use the **Edit** icon to modify a task.
6. Use the **Delete** icon to remove a task.
7. Click the completion icon to mark a task as completed.

### 👥 Users

Navigate to the **Users** section from the sidebar to view registered users on the platform.

---

## 📁 Project Structure

```text
task-manager/
├── src/
│   ├── components/
│   ├── pages/
│   ├── lib/
│   ├── App.*
│   └── main.*
├── public/
├── package.json
├── vite.config.*
└── README.md
```

---

## 🌐 Live Application

**TaskMaster Pro:**
https://task-manager-olive-nine-19.vercel.app/

---


