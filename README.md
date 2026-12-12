# EVENTORA — 3D Interactive Event Management & Ticket Booking Platform

**EVENTORA** is a modern, responsive event discovery, management, and ticket-booking web application built with **React, Three.js, Vite, Bootstrap 5, and Bootstrap Icons**.  
It is structured for seamless future integration with a **Python Django REST Framework** backend and **MySQL (`Eventora_DB`)** database.

---

## Key Features

- **3D Interactive Landing Page (`HomePage.jsx`)**
  - WebGL **Three.js** particle & orbital stage background (`HeroScene3D.jsx`) with pointer parallax.
  - Interactive rotatable **3D Digital Ticket Pass** (`Ticket3DViewer.jsx`) rendered in real time.
  - Prominent **Sign In**, **Create Account**, and **Explore Events** actions with platform overview, featured events, 6-category grid, trending events, testimonials, and newsletter subscription.
- **Explore Events & Multi-Filter Search (`EventsPage.jsx`)**
  - Live client-side search, category/city/date/price filters, sorting (upcoming, popularity, price low/high), wishlist saving, and empty-state reset.
- **Event Details & Live 3D Pass Checkout (`EventDetailsPage.jsx`)**
  - Dynamic 3D ticket card updating live with the selected ticket tier, plus quantity controls, promo coupon validation (`EVENTORA10`, `STUDENT20`), demo booking confirmation modal, and related events.
- **Authentication (`LoginPage.jsx`, `RegisterPage.jsx`)**
  - Form validation, password show/hide toggle, password strength bar, Customer/Organizer role selection, and quick demo role sign-in buttons.
- **Customer Dashboard (`CustomerDashboard.jsx`)**
  - After logging in, customers can access **Overview**, **Discover & Book Events** directly inside the dashboard, **Upcoming & Past Events**, **Booking History** with **3D Digital Pass** inspection modal, **Saved Events**, and **Profile Settings**.
- **Organizer & Admin Dashboards (`OrganizerDashboard.jsx`, `AdminDashboard.jsx`)**
  - Organizer KPIs, monthly revenue chart, validated *Create Event* form, booking management, and attendee check-in toggles.
  - Admin platform KPIs, user role/status controls, event moderation, category creation, and platform activity logs.

---

## Project Structure

```text
EVENTORA/
├── index.html                  # Vite entry HTML
├── package.json
├── vite.config.js              # Configured on http://localhost:5179
├── public/
│   └── images/                 # SVG event artwork assets
└── src/
    ├── main.jsx
    ├── App.jsx                 # Hash router & layout shell
    ├── context/
    │   └── EventoraContext.jsx # Shared state & localStorage demo store
    ├── data/
    │   └── eventoraData.js     # Sample dataset & Django API endpoint map
    ├── utils/
    │   └── formatters.js
    ├── styles/
    │   ├── style.css
    │   ├── auth.css
    │   └── dashboard.css
    ├── components/
    │   ├── HeroScene3D.jsx     # Three.js WebGL stage background
    │   ├── Ticket3DViewer.jsx  # Three.js interactive 3D ticket card
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── EventCard.jsx
    │   └── DashboardShell.jsx
    └── pages/
        ├── HomePage.jsx
        ├── EventsPage.jsx
        ├── EventDetailsPage.jsx
        ├── LoginPage.jsx
        ├── RegisterPage.jsx
        ├── CustomerDashboard.jsx
        ├── OrganizerDashboard.jsx
        └── AdminDashboard.jsx
```

---

## How to Run Locally (Port 5179)

1. Install dependencies (first time only):
   ```powershell
   npm install
   ```
2. Start the Vite development server on **`http://localhost:5179`**:
   ```powershell
   npm run dev
   ```
3. Build for production:
   ```powershell
   npm run build
   ```
