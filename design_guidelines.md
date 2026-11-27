# Number Knockout — Design Guidelines

## Brand Identity
**Purpose**: A fast-paced reflex game testing numerical sequencing under pressure  
**Aesthetic**: Minimalist arcade — stark white canvas with playful pastel accents, bold typography, and instant feedback  
**Memorable Element**: The satisfying pop of clearing numbered balls in perfect sequence, combined with the anxiety of the countdown timer

## Navigation Architecture
**Root Navigation**: Stack-only (single-screen game with modals)

**Screens**:
1. **Home/Start Screen** (initial) - Welcome screen with game title, preview balls, best score, and Start Game button
2. **Game Screen** (main) - Active gameplay area
3. **Game Over Modal** - End state with Play Again and Home options

## Screen-by-Screen Specifications

### Game Screen
**Purpose**: Core gameplay — tap numbered balls in ascending order before time expires

**Layout**:
- Header: Custom, transparent
  - Left: "ROUND [number]" label in small caps
  - Right: "Credits: [number]" with visual indicator (dots or number)
  - No back button (game is always active)
  - No search bar
- Main content area: 
  - Root view is NOT scrollable (fixed playfield)
  - HUD bar below header showing:
    - "SCORE [number]" left-aligned
    - "BEST [number]" right-aligned
  - Power-up bar: Rounded pill containing "TAP ALL: +1" with colored dot indicator
  - Timer bar: Horizontal progress bar showing remaining time (e.g., "2.5s")
  - Playfield: Grid/random placement of circular balls with numbers
  - Floating element: None
- Safe area insets:
  - Top: headerHeight + Spacing.lg (HUD is part of content)
  - Bottom: insets.bottom + Spacing.lg

**Components**:
- Circular ball buttons (pastel fill, grey stroke, centered number)
- Timer progress bar (blue fill, grey background)
- Power-up pill button (colored fill when active, grey when disabled)
- Round/credit/score labels (small caps for labels, bold numbers)

**Empty States**: N/A (always has balls during gameplay)

**Animations**:
- Ball spawn: Fade in on round start
- Correct tap: Shrink + fade out
- Wrong tap: Shake + red flash, then reset round
- Timer: Smooth countdown with color change when < 1s remaining

### Home/Start Screen
**Purpose**: Welcome screen and entry point to the game

**Layout**:
- Title section: "NUMBER KNOCKOUT" in large bold text
- Preview balls: Animated display of sample balls (1, 2, 3)
- Instructions: Brief text explaining gameplay
- Best score: Displayed if player has a previous best score
- Start button: "START GAME" (full width, primary colored fill with pulsing animation)

**Components**: Title text, preview ball visuals, instructional text, best score label, primary button

### Game Over Modal
**Purpose**: Display final score and offer replay or return home

**Layout**:
- Centered modal overlay on white/semi-transparent background
- Title: "GAME OVER" in bold caps
- Final score display: Large number with "SCORE" label
- Best score display: Secondary size with "BEST" label
- Primary action button: "PLAY AGAIN" (full width, primary colored fill)
- Secondary action button: "HOME" (full width, surface color with border)

**Components**: Text labels, primary button, secondary button

## Design System

### Color Palette
- **Primary**: Soft Blue (#6BB6FF) - timer bar, active elements
- **Background**: Pure White (#FFFFFF)
- **Surface**: Off-white (#F8F8F8) - power-up bar inactive state
- **Ball Colors** (pastel palette, rotate randomly):
  - Soft Pink (#FFB3C6)
  - Soft Blue (#A3D8FF)
  - Soft Green (#B3E5C3)
  - Soft Purple (#D4BAFF)
  - Soft Coral (#FFD4B3)
- **Text**: 
  - Primary: Charcoal (#2D2D2D) - numbers on balls, scores
  - Secondary: Mid Grey (#6B6B6B) - labels
- **Semantic**:
  - Success: (implicit, use shrink animation)
  - Error: Bright Red (#FF4757) - wrong tap flash
  - Timer Warning: Orange (#FFA726) - when < 1s remaining

### Typography
- **Font**: System (SF Pro for iOS, Roboto for Android)
- **Type Scale**:
  - Ball Number: 32pt Bold (scales down with ball size)
  - Score/Best Numbers: 24pt Bold
  - Round/Credit Numbers: 18pt Bold
  - Labels (SCORE, BEST, ROUND): 12pt Regular, Small Caps
  - Power-up Text: 14pt Semibold
  - Modal Title: 28pt Bold
  - Modal Score: 48pt Bold

### Visual Design
- **Icons**: Standard system icons for credits (dot indicators)
- **Touchables**: 
  - Balls: No shadow, subtle scale down on press (0.95)
  - Power-up bar: No shadow, opacity 0.6 on press
  - Play Again button: Subtle shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)
- **Ball Specifications**:
  - Stroke: 2px grey (#DADADA)
  - Round 1: 80px diameter
  - Round 10: 45px diameter
  - Linear scaling between rounds

## Assets to Generate

### Required Assets
1. **icon.png** - App icon featuring a single pastel ball with number "1" on white background, rounded square  
   **WHERE USED**: Device home screen

2. **splash-icon.png** - Same design as app icon  
   **WHERE USED**: Launch screen

### Optional Polish Assets
3. **empty-state.png** - Not needed (game always has active content)

**Note**: All ball visuals and UI elements are code-rendered shapes (circles, bars, text) - no illustration assets needed beyond app branding.