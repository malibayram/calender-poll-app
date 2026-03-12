# CalendarPoll

A simple, elegant, and focused calendar poll web application for scheduling academic meetings such as thesis defenses, jury meetings, and committee meetings.

**Live:** [calendar-poll-app.web.app](https://calendar-poll-app.web.app)

## Features

- **Poll Creation Wizard** — 3-step guided flow: Info → Schedule → Review
- **Interactive Calendar** — Click dates on a visual calendar to add them to your poll
- **Per-Day Time Configuration** — Set default time ranges or customize each day individually
- **Flexible Slot Durations** — Presets (15, 20, 30, 45, 60, 90, 120 min) or custom values
- **Copy & Apply Settings** — Copy one day's config to others, or apply defaults to all
- **Drag-to-Select Availability** — Participants click or drag to mark available time slots
- **Availability Heatmap** — Visual overlap of all participants' availability
- **Best Slot Identification** — Automatically ranks time slots by participant overlap
- **Shareable Links** — Share poll links with jury members or colleagues
- **CSV Export** — Download results as CSV
- **Bilingual (EN/TR)** — Full English and Turkish support with auto-detection
- **Google & Email Auth** — Firebase Authentication with Google sign-in and email/password
- **Responsive Design** — Works on desktop and mobile

## Tech Stack

| Layer         | Technology                          |
| ------------- | ----------------------------------- |
| Framework     | React 19                            |
| Build Tool    | Vite 8                              |
| Styling       | Tailwind CSS v4                     |
| Backend       | Firebase (Auth, Firestore, Hosting) |
| Routing       | React Router v7                     |
| i18n          | react-i18next                       |
| Date Utils    | date-fns                            |
| Notifications | react-hot-toast                     |

## Project Structure

```
src/
├── components/
│   ├── layout/        # Header, Footer, Layout, ProtectedRoute
│   ├── poll/          # SlotGrid, ResponseHeatmap, BestSlotsPanel,
│   │                  # ParticipantList, StepIndicator, DateCalendar,
│   │                  # DayTimeConfigurator
│   └── ui/            # Button, Input, Card, Modal, Badge, Logo, etc.
├── contexts/          # AuthContext
├── firebase/          # Firebase config
├── hooks/             # useDragSelect
├── i18n/              # i18next setup + EN/TR locale files
├── pages/             # LandingPage, LoginPage, RegisterPage,
│                      # CreatePollPage, MyPollsPage, PollParticipationPage,
│                      # PollResultsPage, NotFoundPage
├── services/          # auth, polls, responses (Firebase operations)
└── utils/             # slotGenerator, overlapCalculator
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A Firebase project with Authentication and Firestore enabled

### Installation

```bash
git clone https://github.com/<your-username>/calender-poll-app.git
cd calender-poll-app
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Deploy to Firebase

```bash
npm run build
firebase deploy
```

## Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Sign-in providers: Google and Email/Password
3. Create a **Firestore Database**
4. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Deploy Firestore indexes:
   ```bash
   firebase deploy --only firestore:indexes
   ```

## How It Works

1. **Organizer** creates a poll — picks dates from a calendar, configures time slots per day, and shares the generated link
2. **Participants** open the link and mark their available time slots by clicking or dragging
3. **Organizer** views results — a heatmap shows overlap, and the best available slots are automatically highlighted

## License

MIT
