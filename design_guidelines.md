# WhatsApp Message Bot Panel - Design Guidelines

## Design Approach

**Selected Approach:** Design System - inspired by Linear and Notion's clean productivity interfaces

This automation tool requires clarity, efficiency, and minimal cognitive load. The design prioritizes scannable information hierarchy, intuitive form structures, and clear visual feedback for complex multi-step workflows.

---

## Core Design Elements

### A. Typography System

**Font Families:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for API tokens, phone numbers)

**Type Scale:**
- Page Titles: text-3xl, font-semibold (Dashboard, Bot Setup)
- Section Headers: text-xl, font-semibold (Connect Google Sheet, Message Steps)
- Card Titles: text-lg, font-medium
- Body Text: text-base, font-normal
- Helper Text: text-sm, font-normal
- Labels: text-sm, font-medium, uppercase tracking-wide
- Button Text: text-sm, font-medium

---

### B. Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** consistently throughout
- Component padding: p-6, p-8
- Section margins: mb-8, mb-12
- Element gaps: gap-4, gap-6
- Form field spacing: space-y-4

**Grid Structure:**
- Main container: max-w-7xl mx-auto px-6
- Two-column layouts: grid grid-cols-1 lg:grid-cols-2 gap-6
- Form sections: single column max-w-3xl

**Viewport Strategy:**
- Authentication pages: Centered card layout (max-w-md)
- Dashboard: Full-width with sidebar navigation
- Forms: Natural height based on content

---

### C. Component Library

#### Authentication Flow
**Login/Register Pages:**
- Centered card (max-w-md) with shadow-xl
- Logo/app name at top (text-2xl, font-bold)
- Form fields with labels above inputs
- Primary action button (full width)
- Link to alternate auth page below (text-sm)
- Subtle background pattern or gradient

#### Dashboard Layout
**Navigation:**
- Left sidebar (w-64) with navigation items
- Icons from Heroicons (outline style)
- Active state: stronger visual treatment
- User profile section at bottom of sidebar

**Main Content Area:**
- Top bar: Page title + action buttons (right-aligned)
- Content cards with rounded-xl, shadow-md
- Generous padding (p-8) for readability

#### Google Sheet Connection Section
**Card Structure:**
- Section header with icon (spreadsheet icon from Heroicons)
- Input field for Google Sheet URL (w-full)
- "Connect" button (primary style)
- Connected sheet display: Card with sheet name, row count, "Disconnect" link
- Preview table showing first 5 rows (name, number columns)

#### Bot Message Panel
**Configuration Form:**
- Two-column grid for API Token and From Number fields
- Sheet selector dropdown (full width)
- Clear visual separation between config and message steps

**Message Steps Builder:**
- "Add Message Step" button (secondary style, with plus icon)
- Each step as collapsible card:
  - Header: Step number, message type dropdown, delete icon (right)
  - Expanded: Type-specific fields based on selection
  - Drag handle icon (left) for reordering
  - Subtle border-l-4 for visual hierarchy

**Message Type Fields:**
- Text: Textarea (rows-4)
- Image/Video/Audio/Document: URL input + Caption textarea
- Location: Two-column grid (Lat, Long) + Title input
- All inputs: border, rounded-lg, focus:ring-2
- Required field indicator (asterisk in label)

**Step Sequence Visualization:**
- Vertical timeline/connector between steps
- Step numbers in circles on the left
- Clear visual flow from top to bottom

#### Bot Execution Interface
**Start Bot Section:**
- Prominent "Start Bot" button (large, primary style)
- Status display area:
  - Progress bar (h-2, rounded-full)
  - Text: "Sending message X of Y"
  - Current recipient display
- Real-time log/activity feed (scrollable, max-h-96)

#### Toast Notifications
- Fixed positioning (top-right)
- Icons from Heroicons (check-circle for success, x-circle for error)
- Auto-dismiss after 5 seconds
- Slide-in animation from right

#### Loading States
- Spinner: Animated SVG (heroicons: arrow-path with animate-spin)
- Button loading: Disabled state with spinner replacing text
- Skeleton loaders for data tables

#### Data Display
**Google Sheet Preview Table:**
- Responsive table with hover:bg treatment on rows
- Headers: font-medium, border-b-2
- Cells: py-3, px-4
- Striped rows for readability
- Mobile: Stack to card layout

---

### D. Component Specifications

**Cards:**
- Border: border, rounded-xl
- Shadow: shadow-md (default), shadow-lg (elevated)
- Padding: p-6 to p-8

**Buttons:**
- Primary: px-6, py-3, rounded-lg, font-medium
- Secondary: Similar sizing, border variant
- Icon buttons: p-2, rounded-lg
- Disabled: opacity-50, cursor-not-allowed
- Loading state: spinner + "Processing..." text

**Form Inputs:**
- Height: h-11 for text inputs
- Padding: px-4
- Border: border, rounded-lg
- Focus: focus:ring-2, focus:outline-none
- Error state: border-red-500, with error message below (text-sm, text-red-600)

**Dropdowns/Selects:**
- Match input styling (h-11, rounded-lg)
- Chevron icon on right (heroicons: chevron-down)
- Custom dropdown menu: absolute positioning, shadow-xl

**Badges:**
- Status indicators: px-3, py-1, rounded-full, text-xs, font-medium
- Message type badges: inline-flex, items-center, gap-1

---

### E. Responsive Behavior

**Breakpoints:**
- Mobile: Base (< 768px) - Single column, stacked layout
- Tablet: md (768px+) - Two columns where appropriate
- Desktop: lg (1024px+) - Full multi-column layouts, sidebar visible

**Mobile Adaptations:**
- Sidebar: Transform to bottom navigation or hamburger menu
- Forms: Full-width inputs
- Tables: Card-based layout with vertical stacking
- Multi-column grids: Collapse to single column

---

### F. Interaction Patterns

**Form Validation:**
- Real-time validation on blur
- Inline error messages below fields
- Success checkmarks for valid fields
- Submit button disabled until form valid

**Message Step Management:**
- Drag-and-drop reordering (visual feedback during drag)
- Collapsible sections (smooth expand/collapse)
- Confirmation modal for delete actions

**Bot Execution:**
- Disable all form fields during execution
- Real-time progress updates (poll backend every 2 seconds)
- Pause/Resume functionality (secondary button)
- Completion summary modal

---

## Images

**Authentication Pages:**
- Abstract illustration of messaging/automation workflow in hero area (right side on desktop, top on mobile)
- Suggested image: Isometric illustration of interconnected messaging nodes

**Dashboard:**
- Empty state illustration when no sheets connected (centered, 200x200px)
- Suggested image: Friendly illustration of spreadsheet with connection symbols

**No images needed for:**
- Forms and configuration panels (focus on clarity)
- Data tables and progress displays

---

## Accessibility Standards

- All form inputs have associated labels (for/id matching)
- ARIA labels for icon-only buttons
- Keyboard navigation support (tab order logical)
- Focus indicators visible (ring-2)
- Error messages announced to screen readers
- Sufficient contrast ratios (WCAG AA minimum)
- Touch targets minimum 44x44px for mobile