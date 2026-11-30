# TaskMaster — Architecture

## Product

TaskMaster is a production-ready personal task management Progressive Web App.

The application should eventually support:

- User authentication
- Personal task management
- Recurring tasks
- Due dates
- Task priorities
- Task categories
- Search and filtering
- Productivity statistics
- Notifications
- Offline support
- PWA installation
- AI assistant
- Cross-device synchronization

## Technology

- React
- Vite
- JavaScript
- Tailwind CSS
- Supabase
- React Router
- Lucide React
- Vite PWA
- Vercel

## Architecture Principles

1. Components must be small and reusable.
2. Business logic must not live inside large UI components.
3. Supabase access must be isolated inside service modules.
4. Authentication must be handled through a dedicated auth service/context.
5. UI components must not directly contain database queries.
6. Avoid duplicated logic.
7. Prefer composition over large components.
8. Do not introduce unnecessary dependencies.
9. The application must be responsive from mobile-first upward.
10. Accessibility is a first-class requirement.
11. Dark mode must be supported from the foundation.
12. PWA functionality must be designed into the application rather than added as an afterthought.

## Planned Structure

src/
├── components/
├── pages/
├── layouts/
├── hooks/
├── services/
├── context/
├── lib/
├── utils/
├── styles/
├── App.jsx
└── main.jsx

## Services

services/
├── authService.js
├── taskService.js
└── profileService.js

## Initial Pages

/
    Dashboard

/login
    Login

/register
    Registration

/settings
    Settings

/profile
    Profile

## Authentication

Supabase Auth will provide:

- Email/password registration
- Login
- Logout
- Password recovery
- Persistent sessions

All user-owned data must be associated with the authenticated user's ID.

## Database

Supabase PostgreSQL will be the source of truth.

Row Level Security must ensure:

Users can only access their own data.

## Design

TaskMaster should feel:

- Modern
- Calm
- Professional
- Accessible
- Fast
- Minimal

Avoid excessive colors, gradients, glassmorphism, or visual clutter.

Primary:
#4F46E5

Accent:
#06B6D4

Light background:
#FAFAFA

Dark background:
#09090B

Primary text:
#18181B

Dark text:
#FAFAFA

Use neutral shades for everything else.

## Engineering Rule

Do not implement future features prematurely.

Build the foundation first.

Every feature should have a clear architectural home before implementation.

