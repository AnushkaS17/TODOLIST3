# FocusFlow - Productivity Dashboard

## Overview

FocusFlow is a comprehensive productivity application that combines task management with the Eisenhower Matrix and Pomodoro Technique for optimal focus and organization. The app is built as a Progressive Web App (PWA) with offline-first capabilities, allowing users to manage tasks, organize them using the four-quadrant Eisenhower Matrix, and track focused work sessions using an integrated Pomodoro timer.

Key features include:
- Natural language task parsing for quick task creation
- Multiple organizational views (Inbox, Today, Upcoming, Matrix)
- Drag-and-drop Eisenhower Matrix for task prioritization
- Integrated Pomodoro timer with task tracking
- Offline-first functionality with optional cloud synchronization
- Progressive Web App capabilities for mobile and desktop installation

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React-based stack with TypeScript for type safety. The frontend is built with:
- **React 18** with functional components and hooks for state management
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management and caching
- **Tailwind CSS** with **shadcn/ui** components for consistent, accessible UI design
- **Vite** as the build tool for fast development and optimized production builds

The component architecture follows a modular approach with dedicated folders for layout components, task management, timer functionality, and matrix organization features.

### Backend Architecture
The backend is implemented as a lightweight Express.js server with TypeScript:
- **Express.js** server providing RESTful API endpoints
- **In-memory storage (MemStorage)** as the primary data layer for development
- **Drizzle ORM** configured for PostgreSQL with schema definitions in the shared folder
- RESTful API design with proper error handling and validation using Zod schemas

The backend serves as both an API server and static file server for the built frontend, making it suitable for single-instance deployments.

### Data Storage Strategy
The application implements a multi-layered storage approach:
- **Primary Storage**: IndexedDB via Dexie for offline-first local data persistence
- **Local Development**: In-memory storage for rapid development and testing
- **Production/Cloud**: Optional PostgreSQL database via Drizzle ORM for persistent storage
- **Synchronization**: Optional Supabase integration for cloud sync capabilities

This approach ensures the app works entirely offline while providing optional cloud synchronization when available.

### PWA Implementation
The application is configured as a Progressive Web App with:
- **Service Worker** for offline caching and background sync
- **Web App Manifest** for installation on mobile and desktop devices
- **Cache-first strategy** for core application resources
- **Background sync** capabilities for data synchronization when connectivity returns

### Task Management System
Tasks are structured with comprehensive metadata including:
- Basic information (title, description, completion status)
- Temporal data (due dates, creation/update timestamps)
- Organizational data (priority, tags, project assignments, quadrant placement)
- Productivity tracking (Pomodoro counts, time estimates)
- Hierarchical structure (subtasks support)

The natural language parsing system uses the chrono-node library to extract due dates and times from user input, with additional parsing for priority levels and tags.

### Timer Integration
The Pomodoro timer system is deeply integrated with task management:
- Configurable work/break durations stored in user settings
- Session tracking linked to specific tasks
- Progress persistence across browser sessions
- Notification system for session completion
- Daily/weekly productivity analytics

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework with hooks and context API
- **TypeScript** - Type safety across the entire application
- **Express.js** - Backend server framework
- **Vite** - Build tool and development server

### UI and Styling
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui components** - Pre-built accessible React components
- **Radix UI primitives** - Headless UI components for complex interactions
- **Lucide React** - Icon library for consistent iconography

### Data Management
- **TanStack Query** - Server state management and caching
- **Dexie** - IndexedDB wrapper for local data persistence
- **Drizzle ORM** - Type-safe SQL database toolkit
- **Zod** - Schema validation library

### Date and Time Handling
- **date-fns** - Date manipulation and formatting utilities
- **chrono-node** - Natural language date parsing

### Optional Cloud Services
- **Supabase** - Optional backend-as-a-service for cloud sync
- **PostgreSQL** - Production database (via Neon or similar providers)

### Development and Build Tools
- **Wouter** - Lightweight routing solution
- **class-variance-authority** - Utility for managing CSS class variants
- **clsx** - Conditional CSS class name utility

The application is designed to minimize external dependencies while maintaining rich functionality, with most cloud services being optional to support free hosting scenarios.