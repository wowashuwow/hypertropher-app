# Project Structure - Hypertropher

## Overview
Hypertropher is a Next.js 14 application built with the App Router, using Supabase as the backend service. The project follows a modern, scalable architecture with clear separation of concerns.

## Root Directory Structure
```
hypertropher-app/
├── AGENTS.md                     # Short Codex entry point linking to the existing development workflow
├── app/                          # Next.js App Router pages and API routes
│   ├── account/                  # User account management
│   ├── add-dish/                 # Dish contribution form
│   │   └── loading.tsx           # Loading state for add dish page
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   │   ├── login/            # User login
│   │   │   └── signup/           # User registration
│   │   ├── dishes/               # Dish CRUD operations
│   │   │   ├── availability-channels/ # Dish availability channel management
│   │   │   ├── delivery-apps/    # Dish delivery app associations
│   │   │   └── report/            # Delivery app reporting endpoint
│   │   ├── restaurants/          # Restaurant management
│   │   ├── invite-codes/         # Invite code management
│   │   ├── upload-profile-picture/ # Profile picture upload endpoint
│   │   ├── users/                # User management
│   │   ├── wishlist/             # Wishlist management
│   │   └── feedback/             # User feedback submission endpoint
│   ├── complete-profile/         # User onboarding
│   ├── edit-dish/                # Dish editing functionality
│   │   └── [id]/                 # Dynamic route for dish editing
│   │       ├── loading.tsx       # Loading state for edit dish page
│   │       └── page.tsx          # Edit dish form
│   ├── my-dishes/                # User's contributed dishes
│   ├── my-wishlist/              # User's saved dishes
│   ├── signup/                   # Authentication pages
│   ├── fonts/                    # Custom fonts
│   │   ├── GeistMonoVF.woff      # Geist Mono font
│   │   └── GeistVF.woff          # Geist font
│   ├── icon.svg                  # App favicon (Next.js automatic)
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout component
│   ├── loading.tsx                # Global loading states
│   ├── not-found.tsx             # 404 error page
│   ├── error.tsx                 # 500 error page
│   ├── page.tsx                  # Landing page (invite / welcome)
│   └── app/
│       ├── layout.tsx            # Discover feed metadata
│       └── page.tsx              # Discover feed (dish grid)
├── components/                   # Reusable UI components
│   ├── ui/                       # Shadcn UI components
│   │   ├── badge.tsx             # Status and category badges
│   │   ├── button.tsx            # Button variants and states
│   │   ├── card.tsx              # Card container components
│   │   ├── checkbox.tsx          # Checkbox input component
│   │   ├── command.tsx           # Command palette component
│   │   ├── dialog.tsx            # Modal dialog components
│   │   ├── input.tsx             # Form input components
│   │   ├── label.tsx             # Form labels
│   │   ├── multi-select.tsx      # Multi-selection dropdown
│   │   ├── textarea.tsx         # Textarea input component
│   │   ├── popover.tsx           # Popover components
│   │   ├── profile-picture-upload.tsx # Profile picture upload component
│   │   ├── restaurant-input.tsx  # Restaurant selection component (Google Maps + manual)
│   │   ├── restaurant-search-input.tsx # Google Maps restaurant search component
│   │   ├── city-search-input.tsx # Google Maps city search component
│   │   ├── delivery-app-pills.tsx # Delivery app selection pills component
│   │   ├── inline-city-selector.tsx # Inline city selector for non-logged-in users
│   │   ├── be-first-modal.tsx # Modal for encouraging user contributions
│   │   └── select.tsx            # Dropdown selection components
│   ├── bottom-navigation.tsx     # Mobile navigation
│   ├── dish-card.tsx             # Dish display component
│   ├── header.tsx                # App header
│   ├── landing-page.tsx          # Welcome page content
│   ├── landing-redirect.tsx      # Auth redirects from /
│   └── main-layout.tsx           # Layout wrapper
├── lib/                          # Utility libraries and configurations
│   ├── auth/                     # Authentication utilities
│   │   ├── route-protection.tsx  # Route protection component
│   │   └── session-provider.tsx  # Session context provider
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-delivery-apps.ts  # Delivery app filtering hook
│   │   ├── use-geolocation.ts    # Location permission and user location
│   │   └── use-google-places.ts  # Google Places API service integration
│   ├── supabase/                 # Supabase client configurations
│   │   ├── client.ts             # Browser-side Supabase client
│   │   ├── server.ts             # Server-side Supabase client
│   │   └── service.ts            # Service role client for admin operations
│   ├── services/                 # Service layer utilities
│   │   └── reporting.ts          # Delivery app reporting service logic
│   ├── constants.ts              # App routes and external URLs (LinkedIn invite)
│   ├── clipboard.ts              # Clipboard API utility with fallback support
│   ├── deep-links.ts             # Deep link configuration for all delivery apps
│   ├── delivery-apps.ts          # Delivery apps by country mapping and utilities
│   ├── rate-limit.ts             # OTP rate limiting utility
│   └── utils.ts                  # Shared utilities
├── public/                       # Static assets
│   ├── logos/                    # Delivery app logos
│   │   ├── doordash.svg          # DoorDash logo
│   │   ├── swiggy.svg            # Swiggy logo
│   │   ├── ubereats.svg          # Uber Eats logo
│   │   └── zomato.svg            # Zomato logo
│   ├── hypertropher-logo.svg     # App logo (general use)
│   ├── delicious-high-protein-meal.jpg
│   ├── fish-curry-with-rice-indian-cuisine.jpg
│   ├── grilled-chicken-vegetable-bowl.png
│   ├── paneer-tikka-salad-with-fresh-greens.jpg
│   ├── placeholder-logo.png      # Placeholder logo
│   ├── placeholder-logo.svg      # Placeholder logo SVG
│   ├── placeholder-user.jpg      # Placeholder user image
│   ├── placeholder.jpg           # General placeholder
│   ├── placeholder.svg           # General placeholder SVG
│   └── vegetable-egg-white-omelette.png
├── styles/                       # Additional stylesheets
│   └── globals.css               # Additional global styles
├── Docs/                         # Project documentation
│   ├── Bug_tracking.md           # Error tracking and resolution
│   ├── Implementation.md         # Development roadmap and tasks
│   ├── project_structure.md      # This file - project organization
│   ├── Supabase_Workflow.md      # Supabase Storage & RLS best practices
│   └── UI_UX_doc.md              # Design system and UX guidelines
├── .cursor/                      # Cursor IDE rules
├── components.json               # Shadcn UI configuration
├── DATABASE_SCHEMA.md            # Database design documentation
├── delivery_apps_by_country.md   # Delivery apps available by country
├── next-env.d.ts                 # Next.js TypeScript definitions
├── next.config.mjs               # Next.js configuration
├── package.json                  # Dependencies and scripts
├── package-lock.json             # Dependency lock file
├── postcss.config.mjs            # PostCSS configuration
├── PRD.md                        # Product Requirements Document
├── README.md                     # Project readme
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── tsconfig.tsbuildinfo          # TypeScript build cache
├── types/                        # TypeScript type definitions
│   ├── restaurant.ts             # Restaurant data type definitions
│   ├── dish.ts                   # Dish data type definitions
│   └── google-maps.d.ts          # Google Maps API type definitions
```

