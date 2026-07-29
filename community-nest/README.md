# CommunityNest

A community-centric real estate platform that helps home buyers evaluate neighborhoods through comprehensive Community Scores.

## Project Setup

This project is built with:
- **React 19** with TypeScript for type safety
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **ESLint + Prettier** for code quality

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment configuration:
```bash
cp .env.example .env.local
```

3. Start the development server:
```bash
npm run dev
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # API services and business logic
├── types/         # TypeScript type definitions
├── utils/         # Utility functions and configuration
└── assets/        # Static assets
```

## Environment Configuration

The project supports multiple environments:
- `.env.development` - Development settings
- `.env.staging` - Staging environment
- `.env.production` - Production environment
- `.env.local` - Local overrides (not committed)

## Features

- 🏠 Community-centric property search
- 📊 Comprehensive Community Scores
- 🗺️ Interactive maps with property overlays
- 👤 User authentication and profiles
- 💰 Premium features and subscriptions
- 📱 Responsive design for all devices

## Development Guidelines

- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Maintain consistent code formatting with Prettier
- Follow ESLint rules for code quality
- Write meaningful commit messages