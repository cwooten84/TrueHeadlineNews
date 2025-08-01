# Overview

This is a modern full-stack web application built with React on the frontend and Express on the backend. The project showcases a clean, modern landing page with a responsive design system built on top of shadcn/ui components and Tailwind CSS. The application follows a monorepo structure with shared TypeScript schemas and is designed to be deployed as a single-server application that serves both the API and static frontend assets.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development and building
- **Styling**: Tailwind CSS with custom design tokens and shadcn/ui component library
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Component Library**: Extensive shadcn/ui components with Radix UI primitives

## Backend Architecture
- **Runtime**: Node.js with Express server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **API Design**: RESTful API with /api prefix for all backend routes
- **Development**: Hot reload with Vite integration in development mode

## Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database queries
- **Schema Management**: Shared TypeScript schemas between frontend and backend
- **Migrations**: Drizzle Kit for database schema migrations
- **Validation**: Zod schemas for runtime type validation and form validation

## Development and Build System
- **Build Tool**: Vite for frontend bundling with React plugin
- **Backend Build**: esbuild for server-side bundling
- **TypeScript**: Strict mode enabled with path mapping for clean imports
- **Development Server**: Integrated Vite dev server with Express middleware
- **Hot Reload**: Full-stack hot reload in development with Vite HMR

## Styling and Design System
- **CSS Framework**: Tailwind CSS with custom configuration
- **Design Tokens**: CSS variables for consistent theming (light/dark mode support)
- **Component System**: shadcn/ui components with customizable variants
- **Icons**: Lucide React for consistent iconography
- **Typography**: Inter font family from Google Fonts
- **Responsive Design**: Mobile-first approach with breakpoint-based design

## Storage and Authentication
- **In-Memory Storage**: MemStorage class implementing IStorage interface for development
- **User Management**: Basic user schema with username/password fields
- **Database Schema**: Users table with UUID primary keys and unique constraints
- **Session Store**: PostgreSQL-backed session storage for production use

# External Dependencies

## Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL database hosting
- **Environment Variables**: DATABASE_URL required for database connection

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form, TanStack Query
- **Backend**: Express.js with middleware for JSON parsing and CORS
- **Database**: Drizzle ORM with PostgreSQL adapter and Neon serverless driver
- **Validation**: Zod for schema validation and type inference

## UI and Styling
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: For building variant-based component APIs

## Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking across the entire codebase
- **ESBuild**: Fast JavaScript bundler for backend production builds
- **Drizzle Kit**: Database migration and schema management tool

## Replit Integration
- **Development Banner**: Replit development environment integration
- **Error Overlay**: Runtime error modal for development debugging
- **Cartographer**: Replit's code navigation and visualization tool (development only)