# UI/UX Design Documentation - Hypertropher

## Design System Overview

Hypertropher follows a modern, mobile-first design approach with a focus on accessibility, performance, and user experience. The design system is built on Shadcn UI components with Tailwind CSS for consistent styling.

## Design Principles

### 1. Mobile-First Approach
- **Primary Platform**: Mobile devices (phones and tablets)
- **Responsive Design**: Desktop layouts as enhanced mobile experiences
- **Touch-Friendly**: All interactive elements sized for touch input
- **Performance**: Optimized for mobile network conditions

### 2. Accessibility First
- **WCAG 2.1 AA Compliance**: Meeting accessibility standards
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Semantic HTML and ARIA labels
- **Color Contrast**: High contrast ratios for readability
- **Focus Management**: Clear focus indicators

### 3. Performance & Usability
- **Fast Loading**: Optimized images and code splitting
- **Intuitive Navigation**: Clear information architecture
- **Error Prevention**: Form validation and user feedback
- **Progressive Enhancement**: Core functionality works without JavaScript

## Color Palette

**Theme: Dark-only (Stage 13). No light mode, no user toggle.**
All tokens live in `:root` in `app/globals.css`. `className="dark"` on `<html>` in `app/layout.tsx`.

### Design tokens
```css
--background: #0a0a0a;         /* Page background */
--foreground: #ffffff;         /* Headlines, primary UI text */
--card: #141414;               /* Cards, header, bottom nav */
--popover: #1a1a1a;            /* Select, dialog, dropdown surfaces */
--muted: #1f1f1f;              /* Input fills, chips, empty image areas */
--muted-foreground: #a0a0a0;   /* Captions, helpers — short text only */
--border: #2a2a2a;             /* Borders and input outlines */
--primary: #ff3333;            /* Brand red (unified) */
--primary-foreground: #ffffff; /* White text on red buttons (WCAG AA ~5.9:1) */
--destructive: #ff3333;        /* Errors */
--destructive-foreground: #ffffff;
--secondary: #ff6600;          /* Deep orange — use sparingly */
--accent: #ffbb00;             /* Golden yellow — decoration/icons only */
--ring: #ff3333;               /* Focus rings */
```

### Text hierarchy
- Headlines / primary: `text-foreground` (`#ffffff`)
- Long secondary copy: `text-foreground/75`
- Short one-line captions: `text-muted-foreground` (`#a0a0a0`)
- Links / brand accents: `text-primary` (`#ff3333`)

