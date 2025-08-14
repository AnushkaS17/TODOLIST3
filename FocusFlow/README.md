# FocusFlow - Productivity Dashboard

A comprehensive productivity application that combines task management with the Eisenhower Matrix and Pomodoro Technique for optimal focus and organization.

## Features

### 🎯 Task Management
- **Natural Language Parsing**: Add tasks like "Send invoice Friday 3pm #work !high"
- **Multiple Views**: Inbox, Today, Upcoming, and Matrix views
- **Smart Organization**: Auto-categorization using priority and due date heuristics
- **Rich Task Details**: Description, subtasks, tags, projects, and time tracking

### 📊 Eisenhower Matrix
- **Four Quadrants**: Do Now, Schedule, Delegate, Eliminate
- **Drag & Drop**: Easily move tasks between quadrants
- **Visual Organization**: Color-coded priority system
- **Auto-Assignment**: AI-powered quadrant suggestions

### ⏱️ Pomodoro Timer
- **Customizable Durations**: Adjust work and break periods
- **Task Integration**: Start timer from any task
- **Session Tracking**: Track completed pomodoros per task
- **Smart Breaks**: Automatic long breaks after set intervals

### 📱 Progressive Web App
- **Offline First**: Works without internet connection
- **Installable**: Add to home screen on mobile and desktop
- **Background Sync**: Sync data when connection returns
- **Push Notifications**: Timer completion alerts

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Wouter** for routing
- **TanStack Query** for state management
- **Dexie** for IndexedDB storage

### Backend
- **Express.js** with TypeScript
- **In-memory storage** (MemStorage)
- **Optional Supabase sync** (cloud storage)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd focusflow
