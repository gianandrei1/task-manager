# TaskMaster Pro

A modern, responsive Task Management application built with React, Vite, Tailwind CSS, and Supabase.

## Features

- **Authentication**: Secure email and password login/registration handled via Supabase Auth.
- **Task Management**: Create, edit, delete, and toggle completion status of personal tasks.
- **Priority & Status Tracking**: Visually tag tasks with Low/Medium/High priorities and Pending/In-Progress/Completed statuses.
- **User Directory**: View a list of all registered users on the platform.
- **Search & Filtering**: Quickly filter your tasks or the user directory by text, status, and priority.
- **Modern UI**: Clean, accessible, and responsive design with a custom color palette.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/gianandrei1/task-manager.git
cd task-manager
npm install
```

### 2. Local Development
To start the local development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 🛠 Supabase Database Setup

To make the application fully functional, you need to run a few SQL commands in your Supabase project.

### 1. Create the Tasks Table
You need a `task` table to store user tasks:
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

-- Enable RLS (Row Level Security)
alter table public.task enable row level security;

-- Allow users to only see and manage their own tasks
create policy "Users can manage their own tasks"
  on public.task for all
  using (auth.uid() = user_id);
```

### 2. Create the Profiles Table (For the Users Menu)
By default, frontend applications cannot query the `auth.users` table for security reasons. Run this SQL to create a public `profiles` table that automatically syncs when a new user signs up:

```sql
-- Create the profiles table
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

-- Create trigger function
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Attach trigger
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill existing users
insert into public.profiles (id, email, created_at)
select id, email, created_at
from auth.users
on conflict (id) do nothing;
```

---

## 📖 How to Use the App

1. **Sign Up**: Create an account from the main login screen.
2. **My Tasks**: 
   - Click **New Task** to open the modal.
   - Fill in a title, optional description, and select a priority.
   - Hover over a task to click the **Edit** (pencil) icon or **Delete** (trash) icon.
   - Click the circle icon on the far left of a task to instantly toggle it as Completed.
3. **Users Menu**:
   - Navigate to the **Users** tab on the left sidebar to see all registered accounts on the platform.

---

## 🏗 Build for Production

To build the app for production deployment:
```bash
npm run build
```
The compiled files will be located in the `dist` directory.
