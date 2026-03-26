<div align="center">
  <img src="./assets/icon.png" width="150" alt="Loup Garou Logo" />
  <h1>🐺 Loup Garou Leader</h1>
  <p><strong>A Modern, Multiplayer-Ready Game Engine for Werewolf (Mafia)</strong></p>

  [![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
  [![Expo](https://img.shields.io/badge/Expo-1B1F23?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Zustand](https://img.shields.io/badge/Zustand-Bear-brown?style=for-the-badge)](https://github.com/pmndrs/zustand)
</div>

<hr />

## 📖 Overview

**Loup Garou Leader** is a comprehensive, feature-rich companion and orchestrator app for the classic party game *Werewolf* (Loup-Garou). Designed to handle games ranging from small groups to massive 50-player events, this application automates the complex mechanics of the night phase, validates win conditions, and seamlessly syncs game states across local networks.

Whether you're hosting a casual game with friends or a chaotic expert-level match, Loup Garou Leader acts as the ultimate digital Game Master.

---

## ✨ Core Features

### 🎭 Extensive Role Library (v3.0 Engine)
Supports **over 40 unique roles**, mathematically balanced across 4 distinct factions (Village, Werewolf, Solo, and Lovers). 
- **Advanced Werewolves:** Includes *Alpha Loup-Garou*, *Loup Rouge* (blocker), *Loup Noir* (silencer), *Loup Blanc* (solo killer), and the *Grand Méchant Loup*.
- **Special Villagers:** *Commissaire*, *Juge Bègue*, *Corbeau*, *Renard*, and the classic *Voyante* & *Sorcière*.
- **Solo Factions:** Features independent win conditions for roles like the *Joueur de Flûte* (Pied Piper) and the *Ange*.

### 🧠 Smart Game Engine
- **Dynamic Auto-Balance:** The engine automatically suggests optimal role distributions based on player count and selected difficulty (`Beginner`, `Standard`, `Chaos`, `Expert`).
- **Strict Night Phase Resolution:** Automatically handles the intricate Wake Order (e.g., *Commissaire* wakes safely before *Loups*, *Cupidon* triggers only on Night 1). 
- **Instant Victory Detection:** Real-time state calculations to determine Villager victories, Werewolf domination, or obscure Solo wins.

### 📶 Local Area Multiplayer Sync
Built with `react-native-tcp-socket`, allowing multiple devices on the same Wi-Fi network to hook into the game state simultaneously without relying on external cloud servers, ensuring zero latency and privacy.

### 🌍 Internationalization (i18n)
Full support for multiple languages out of the box (currently optimized for French and English), ensuring accessibility for diverse groups.

---

## 🏗️ Architecture & Tech Stack

This project strictly adheres to modern React Native best practices, utilizing an Expo-managed workflow (SDK 55).

- **UI & Routing:** Built with **Expo Router** for file-based navigation. 
- **Performance:** Animations and gestures are hardware-accelerated via **React Native Reanimated** and **Gesture Handler**.
- **State Management:** **Zustand** is chosen over Redux for boilerplate-free, high-performance global state management (`gameStore.ts`, `multiplayerStore.ts`, `settingsStore.ts`).
- **Persistence:** Combines **Expo SQLite** and **AsyncStorage** for resilient local data caching, ensuring game sessions are safe from accidental app closures.
- **Type Safety:** 100% **TypeScript** coverage, providing strict schemas for Factions, Roles, and Player Mutations.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v22+ recommended)
- `npm` or `yarn`
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### Local Development Setup

1. **Clone and Install:**
   ```bash
   git clone <repository-url>
   cd loup-garou
   npm install
   ```

2. **Run the Development Server:**
   ```bash
   npm start
   # or explicitly target a platform:
   npm run ios
   npm run android
   ```

3. **Build for Production (Android Custom Script):**
   The project includes a custom Gradle prebuild script to handle specific JNI/CMake bindings needed for local sockets.
   ```bash
   npm run build:android-release
   ```

---

## 📁 Project Structure

```text
loup-garou/
├── app/                  # Expo Router views and navigation layouts
│   ├── (tabs)/           # Bottom tab navigators
│   └── game/             # Game-specific screens (Day cycle, Night cycle, Setup)
├── assets/               # Local images, fonts (Cairo), and app icons
├── components/           # Reusable presentational generic UI components
├── data/                 # Static data layer (e.g., roles.ts containing all 40+ role configurations)
├── hooks/                # Custom React hooks for isolated business logic
├── i18n/                 # Localization JSON dictionaries
├── store/                # Zustand global state slices
├── types/                # Strict TypeScript interfaces and enums
├── utils/                # Pure helper functions (gameLogic.ts, auto-balancer)
├── scripts/              # Build scripts and automations (fix-android-codegen.sh)
└── docs/                 # Product Requirement Documents and Advanced Addendums
```

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
