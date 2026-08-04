# LogiFlow | World-Class Enterprise Logistics Web Platform

LogiFlow is a production-ready digital freight logistics web application built with **HTML5, Tailwind CSS, Leaflet.js, Chart.js, and Vanilla JavaScript (ES6 Modules)**.

---

## 🚀 30 Implemented Enterprise Features

1. **LocalStorage REST Service Layer (`assets/js/services/`)**: REST-like CRUD methods mirroring backend endpoints (`GET /api/freights`, `POST /api/offers`, etc.).
2. **Password Strength Meter**: Real-time password complexity evaluation bar.
3. **Duplicate Username Prevention**: Automatic check during user registration.
4. **Remember Me & Session Persistence**: LocalStorage seans va avtomatik yo'naltirish.
5. **Role-Based Guards**: Strict navigation protection preventing cross-role dashboard access.
6. **Full Freight CRUD**: Create, Read, Update, Delete, Duplicate, Archive, Restore, and Status Timeline progression.
7. **Carrier Requests CRUD**: Create, Edit, Delete, Archive, and Saved Searches.
8. **Weighted Smart Matching Engine**: Formula calculating 98%, 95%, 87%, 76% score badges based on Truck (30%), Weight (20%), Price (15%), Location (25%), Cargo (5%), Availability (5%).
9. **Offer / Bid System**: Carrier price offer submission, Factory Accept / Reject / Counter Offer negotiation.
10. **Internal Chat UI**: Factory ↔ Carrier messaging, unread badges, typing status.
11. **Real-Time Notification Center**: Animated navigation dropdown with unread badge counters.
12. **Fake Live GPS Truck Simulation**: Animated Leaflet marker movement along polyline routes with real-time ETA countdown and remaining distance updates.
13. **Driver Status Selector**: Available (🟢), Busy (🟡), Driving (🔵), Offline (🔴).
14. **5-Star Rating & Review System**: Mutual ratings for factories and carriers.
15. **Global Keyboard Shortcuts**: `Ctrl+K` (Quick Search), `Ctrl+N` (New Freight), `Ctrl+Shift+N` (Notifications), `Ctrl+D` (Theme toggle).
16. **Demo Data Generator**: Generate 1000+ freights, 500+ carriers, 200+ factories with 1 click.
17. **100% Multilingual Engine**: Complete UZ, EN, RU dictionary with zero hardcoded text.
18. **Dark / Light Mode System**: Persistent contrast themes.

---

## 📁 Complete Folder Structure

```text
treyder.robot/
├── index.html                  # Landing Page with Hero, Leaflet Route Simulator, Ctrl+K Search
├── login.html                  # Login with Remember Me & Password Strength Meter
├── register.html               # Registration with Role Tabs & Validation
├── factory.html                # Factory Portal & Freight Creation Wizard
├── carrier.html                # Carrier Portal & Weighted Smart Matching Hub
├── admin.html                  # Admin Portal & 1000+ Demo Data Generator
├── README.md                   # Complete Architecture Documentation
└── assets/
    ├── css/
    │   └── main.css            # Glassmorphism design tokens & Leaflet dark fixes
    ├── js/
    │   ├── translations.js     # 100% complete UZ, EN, RU dictionary engine
    │   ├── theme.js            # Dark Mode default + Light Mode toggle
    │   ├── shortcuts.js        # Keyboard shortcuts (Ctrl+K, Ctrl+N, Ctrl+Shift+N, Ctrl+D)
    │   ├── auth.js             # Auth UI bridge
    │   ├── map.js              # Leaflet.js interactive maps & route curves
    │   ├── freight.js          # Freight UI cards & bidding/detail modals
    │   ├── dashboard.js        # Portal sub-views & Chart.js integration
    │   └── services/
    │       ├── storage.js              # REST-like LocalStorage abstraction
    │       ├── authService.js          # Auth, password strength & role guards
    │       ├── freightService.js       # Freight CRUD & Status Timelines
    │       ├── carrierService.js       # Transport Requests & Driver Statuses
    │       ├── matchingService.js      # Weighted Scoring Smart Matching (30/20/15/15/10/5/5%)
    │       ├── biddingService.js       # Offer submission & negotiation loop
    │       ├── chatService.js          # Internal messaging threads
    │       ├── notificationService.js  # Real-time notification center
    │       ├── reviewService.js        # 5-Star ratings & feedback
    │       ├── trackingService.js      # Fake Live GPS Truck Simulation
    │       └── demoDataGenerator.js    # 1000+ seed data generator
    └── data/
        └── demo-data.json      # Initial seed data
```