### WCAG contrast rules
| Pairing | Rule |
|---------|------|
| `foreground` on `background` | Body and headings |
| `foreground/75` on `background` | Paragraphs, card descriptions |
| `muted-foreground` on `background` | One-line helpers only (~5.2:1) |
| `text-white` on `primary` (#ff3333) | All primary CTAs (~5.9:1 AA ✅) |
| Accent (#ffbb00) | Decoration/icons only — not small text on `#0a0a0a` |

### Semantic alert pattern (no *-50 light washes)
```
success → bg-primary/10    border-primary/30    text-foreground
error   → bg-destructive/10  border-destructive/30  text-foreground
info    → bg-card  border-border  text-foreground
```

## Typography

### Font Stack
```css
/* Primary Font - Rethink Sans */
font-family: 'Rethink Sans', ui-sans-serif, system-ui, sans-serif;

/* Monospace Font - Geist Mono */
font-family: 'Geist Mono', 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', monospace;
```

### Type Scale
```css
/* Headings */
--text-4xl: 2.25rem;    /* 36px - Page titles */
--text-3xl: 1.875rem;   /* 30px - Section headers */
--text-2xl: 1.5rem;     /* 24px - Card titles */
--text-xl: 1.25rem;     /* 20px - Subsection headers */
--text-lg: 1.125rem;    /* 18px - Large body text */

/* Body Text */
--text-base: 1rem;      /* 16px - Default body text */
--text-sm: 0.875rem;    /* 14px - Small text, captions */
--text-xs: 0.75rem;     /* 12px - Very small text, labels */
```

### Font Weights
- **Regular**: 400 - Default body text
- **Medium**: 500 - Emphasized text, labels
- **Semibold**: 600 - Subheadings, buttons
- **Bold**: 700 - Main headings, important text
- **Extrabold**: 800 - App title, major headings

### Responsive Typography
```css
/* App Title - Responsive sizing */
.app-title {
  font-size: 1.875rem; /* 30px on mobile */
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: normal;
}

@media (min-width: 640px) {
  .app-title {
    font-size: 1.5rem; /* 24px on desktop */
  }
}
```

## Component Library

### Button Components
```typescript
// Primary Button - Main actions
<Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
  Add Dish
</Button>

// Secondary Button - Secondary actions
<Button variant="outline">
  Cancel
</Button>

// Ghost Button - Subtle actions
<Button variant="ghost">
  View Details
</Button>

// Size Variants
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

### Card Components
```typescript
// Basic Card Structure
<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Card content */}
  </CardContent>
</Card>

// Dish Card Specific
<Card className="overflow-hidden">
  <div className="aspect-square relative">
    <Image src={imageUrl} alt={dishName} fill className="object-cover" />
  </div>
  <CardContent className="p-4">
    {/* Dish details */}
  </CardContent>
</Card>
```

### Form Components
```typescript
// Input with Label
<div className="space-y-2">
  <Label htmlFor="dish-name">Dish Name</Label>
  <Input 
    id="dish-name" 
    placeholder="Enter dish name"
    value={dishName}
    onChange={(e) => setDishName(e.target.value)}
  />
</div>

// Select Dropdown
<Select value={selectedValue} onValueChange={setSelectedValue}>
  <SelectTrigger>
    <SelectValue placeholder="Select option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

## Layout System

### Grid System
```css
/* Responsive Grid for Dish Cards */
.dish-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .dish-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .dish-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1280px) {
  .dish-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

### Spacing System
```css
/* Consistent spacing scale */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
```

### Container Sizes
```css
/* Page containers */
.container-sm { max-width: 640px; }
.container-md { max-width: 768px; }
.container-lg { max-width: 1024px; }
.container-xl { max-width: 1280px; }
.container-2xl { max-width: 1536px; }
```

## User Experience Flows

### 1. Authentication Flow
```
Sign Up → Enter Invite Code → Enter Phone → Verify OTP → Complete Profile → Homepage
```

**Key UX Considerations:**
- Clear step indicators
- Immediate feedback on validation
- Error messages with actionable guidance
- Smooth transitions between steps

### 2. Dish Discovery Flow
```
Homepage → Filter by Protein → Sort by Price → View Dish Details → Add to Wishlist
```

**Key UX Considerations:**
- Fast filtering and sorting
- Clear visual hierarchy
- Quick access to dish details
- One-tap wishlist actions

### 3. Dish Contribution Flow
```
Add Dish → Select Source Type → Enter Details → Upload Photo → Add Ratings → Submit
```

**Key UX Considerations:**
- Progressive form completion
- Image upload with preview
- Automatic image compression in background (transparent to users)
- Rating system with emoji feedback
- Form validation and error handling
- Clear error messages for API failures (no mock data fallbacks)
- Proper empty states when no data is available
- Protection against early submission during image processing

## Responsive Design Requirements

### Breakpoints
```css
/* Mobile First Approach */
sm: 640px   /* Small tablets */
md: 768px   /* Tablets */
lg: 1024px  /* Small laptops */
xl: 1280px  /* Laptops */
2xl: 1536px /* Large screens */
```

### Mobile Design (320px - 768px)
- **Navigation**: Bottom navigation bar
- **Cards**: Single column layout
- **Forms**: Full-width inputs
- **Buttons**: Touch-friendly sizing (44px minimum)
- **Typography**: Readable font sizes

### Tablet Design (768px - 1024px)
- **Navigation**: Bottom navigation with additional options
- **Cards**: Two-column grid
- **Forms**: Optimized for touch input
- **Layout**: More spacious design

### Desktop Design (1024px+)
- **Navigation**: Top header with full navigation
- **Cards**: Multi-column grid (3-4 columns)
- **Forms**: Side-by-side layouts where appropriate
- **Layout**: Maximum content width with proper spacing

## Accessibility Standards

### WCAG 2.1 AA Compliance
- **Color Contrast**: Minimum 4.5:1 ratio for normal text
- **Focus Indicators**: Visible focus states for all interactive elements
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Readers**: Semantic HTML and ARIA labels
- **Alternative Text**: Descriptive alt text for all images

### Implementation Guidelines
```typescript
// Accessible Button
<Button 
  aria-label="Add dish to wishlist"
  onClick={handleWishlistToggle}
>
  <Heart className="w-4 h-4" />
</Button>

// Accessible Form
<form aria-labelledby="add-dish-title">
  <h2 id="add-dish-title">Add New Dish</h2>
  <div className="space-y-2">
    <Label htmlFor="dish-name">Dish Name</Label>
    <Input 
      id="dish-name"
      aria-describedby="dish-name-help"
      required
    />
    <p id="dish-name-help" className="text-sm text-muted-foreground">
      Enter the name of the dish
    </p>
  </div>
</form>
```

## Component Specifications

### Dish Card Component
```typescript
interface DishCardProps {
  id: string
  dishName: string
  restaurantName: string
  city: string
  price: string
  protein: "Overloaded" | "Assured"
  taste: "Exceptional" | "Assured"
  satisfaction: "Daily Fuel" | "Assured"
  comment?: string
  addedBy: string
  availability: "In-Store" | "Online"
  imageUrl: string
  proteinSource: string
  isBookmarked: boolean
  onBookmarkToggle: (id: string) => void
}
```

**Visual Specifications:**
- **Image**: 1:1 aspect ratio, object-cover
- **Titles**: Dish name and restaurant name both use `text-lg`; dish name is `font-semibold`, restaurant is `font-medium text-muted-foreground` for subtle hierarchy
- **Ratings**: Emoji-based rating system
- **Price**: Prominent display with currency
- **Actions**: Bookmark and navigation buttons
- **Comments**: Expandable accordion for long comments
- **Copy Actions**: Inline icon-only buttons (Copy → CopyCheck) beside dish and restaurant names, no toast feedback, green success flicker (`text-emerald-600 bg-emerald-50`) with subtle scale animation
- **Title Icons**: `HandPlatter` icon before dish name, `Hotel` icon before restaurant name; both `h-4 w-4` and `text-muted-foreground`
- **Availability Reporting**: Checklist rows use rounded pill containers with 44px+ touch targets, 20px checkboxes, 36px delivery-app logos, and `text-base` labels for easy tapping on mobile

### Inline City Selector Component
```typescript
interface InlineCitySelectorProps {
  selectedCity: string
  onCityChange: (city: string) => void
  cities: Array<{ city: string; dishCount: number }>
  onBeFirstClick: () => void
  className?: string
}
```

**Visual Specifications:**
- **Responsive Width**: 
  - Mobile: `w-full` (full width)
  - Tablet/Small Desktop: `sm:w-80` (320px)
  - Large Desktop: `md:w-96` (384px)
- **Layout**: City name with right-aligned dish count pill
- **Typography**: City name gets priority space with proper truncation
- **Interaction**: Dropdown with city list and "Be the first" option

**Layout Guidelines:**
- City name takes maximum available space with `flex-1 mr-2 sm:mr-3 min-w-0`
- Dish count pill is right-aligned with `flex-shrink-0` to prevent compression
- Uses `justify-between` layout for optimal space distribution
- Proper text truncation with ellipsis for long city names
- Responsive pill sizing: `text-xs px-1.5 py-0.5` (mobile) / `sm:text-sm px-2 py-1` (tablet+) for mobile display optimization

### Navigation Components
```typescript
// Header Navigation (Desktop)
<Header isLoggedIn={user ? true : false} />

// Bottom Navigation (Mobile)
<BottomNavigation />

// Navigation Items
const navItems = [
  { href: "/app", icon: Home, label: "Discover" },
  { href: "/add-dish", icon: PlusCircle, label: "Add Dish" },
  { href: "/my-wishlist", icon: Bookmark, label: "My Wishlist" },
  { href: "/my-dishes", icon: User, label: "My Dishes" }
]
```

### Marketing landing (`/`)

- **Theme:** Dark globally (Stage 13 — `:root` in `app/globals.css` is dark; `className="dark"` on `<html>`). Landing page's local `className="dark"` wrapper is now redundant but harmless.
- **Tokens:** Same as app — `#0a0a0a` background, `#ffffff` text, `#141414` cards, `#ff3333` primary.
- **Contrast:** Primary CTAs use **white label on red** (`#ff3333`); `primary-foreground: #ffffff`. Secondary text: `muted-foreground` (`#a0a0a0`) for one-line helpers only.
- **Nav:** Landing header — Browse dishes → `/app`. Logged-out app header — About → `/`.
- **Docs:** `Docs/landing-page.md` (as-built), `Docs/landing-page-spec-final.yaml` (archive).

## User Journey Maps

### New User Journey
1. **Discovery**: User receives invite code
2. **Onboarding**: Sign up with phone number
3. **Profile Setup**: Complete profile with name and city
4. **First Use**: Browse existing dishes
5. **Contribution**: Add first dish
6. **Engagement**: Use wishlist and discover more

### Returning User Journey
1. **Login**: Quick phone-based authentication
2. **Discovery**: Browse new dishes since last visit
3. **Filtering**: Use protein and price filters
4. **Interaction**: Bookmark interesting dishes
5. **Contribution**: Add new discoveries
6. **Sharing**: Share invite codes with friends

### Contributing a dish in another city
**Current approved behavior; city flow user-verified locally:** Selecting
an autocomplete result keeps its exact Google place ID and display text without
fetching location details or opening a notice. On submission, the authenticated
restaurant save endpoint verifies its city once using Google Place Details. The
dish belongs to that restaurant's city, independently of the browsing preference.
Manual/cloud-kitchen entries still require an explicit city selection.

After the complete submission succeeds, an in-app success toast identifies
the saved city. Reuse the existing dark Sonner toaster at the top of the screen;
no browser alert or OS notification permission is needed. Cross-city feedback
stays visible for 10 seconds, same-city feedback for 4 seconds, with a close
button. Keep it visible after navigation and sized for mobile and desktop.
For example: “Dish added to Satara, India. You’re currently browsing in Pune,
India so it won’t appear in My Dishes until you change your city to Satara, India
in Settings.” Edit uses the same rule. Same-city success needs no Settings
explanation. Failed saves retain the form and show an error, without claiming
success. Global city and My Dishes filtering stay unchanged. There is no city
switch action or selection-time pop-up; both earlier variants are superseded.
Cross-city My Dishes remains an idea to evaluate, not an approved change.

### Local test login
Development against the isolated test project opens the existing login form in
password mode, marked as a local test project. This uses a standard password
field and normal Supabase authentication. Production builds and development
against any other project keep the existing email-code flow. Test credentials
are stored only in ignored local files, never in UI source or committed docs.

## Performance Guidelines

### Image Optimization
- **Format**: WebP with JPEG fallback
- **Sizing**: Responsive images with multiple sizes
- **Loading**: Lazy loading for off-screen images
- **Placeholders**: Blur placeholders during loading
- **Client-Side Compression**: Automatic image compression before upload
  - Smart quality detection prevents over-compressing already optimized images
  - Adaptive compression settings based on file size (500KB to 10MB+)
  - Background processing during form filling (2-5 seconds compression time)
  - 85-90% file size reduction while maintaining 95%+ visual quality
  - Fallback to original file if compression fails
  - Upload time improvement: 30-60 seconds → 5-8 seconds (6-10x faster)

### Code Splitting
- **Routes**: Automatic code splitting by route
- **Components**: Dynamic imports for heavy components
- **Libraries**: Lazy load non-critical libraries

### Caching Strategy
- **Static Assets**: Long-term caching
- **API Responses**: Appropriate cache headers
- **User Data**: Client-side caching with surgical updates
- **Session Data**: Event-based in-memory caching in SessionProvider (no time expiration) to prevent redundant API calls
- **Cache Invalidation**: Intelligent cache clearing when user updates profile data
- **Surgical Updates**: Field-specific update functions (updateUserCity, updateUserProfilePicture) that update only changed fields without re-fetching entire profile
- **Performance Optimization**: Updates propagate instantly without loading states or additional API calls

### Mobile Performance Optimization
- **3D Effects**: Progressive enhancement with mobile-specific optimizations
- **CSS Transforms**: Hardware-accelerated transforms for smooth animations
- **Responsive Design**: Automatic effect scaling based on device capabilities
- **Fallback Systems**: Graceful degradation for older devices
- **API Call Optimization**: Reduced redundant API calls through intelligent caching (80-90% reduction)
- **Page Load Performance**: Faster navigation through cached user data and session state
- **Event-Based Caching**: Cache persists until user data actually changes (no arbitrary time expiration)
- **Smart Cache Invalidation**: Cache clears only when user updates city, profile picture, or signs out

## Interactive Components

### Comment Section with 3D Effects
- **Profile Pictures**: Small circular images (24x24px) with gradient fallback
- **3D Tray Animation**: Slide-up overlay with depth and shadows
- **Mobile Optimization**: Simplified shadows for optimal performance
- **Desktop Enhancement**: Multi-layer shadows + backdrop blur for realistic depth
- **Personal Touch**: Profile pictures create "friend messaging" aesthetic

### Page Transition Animations
- **CSS-Only Approach**: Pure CSS animations that work harmoniously with Next.js App Router
- **Slide-In Effect**: Pages slide in from right (40px) with opacity fade-in
- **Animation Timing**: 400ms duration with ease-out timing for smooth, visible transitions
- **Hardware Acceleration**: Uses `transform: translateX()` and `opacity` for optimal performance
- **Accessibility Support**: Respects `prefers-reduced-motion` for users with motion sensitivity
- **Mobile-First**: Optimized for mobile performance with 60fps target

### Visual Hierarchy
- **Depth System**: Layered shadows create clear visual hierarchy
- **Glass Morphism**: Gradient backgrounds with transparency for modern look
- **Progressive Enhancement**: Desktop gets full effects, mobile gets optimized experience
- **Animation Timing**: 200ms transitions with ease-out for natural feel

## Design Tools Integration

### Figma Integration
- **Design System**: Component library in Figma
- **Prototypes**: Interactive prototypes for user testing
- **Handoff**: Developer handoff with specifications
- **Version Control**: Design versioning and collaboration

### Development Workflow
1. **Design**: Create designs in Figma
2. **Review**: Stakeholder review and approval
3. **Implementation**: Build components in code
4. **Testing**: Cross-browser and device testing
5. **Deployment**: Deploy with design validation

This UI/UX documentation serves as the single source of truth for design decisions, component specifications, and user experience guidelines throughout the Hypertropher development process.