## Detailed Structure

### Isolated database testing
- Fixed local test port: **3102**. Start with `npm run dev -- --hostname 127.0.0.1`, then open `http://127.0.0.1:3102`. The browser Google Maps key must allow `http://127.0.0.1:3102/*` and `http://localhost:3102/*`; preserve production website/API restrictions. Do not change ports to work around an occupied port. `.env.development.local` must target `hfrurtkbzzbphqwxeblh`; local production-connected copies use a separate directory and port.
- Key roles: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is the original browser key used for autocomplete; local website entries belong there. `GOOGLE_PLACES_API_KEY` is private and used by server place resolution through Places API (New); website restrictions are incompatible with that server call. The current shared local/Vercel key uses no application restriction because outbound IPs are dynamic, with an API restriction to Places API (New). This relies on keeping it secret and does not protect quota if the key leaks. Never copy it into a `NEXT_PUBLIC_` variable, logs or tracked files. See BUG-050 for the latest actual configuration checks.
- `supabase/test-bootstrap.sql`: schema-only bootstrap for an empty test project; refuses existing application tables. Not a production migration.
- `supabase/restaurant-write-access.sql`: restaurant write grants/policies migration, applied only to test; includes rollback instructions for a coordinated release.
- `supabase/test-city-unit.cjs`, `supabase/test-city-api.mjs`, `supabase/test-city-ui.cjs`: location parsing, real local API and browser regression checks. API/browser checks require the test project and localhost port 3102; browser checks reuse an existing Playwright installation.
- `lib/services/restaurant-location.ts`: exact Google place verification on submission and explicit manual restaurant-city validation. The obsolete selection-time resolve endpoint and notice component have been removed.
- `supabase/seed-test.mjs`: repeatable synthetic fixtures and API/Auth isolation checks, hard-locked to `hfrurtkbzzbphqwxeblh`.
- `supabase/test-login.cjs`: real password-login checks in development and negative checks confirming production remains OTP-only.
- `supabase/test-city-search.cjs`: real Google autocomplete on both approved local origins, with no selection-time location request or pop-up; verifies selection invalidation, draft preservation and unchanged browsing city. Uses a synthetic test account and submits no dishes. Reuses Playwright via `TEST_PLAYWRIGHT_PATH`.
- `.env.development.local`, `.private/test-accounts.json`, and `.private/manual-test-login.txt`: ignored local test configuration/credentials; never commit.

