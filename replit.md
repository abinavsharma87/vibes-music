# VIBES MUSIC

## Overview

VIBES MUSIC is a modern, visually immersive web music player built with React and Express. The application features a dark theme with glassmorphism design elements, including animated liquid orb backgrounds and frosted glass effects. It provides a seamless music streaming experience across desktop and mobile devices with responsive navigation and persistent playback controls.

The application follows a full-stack architecture with a React frontend, Express backend, PostgreSQL database via Drizzle ORM, and uses shadcn/ui components for the interface. The design emphasizes visual appeal with animated backgrounds, smooth transitions, and a mobile-first responsive approach.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for global state (music playback, authentication)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Data Fetching**: TanStack Query (React Query) for server state management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Storage**: In-memory storage implementation with interface for future database integration
- **Development**: Hot module replacement via Vite integration

### Layout System
- **MainLayout**: Wraps all authenticated pages with animated background and persistent player
- **Responsive Navigation**: Bottom navigation bar on mobile (<768px), sidebar on desktop
- **PersistentPlayer**: Always-visible bottom player bar when music is active
- **AnimatedBackground**: Liquid orb animations with glassmorphism effects

### State Management Strategy
- **Music Store**: Current song, playback state, queue, volume, and time tracking
- **Auth Store**: User authentication state and session management
- **Local State**: Component-level state for forms, UI interactions, and temporary data

### Database Schema
- **Users**: Authentication and profile information
- **Songs**: Music metadata including title, artist, album, duration, and cover art
- **Playlists**: User-created collections with privacy controls
- **User Favorites**: Many-to-many relationship for liked songs
- **Recently Played**: Playback history tracking

### Visual Design System
- **Dark Theme**: Primary dark background (#050409) with glassmorphism overlays
- **Color Palette**: Purple/blue gradient scheme with cyan accents
- **Typography**: Inter font family for clean, modern text rendering
- **Animations**: CSS-based liquid orb movements and smooth transitions
- **Responsive Design**: Mobile-first approach with breakpoint at 768px

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for data fetching
- **Build Tools**: Vite for development server and bundling, TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing

### UI and Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS for utility-first styling approach
- **Icons**: Lucide React for consistent iconography
- **Animation**: Class Variance Authority for component variant management

### Backend Infrastructure
- **Database**: PostgreSQL via Neon serverless hosting
- **ORM**: Drizzle ORM with Drizzle Kit for migrations and schema management
- **Validation**: Zod for runtime type validation and schema definition
- **Session Storage**: PostgreSQL session store for authentication persistence

### Development Tools
- **Replit Integration**: Cartographer for development environment integration
- **Error Handling**: Runtime error overlay for development debugging
- **Font Loading**: Google Fonts for web typography (Inter, DM Sans, Geist Mono)

### State and Data Management
- **Global State**: Zustand for lightweight, reactive state management
- **Form Handling**: React Hook Form with Hookform Resolvers for validation
- **Date Utilities**: date-fns for date manipulation and formatting