<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=E78A53&height=180&section=header&text=Field%20Survey%20App&fontSize=42&fontColor=FFFFFF&fontAlignY=38&animation=fadeIn" width="100%" alt="Header Wave" />

  <p align="center">
    <strong>An Enterprise-Grade Mobile Application for Field Data Collection and Survey Management</strong>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Expo-v52.0-E78A53?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/React_Native-v0.76-121113?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo_Router-v4.0-E78A53?style=for-the-badge&logo=expo&logoColor=white" alt="Expo Router" />
    <img src="https://img.shields.io/badge/JavaScript-ES6+-121113?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="JavaScript" />
    <img src="https://img.shields.io/badge/License-MIT-E78A53?style=for-the-badge" alt="License" />
  </p>
</div>

---

## Executive Overview

Field Survey App is a robust cross-platform mobile solution engineered for field operations, data collection, and real-time site audit management. Built on React Native and Expo Router, the application delivers a seamless experience with offline-first data persistence, location awareness, multimedia integration, and modular workflow management.

The UI architecture follows clean design tokens with warm orange primary accents (`#E78A53`), slate neutrals, and full support for dynamic Light and Dark theme modes.

---

## Core Capabilities

### Dashboard & Analytics
* Real-time metrics overview with dynamic greetings and daily survey progress trackers.
* Quick-action shortcuts for swift survey creation and recent submission audits.
* Compact student and site inspector profile cards.

### Survey Data Engine
* Interactive multi-step survey submission workflow.
* Dynamic priority classification (Low, Medium, High).
* Integrated custom date pickers and validated form input modules.
* Comprehensive survey history with detailed view capabilities.

### Device Hardware Integration
* **Location Services**: Geolocation coordinate tracking for survey site verification.
* **Camera System**: Direct photo capturing and site evidence attachment.
* **Contacts Access**: Fast lookup and assignment of survey supervisors or clients.
* **Clipboard Utilities**: Rapid data copying and payload sharing across tools.
* **Notification System**: Status updates and local push notification dispatch.

---

## Tech Stack & Architecture

### Core Technologies
* **Framework**: React Native with Expo SDK 52+
* **Routing**: Expo Router (File-based navigation with Drawer + Bottom Tabs)
* **State Management**: React Context API (Modular Providers)
* **Storage**: Async Storage persistent local cache
* **Styling System**: Dynamic Design Tokens (Colors, Typography, Spacing, Radii)

### Application Architecture

```
field-survey-app/
├── assets/                 # App assets, branding icons, tab assets
│   ├── expo.icon/          # Native adaptive icons and background assets
│   └── images/             # UI image assets and custom tab icons
└── src/
    ├── app/                # Expo Router routes (file-based navigation)
    │   ├── (drawer)/       # Drawer menu screens (Settings, Camera, Location...)
    │   │   └── (tabs)/     # Bottom tab screens (Dashboard, History, New Survey...)
    │   └── survey/         # Dynamic route for survey details [id].jsx
    ├── components/         # Reusable UI components (Button, Card, Modals...)
    ├── constants/          # Design tokens (colors, typography, spacing, radii)
    ├── features/           # Feature-based domain modules
    │   ├── dashboard/      # Dashboard components and custom hooks
    │   └── survey-form/    # Survey creation components and validation logic
    ├── providers/          # Global context providers (Theme, Survey, Profile...)
    ├── services/           # Async storage and data service helpers
    ├── theme/              # Centralized theme context and theme configuration
    ├── types/              # Domain data model definitions
    └── utils/              # Helper utilities (date formatting, unique ID generation)
```

---

## State Management Architecture

The project relies on clean Context Providers for localized and global state encapsulation:

1. **ThemeProvider**: Controls application-wide dark and light visual themes using predefined token sets.
2. **SurveyProvider**: Handles survey state creation, retrieval, filtering, and local persistence.
3. **ProfileProvider**: Manages active inspector profile metadata.
4. **NotificationProvider**: Coordinates local system banners and operational alerts.

---

## Getting Started

### Prerequisites

Ensure you have Node.js (v18+) and npm installed on your system.

* Node.js LTS version
* Expo Go app on mobile device OR Android Studio / Xcode for emulators

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mananjani2102/Field-Survey-App.git
   ```

2. Navigate into the project directory:
   ```bash
   cd Field-Survey-App
   ```

3. Install project dependencies:
   ```bash
   npm install
   ```

4. Launch the Expo development server:
   ```bash
   npx expo start
   ```

### Execution Options

* Press `a` to run on Android Emulator.
* Press `i` to run on iOS Simulator.
* Scan the QR code using Expo Go (Android) or Camera app (iOS) to test on a physical device.

---

## Code Quality & Standards

This repository adheres to strict linting rules and code organization practices:

* **ESLint Configuration**: Pre-configured linting rules via `eslint.config.js`.
* **TypeScript Support**: Configured TypeScript type definitions in `tsconfig.json`.
* **Clean Code**: Feature-folder separation separating view layers from hooks and business logic.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for complete details.

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=E78A53&height=120&section=footer" width="100%" alt="Footer Wave" />
</div>
