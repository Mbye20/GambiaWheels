# Overview

AutoAuction GM is a car auction platform specifically designed for the Gambian market, connecting buyers with vehicles from major US auction houses like Copart and IAAI. The application serves as a bridge between international car auctions and local Gambian buyers, featuring car browsing, purchase request management, demand requests, and administrative capabilities for inventory management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using React 18 with TypeScript and follows a modern component-based architecture:

- **React Router**: Uses Wouter for lightweight client-side routing
- **State Management**: React Query (@tanstack/react-query) for server state management with built-in caching and synchronization
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture

The backend follows a RESTful API design using Express.js:

- **Framework**: Express.js with TypeScript for type safety
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Middleware**: Custom authentication and authorization middleware for protecting routes
- **Error Handling**: Centralized error handling middleware
- **Development**: Hot reloading with tsx and development logging

## Database Layer

The application uses a PostgreSQL database with Drizzle ORM:

- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Strongly typed schema definitions in TypeScript
- **Migrations**: Drizzle Kit for database migrations and schema updates
- **Connection**: Neon serverless PostgreSQL with connection pooling

## Data Models

The database schema includes five main entities:
- **Users**: Authentication and role management (admin/user)
- **Cars**: Vehicle inventory with auction house details
- **Purchase Requests**: User requests to buy specific vehicles
- **Demand Requests**: User requests for specific car requirements
- **Saved Cars**: User favorites/watchlist functionality

## Authentication & Authorization

- **JWT Tokens**: Stateless authentication using JSON Web Tokens
- **Role-Based Access**: Admin and user roles with different permissions
- **Protected Routes**: Middleware-based route protection on both frontend and backend
- **Password Security**: Bcrypt hashing for secure password storage

## File Structure

The project follows a monorepo structure with clear separation of concerns:
- `client/` - React frontend application
- `server/` - Express.js backend API
- `shared/` - Shared TypeScript schemas and types
- `components.json` - shadcn/ui configuration

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL database hosting
- **Connection Pooling**: @neondatabase/serverless for efficient database connections

## UI Framework
- **Radix UI**: Comprehensive set of accessible UI primitives
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Replit Integration**: Custom plugins for Replit development environment
- **Vite Plugins**: Runtime error overlay and development cartographer

## Authentication
- **JWT**: jsonwebtoken library for token generation and verification
- **Password Hashing**: bcrypt for secure password storage

## Form Management
- **React Hook Form**: @hookform/resolvers for form validation
- **Zod**: Schema validation library integrated with Drizzle

## Styling
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with autoprefixer
- **Custom Fonts**: Google Fonts integration (Architects Daughter, DM Sans, Fira Code, Geist Mono)