### `/app` - Next.js App Router
The main application directory using Next.js 14 App Router conventions:

- **`layout.tsx`**: Root layout with global providers and metadata
- **`page.tsx`**: Homepage with dish discovery and filtering
- **`loading.tsx`**: Global loading states
- **`globals.css`**: Global CSS with Tailwind imports

#### Page Routes
- **`/account`**: User profile and settings management
- **`/add-dish`**: Form for contributing new dishes
- **`/complete-profile`**: User onboarding after signup
- **`/edit-dish/[id]`**: Dynamic route for editing existing dishes
- **`/my-dishes`**: User's contributed dishes
- **`/my-wishlist`**: User's bookmarked dishes
- **`/signup`**: Authentication and user registration

#### API Routes (`/app/api`)
- **`/auth/login`**: User authentication and login
- **`/auth/signup`**: User registration with invite code validation
- **`/cities-with-dishes`**: Returns cities with dish counts for non-logged-in users
- **`/dishes`**: CRUD operations for dishes (GET, POST, PUT, DELETE) with optional city filtering
- **`/dishes/availability-channels`**: Dish availability channel management (GET, POST, DELETE)
- **`/dishes/delivery-apps`**: Dish delivery app associations (POST, DELETE)
- **`/dishes/report`**: Delivery app reporting endpoint (POST)
- **`/restaurants`**: Authenticated server-verified restaurant creation/retrieval (POST); public listing (GET)
- **`/invite-codes`**: Invite code management and retrieval
- **`/users`**: User profile management (GET, POST, PUT)
- **`/wishlist`**: Wishlist management (GET, POST, DELETE)

### `/components` - UI Components
Reusable React components following atomic design principles:

#### Core Components
- **`main-layout.tsx`**: Wrapper component with header and navigation
- **`header.tsx`**: App header with navigation and user controls
- **`bottom-navigation.tsx`**: Mobile-first bottom navigation
- **`dish-card.tsx`**: Dish display component with ratings and actions

