# Number Knockout - Replit.md

## Overview

Number Knockout is a fast-paced mobile reflex game built with React Native Expo. Players must tap numbered balls in ascending order before time runs out. The game features a minimalist arcade aesthetic with pastel-colored balls on a white canvas, progressive difficulty through rounds, and a credit-based life system.

**Core Gameplay Loop:**
- Tap numbered balls in sequence (1, 2, 3...)
- Clear all balls before the timer expires to advance rounds
- Mistakes cost credits; game ends when credits reach zero
- Rounds increase difficulty by adding more balls and reducing time

**Stage Progression System:**
- 3 stages with 8 rounds each, visualized as a winding path map on the home screen
- Stage progress is persisted server-side (`stage_progress` column on users table)
- Players unlock the next stage by completing all 8 rounds of the current stage
- Players can start from any unlocked stage by tapping its node on the home screen
- API: `GET/POST /api/users/:id/stage-progress` for reading/updating progress

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React Native Expo)

**Technology Stack:**
- Expo SDK 54 with React Native 0.81
- TypeScript for type safety
- React Navigation (native-stack) for screen management
- React Native Reanimated for smooth animations
- Gesture Handler for touch interactions

**Directory Structure:**
- `client/` - All frontend code with `@/` alias
- `client/screens/` - Screen components (GameScreen is the main screen)
- `client/components/game/` - Game-specific UI (Ball, HUD, TimerBar, Playfield, Modals)
- `client/game/` - Game logic (config, types, utilities)
- `client/hooks/` - Custom hooks including `useGameEngine` for core game state
- `client/navigation/` - Navigation configuration

**State Management:**
- Local React state via `useGameEngine` hook manages all game state
- AsyncStorage for persisting best score locally
- No external state management library needed

**Animation Approach:**
- Reanimated 2 shared values for performant animations
- Ball spawn/clear animations, shake effects on wrong taps
- Spring-based button interactions

### Backend (Express Server)

**Purpose:** Minimal Express server primarily for serving the web build and potential future API expansion.

**Structure:**
- `server/index.ts` - Express setup with CORS handling
- `server/routes.ts` - Route registration (currently minimal)
- `server/storage.ts` - In-memory storage interface (prepared for future use)

**Database Schema:**
- Drizzle ORM configured with PostgreSQL
- Basic users table defined in `shared/schema.ts`
- Currently unused - game state is client-side only

### Build System

**Development:**
- `expo:dev` - Starts Expo development server
- `server:dev` - Runs Express server with tsx

**Production:**
- `expo:static:build` - Builds static web bundle
- `server:prod` - Runs production server
- Custom build script in `scripts/build.js` handles deployment

### Game Configuration — Stage + Round Progression

The game uses a 3-stage system defined in `client/game/stageConfig.ts`. Each stage has 8 rounds.

**Stage 1 — Classic Sequential (ruleType: SEQUENTIAL)**
- Target sequence: 1, 2, 3, ... up to `countTargets`
- Round 1 starts with 3 targets, +1 per round up to 10
- Timer: 12s → 7s across rounds 1–8
- No decoys — only target numbers displayed

**Stage 2 — Increment Mode (ruleType: INCREMENT)**
- Target sequence: start, start+k, start+2k, ... where k is the increment
- k schedule: R1–R3 k=2, R4–R6 k=3, R7 k=4, R8 random {2,3,4}
- Starts with 6 targets, +1 per round
- Timer: 10s → 6s
- Decoys: near-miss numbers (t±1, t±k) shuffled with targets

**Stage 3 — Multiples Mode (ruleType: MULTIPLES)**
- Target sequence: X, 2X, 3X, ... where X is the base
- X schedule: R1–R2 X=2, R3–R4 X=3, R5–R6 X=4, R7 X=5, R8 random {2,3,4,5}
- Starts with 6 targets, +1 per round
- Timer: 10s → 5s
- Decoys: near-miss numbers shuffled with targets

**Stage Completion:**
- Clearing Round 8 triggers "Stage Complete!" overlay
- After Stage 3, the game loops Stage 3 from Round 1

**Key Files:**
- `client/game/stageConfig.ts` — getRoundConfig(), generateTargetSequence(), generateDisplayedNumbers(), getRuleDescription()
- `client/game/config.ts` — GAME_CONFIG (credits, ball radius, spacing)
- `client/game/types.ts` — GameData with stageIndex, roundIndex, targetSequence
- `client/hooks/useGameEngine.ts` — Core game state machine with stage progression

## External Dependencies

### Third-Party Packages
- **expo-haptics** - Vibration feedback on ball taps
- **@react-native-async-storage/async-storage** - Local persistence for best scores
- **react-native-reanimated** - 60fps animations
- **react-native-gesture-handler** - Touch handling
- **@tanstack/react-query** - Prepared for future API integration

### Database
- **PostgreSQL** via Drizzle ORM - Configured but not actively used in V1
- Schema supports user accounts for future multiplayer/leaderboards

### Build Tools
- **esbuild** - Server bundling
- **tsx** - TypeScript execution for development

### Design System
- Custom theme constants in `client/constants/theme.ts`
- GameColors palette with pastel ball colors
- Nunito font family via `@expo-google-fonts/nunito`