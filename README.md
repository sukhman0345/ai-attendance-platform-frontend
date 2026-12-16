# ai-attendance-platform-frontend
Frontend application for an AI-powered Student Attendance Management System built with React.js and Vite, featuring conversational AI integration.

## Stack

React 19 · Vite · Tailwind CSS v4 · Radix UI primitives (shadcn-style components in `src/components/ui`) · Lucide icons · Framer Motion · Recharts · React Router 7.

## Running locally

The backend (`ai-attendance-platform-backend`) must be running on port 8000.

```bash
npm install
cp .env.example .env        # VITE_API_BASE_URL=http://127.0.0.1:8000
npm run dev                 # http://localhost:5173
```

Other scripts: `npm run build` (production build in `dist/`), `npm run preview`, `npm run lint`.

## Structure

```
src/
├── components/
│   ├── ui/          Design-system primitives (button, card, dialog, table, tabs…)
│   ├── common/      Page header, stat cards, loading/empty/error states, form fields, selects
│   ├── layout/      Sidebar, header, global search, notifications, user menu
│   ├── chatbot/     Floating AI School Assistant (widget, panel, messages, confirmation cards)
│   ├── charts/      Recharts wrappers with the shared chart theme
│   ├── dashboard/ students/ teachers/ attendance/ fees/ timetable/
├── context/         Session (acting user), chat state, toasts, data-version refresh
├── hooks/           useApi, useForm, useQueryParams, reference-data caches
├── layouts/         AppLayout (sidebar + header + page + global chat widget)
├── pages/           One file per route
├── routes/          Router definition (lazy-loaded pages)
├── services/        All HTTP calls; chatbotService is separate from the data services
└── lib/utils.js     Formatting helpers (₹, dates, class labels, CSV export)
```

Components never call `fetch` directly; every request goes through a file in `src/services`.

## The AI School Assistant

The floating button (bottom right, or **Ctrl/⌘ + J**) opens the assistant on every page. It sends questions to `POST /api/v1/chat`; the backend model answers only from school records using predefined tools.

Every conversation is saved on the server with its own ID. The clock icon in the panel opens **Chat history**: pick a chat to continue it where you left off, rename it or delete it. Each chat keeps its own context, also while another one is still being answered (`src/context/ChatContext.jsx`).

When the assistant proposes a change (adding a student, updating a phone number, marking attendance…), the panel shows a confirmation card with the exact before → after values. Nothing is saved until you press **Confirm**; the change is then written to the audit log and the open pages refresh.

## Parent attendance warnings

Fees: **Fees & Payments → Fee structure** holds the amounts per grade, used by the admission form and the assistant. The small button above the assistant sends feedback; admins review it under **Operations → Feedback**.

**Operations → Parent warnings** (`/attendance/warnings`) is the daily review list: students below 75% attendance whose parent can be emailed, rebuilt from the records each time the page opens. Students who dropped below on the latest school day are marked **New**, and the bell shows how many are waiting.

- **Sending:** nothing is sent automatically. Preview a single email, or tick several students and choose **Review & send**. The dialog lists every recipient before anything goes out.
- **Skip:** leaves a student off the list for a while, with a reason (e.g. medical leave).
- **Who sees what:** teachers see only their own classes. Admins can also filter by class.

## Signing in

Every page except **/login** needs a signed-in user. The access token from the backend is kept in `localStorage` until it expires and sent as `Authorization: Bearer …` with every request (`src/services/http.js`, `src/context/SessionContext.jsx`).

- **Signing out:** the account menu has **Sign out**. You are also signed out when the token expires or the backend rejects it, for example after a password change, a reset or a deactivated account. Signing out also clears the assistant conversations stored in the browser.
- **Settings:** everyone can change their own password under **Your account**. Admins also get **User accounts**, where they can add accounts, change roles, deactivate accounts and reset passwords.
- **Demo accounts:** with the seeded development data, sign in as `admin` or as a teacher's email name (e.g. `dhriti.nagarajan`), using the demo password `School@2026`. The login page shows this hint only in development builds.

Permissions are enforced by the backend. The UI only hides actions a role cannot use.
