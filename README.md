# Rock Paper Scissors Game

A modern, interactive Rock Paper Scissors game built with Next.js, React, and TypeScript. Play against the computer, track your scores, and enjoy smooth animations.

## Features

### 🎮 Core Gameplay
- Classic Rock, Paper, Scissors mechanics
- Smart computer opponent with random selection
- Smooth animations and visual feedback
- Real-time score tracking

### 📊 Statistics & Tracking
- Persistent score storage (saved in browser)
- Win/loss/draw statistics
- Win rate percentage
- Total rounds played counter

### 🎨 Modern UI/UX
- Clean, responsive design
- Dark mode support
- Emoji-based choice indicators (✊ ✋ ✌️)
- Color-coded results:
  - 🎉 Green for wins
  - 🤖 Orange for losses
  - 🤝 Blue for draws

### 💾 Data Persistence
- Automatic save to localStorage
- Scores persist across browser sessions
- One-click reset option

## Tech Stack

- **Framework:** Next.js 16.2
- **UI Library:** React 19
- **Language:** TypeScript 5.7
- **Styling:** Tailwind CSS 4.2
- **Icons:** Lucide React
- **Package Manager:** pnpm

## Getting Started

### Prerequisites

- Node.js 18+ installed
- pnpm installed (or use npm/yarn)

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd my-project
```

2. Install dependencies
```bash
pnpm install
```

3. Run the development server
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
pnpm build
pnpm start
```

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Home page (Rock Paper Scissors)
│   └── globals.css         # Global styles
├── components/
│   ├── rock-paper-scissors.tsx  # Main game component
│   └── ui/
│       └── button.tsx      # Reusable button component
├── lib/
│   └── utils.ts           # Utility functions
└── public/                # Static assets
```

## Component Overview

### `RockPaperScissors`
Main game component that handles:
- Game state management
- Player vs Computer logic
- Score calculations
- localStorage integration
- Animation states

## Game Rules

- **Rock** beats Scissors
- **Paper** beats Rock
- **Scissors** beats Paper
- Same choices result in a draw

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Key Dependencies
- `@base-ui/react` - Base UI components
- `lucide-react` - Icon library
- `class-variance-authority` - CSS variant utilities
- `tailwind-merge` - Tailwind class merging

### Linting
```bash
pnpm lint
```

## Data Privacy

All game data is stored locally in your browser using localStorage. No data is sent to any server or third party.

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

**Built with ❤️ using Next.js and React**