#### UI Components (`/components/ui`)
Shadcn UI components for consistent design:
- **`badge.tsx`**: Status and category badges
- **`button.tsx`**: Button variants and states
- **`card.tsx`**: Card container components
- **`checkbox.tsx`**: Checkbox input component (used in reporting modal)
- **`command.tsx`**: Command palette component
- **`dialog.tsx`**: Modal dialog components
- **`input.tsx`**: Form input components
- **`label.tsx`**: Form labels
- **`multi-select.tsx`**: Multi-selection dropdown component
- **`popover.tsx`**: Popover components
- **`profile-picture-upload.tsx`**: Profile picture upload component
- **`restaurant-input.tsx`**: Restaurant selection component (Google Maps + manual entry)
- **`restaurant-search-input.tsx`**: Google Maps restaurant search component
- **`city-search-input.tsx`**: Google Maps city search component
- **`delivery-app-pills.tsx`**: Delivery app selection pills with SVG logos
- **`inline-city-selector.tsx`**: Inline city selector for non-logged-in users with responsive design
- **`be-first-modal.tsx`**: Modal component for encouraging user contributions in new cities
- **`select.tsx`**: Dropdown selection components

### `/lib` - Utilities and Configuration
Shared libraries and configurations:

#### Authentication (`/lib/auth`)
- **`route-protection.tsx`**: Component for protecting authenticated routes
- **`session-provider.tsx`**: React context provider for user session management with event-based caching and surgical update functions

#### Custom Hooks (`/lib/hooks`)
- **`use-geolocation.ts`**: Location permission handling and user location management
- **`use-google-places.ts`**: Google Places API integration and restaurant search services

#### Supabase (`/lib/supabase`)
- **`client.ts`**: Browser-side Supabase client configuration
- **`server.ts`**: Server-side Supabase client configuration
- **`service.ts`**: Service role client for admin operations (bypasses RLS)

#### Services (`/lib/services`)
- **`reporting.ts`**: Delivery app reporting service with automatic removal logic (threshold-based)

#### Utilities
- **`clipboard.ts`**: Clipboard API utility with modern API support and fallback for older browsers
- **`deep-links.ts`**: Centralized deep link configuration for all 16 delivery apps with web fallbacks
- **`delivery-apps.ts`**: Delivery apps by country mapping and filtering utilities
- **`image-compression.ts`**: Client-side image compression utility with smart quality detection and adaptive settings
- **`rate-limit.ts`**: OTP rate limiting utility with in-memory storage and configurable limits
- **`utils.ts`**: Shared utility functions (cn, etc.)

### `/public` - Static Assets
Static files served directly:

#### Images
- **Dish Images**: High-quality food photography for dish displays
- **Placeholder Images**: Default images for missing content
- **User Images**: Placeholder user avatars
- **Social Media**: `og-image.jpg` - Open Graph image for social media previews (1200x630px)

#### Logos (`/public/logos`)
- **Delivery App Logos**: Official WebP logos for 16 delivery apps (Swiggy, Zomato, Uber Eats, DoorDash, Grubhub, Postmates, Just Eat Takeaway, Deliveroo, Grab, Foodpanda, iFood, PedidosYa, Rappi, Noon, Careem, Talabat)
  - WebP format for optimal compression and loading performance
  - Country-specific availability defined in `lib/delivery-apps.ts` and `delivery_apps_by_country.md`
  - SVG placeholder logo for fallback scenarios
- **App Logos**: Application branding assets

#### Icons
- **Favicon**: `app/icon.svg` - App icon for browser tabs (Next.js automatic favicon generation)
- **App Logo**: `public/hypertropher-logo.svg` - General-purpose logo asset
- **App Icons**: Various sizes for different platforms

### `/Docs` - Documentation
Project documentation and specifications:

- **`Implementation.md`**: Development roadmap and task tracking
- **`project_structure.md`**: This file - project organization
- **`UI_UX_doc.md`**: Design system and user experience guidelines
- **`Bug_tracking.md`**: Error tracking and resolution documentation

## File Naming Conventions

### Pages and Components
- **Pages**: `page.tsx` (App Router convention)
- **Layouts**: `layout.tsx`
- **Components**: `kebab-case.tsx` (e.g., `dish-card.tsx`)
- **API Routes**: `route.ts`

### Configuration Files
- **Environment**: `.env.local` (gitignored)
- **Package Management**: `package.json`, `package-lock.json`
- **Build Configuration**: `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`
- **TypeScript**: `tsconfig.json`, `next-env.d.ts`, `tsconfig.tsbuildinfo`
- **Lint**: `.eslintrc.json` extends `next/core-web-vitals`; pinned ESLint 8.57.1 and `eslint-config-next` 14.2.25 are development dependencies compatible with the existing Next 14 runner. See BUG-049 for remaining warnings and upgrade limitations.
- **UI Components**: `components.json` (Shadcn UI configuration)
- **Documentation**: `README.md`, `PRD.md`, `DATABASE_SCHEMA.md`

## Module Organization Patterns

### Component Structure
```typescript
// Component file structure
interface ComponentProps {
  // Props definition
}

export function Component({ prop1, prop2 }: ComponentProps) {
  // Component logic
  return (
    // JSX
  )
}
```

### API Route Structure
```typescript
// API route structure
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  // GET handler
}

export async function POST(request: NextRequest) {
  // POST handler
}
```

### Page Structure
```typescript
// Page component structure
"use client" // If client-side

import { useState } from "react"
// Other imports

export default function PageName() {
  // Page logic
  return (
    <MainLayout>
      {/* Page content */}
    </MainLayout>
  )
}
```

## Environment Configuration

### Required Environment Variables
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Supabase Secret API Key (for admin operations)
SUPABASE_SECRET_API_KEY=sb_secret_[secret_api_key_from_dashboard]

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

### Development vs Production
- **Development**: Uses `.env.local` for local development
- **Production**: Environment variables configured in Vercel dashboard

## Build and Deployment Structure

### Build Process
1. **Next.js Build**: `npm run build` compiles the application
2. **Static Generation**: Pages are pre-rendered where possible
3. **API Routes**: Serverless functions for backend logic

### Deployment (Vercel)
- **Automatic Deployments**: Connected to GitHub repository
- **Environment Variables**: Configured in Vercel dashboard
- **Domain**: Custom domain configuration
- **Analytics**: Built-in Vercel analytics

## Development Guidelines

### Code Organization
- **Single Responsibility**: Each component has one clear purpose
- **Composition**: Build complex UIs from simple components
- **Props Interface**: Always define TypeScript interfaces for props
- **Error Boundaries**: Implement error handling for robust UX

### Import Organization
```typescript
// Import order
import React from "react"
import { useState } from "react"

// Third-party libraries
import { Button } from "@/components/ui/button"

// Local components
import { MainLayout } from "@/components/main-layout"

// Utilities
import { cn } from "@/lib/utils"
```

### State Management
- **Local State**: `useState` for component-level state
- **Server State**: Supabase queries for data fetching with intelligent caching
- **Form State**: Controlled components with React state
- **Session State**: Context API for user session management with event-based cache and surgical field updates
- **Authentication State**: Supabase Auth with session provider
- **Performance Optimization**: Event-based cached user data to prevent redundant API calls (80-90% reduction)

## Asset Organization

### Images
- **Dish Photos**: Stored in Supabase Storage
- **UI Assets**: Static images in `/public`
- **Icons**: Lucide React icons for consistency
- **Placeholders**: Default images for missing content

### Styles
- **Global Styles**: `app/globals.css` with Tailwind imports
- **Component Styles**: Tailwind classes in components
- **Custom CSS**: Additional styles in `/styles` if needed
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints

## Security Considerations

### API Security
- **Authentication**: Supabase Auth for user management
- **Authorization**: Server-side session validation
- **Input Validation**: Request body validation in API routes
- **CORS**: Configured for production domains

### Data Protection
- **Environment Variables**: Sensitive data in environment variables
- **Database Security**: Row Level Security (RLS) in Supabase
- **File Uploads**: Secure image upload to Supabase Storage
- **Invite Codes**: Single-use validation system with RLS policies
- **Session Management**: Secure authentication with Supabase Auth
- **Route Protection**: Client-side and server-side route protection

This structure supports scalable development, clear separation of concerns, and maintainable code organization following Next.js and React best practices.
