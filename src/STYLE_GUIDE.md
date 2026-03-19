# GAIN Power Style Guide

## Design System Overview

GAIN Power uses a modern, bold design system built on **Tailwind CSS** with custom CSS variables for consistent theming. The design emphasizes clean typography, vibrant accent colors, and professional layouts.

---

## Color Palette

### Primary Colors
Defined in `index.css` as CSS variables:

```css
:root {
  --accent-cyan: #12ccf7;      /* Primary brand color - links, CTAs */
  --accent-lime: #bffa30;      /* Secondary accent - highlights */
  --accent-pink: #eb00b0;      /* Tertiary accent - donations, love */
  --accent-mint: #48f1d0;      /* Support color */
  --accent-blue: #144fd9;      /* Deep blue - trust, authority */
  --accent-lilac: #ffaffc;     /* Soft accent */
  --accent-green: #00bf63;     /* Success, positive actions */
}
```

### Neutral Scale
- **Black**: `#000000` - Primary text, headers, buttons
- **White**: `#ffffff` - Backgrounds, reverse text
- **Gray Scale**: 
  - `black/70` = 70% opacity black for body text
  - `black/50` = 50% for secondary text
  - `black/30` = 30% for disabled/muted
  - `black/10` = 10% for borders
  - `black/5` = 5% for subtle backgrounds

### Usage Guidelines
- **Cyan (#12ccf7)**: Primary CTAs, hero accents, networking features
- **Lime (#bffa30)**: Learning/training content, secondary CTAs
- **Pink (#eb00b0)**: Donations, community love, emotional connections
- **Green (#00bf63)**: Success states, verification badges, positive feedback
- **Blue (#144fd9)**: Trust indicators, professional services

---

## Typography

### Font Family
**Poppins** (Google Fonts) - Modern, friendly, highly legible sans-serif

```css
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
body { font-family: 'Poppins', sans-serif; }
```

### Type Scale
- **Hero Headlines**: `text-5xl md:text-8xl` (48px → 96px) - Bold, uppercase
- **Page Titles**: `text-3xl md:text-4xl` (30px → 36px) - Bold
- **Section Headers**: `text-2xl md:text-3xl` (24px → 30px) - Bold
- **Card Titles**: `text-lg` (18px) - Semibold
- **Body Text**: `text-sm` (14px) - Regular (400)
- **Small Text**: `text-xs` (12px) - Metadata, labels
- **Eyebrows**: `text-[10px]` (10px) - Uppercase, bold, tracking-widest

### Font Weights
- **300** (Light): Rarely used
- **400** (Regular): Body text, paragraphs
- **500** (Medium): Subheadings, emphasis
- **600** (Semibold): Card titles, buttons
- **700** (Bold): Headers, hero text

### Text Styles
```jsx
// Hero headline
<h1 className="text-5xl md:text-8xl font-black uppercase tracking-tight">

// Section header with eyebrow
<p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">
<h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">

// Body text
<p className="text-sm text-black/70 leading-relaxed">
```

---

## Spacing & Layout

### Container
```jsx
<div className="max-w-6xl mx-auto px-4 sm:px-6">
  {/* Content constrained to 1152px max-width */}
</div>
```

### Section Spacing
- **Top margin**: `mt-20` (80px) between major sections
- **Bottom padding**: `py-16 md:py-20` (64px → 80px) for dark sections
- **Card padding**: `p-6` (24px) or `p-8 md:p-10` (32px → 40px) for emphasis

### Grid Layouts
```jsx
// 3-column responsive grid
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

// 4-column responsive grid
<div className="grid grid-cols-2 md:grid-cols-4 gap-8">
```

---

## Components

### Buttons

#### Primary Button (Black)
```jsx
<Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
  Action <ArrowRight className="w-4 h-4 ml-1" />
</Button>
```

#### Accent Button (Cyan)
```jsx
<Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6">
  Primary Action
</Button>
```

#### Outline Button
```jsx
<Button variant="outline" className="border-black/20 hover:bg-black/5 rounded-full">
  Secondary Action
</Button>
```

#### Text Sizes
- Default: `text-xs` (12px) - uppercase, bold, tracking-wider
- Large: `text-sm` (14px)

### Cards

#### Standard Card
```jsx
<div className="border border-black/8 rounded-2xl p-6 hover:shadow-lg transition-shadow">
  {/* Card content */}
</div>
```

#### Featured Card (with shadow)
```jsx
<div className="border border-black shadow-lg rounded-2xl p-6">
  {/* Elevated card */}
</div>
```

### Badges

#### Tag Badge
```jsx
<span className="text-xs bg-black/5 text-black/60 px-2 py-1 rounded-full">
  Tag
</span>
```

#### Status Badge
```jsx
<span className="text-[10px] font-semibold bg-[#bffa30] px-2 py-0.5 rounded-full uppercase tracking-wider">
  Featured
</span>
```

### Icons
- **Size**: `w-4 h-4` (16px) for inline, `w-5 h-5` (20px) for emphasis, `w-6 h-6` (24px) for headers
- **Library**: Lucide React
- **Color**: Inherit from parent or use accent colors

---

## Borders & Shadows

### Border Styles
```jsx
// Subtle border
border border-black/8

// Medium border
border border-black/10

// Emphasized border
border border-black/20

// Dark section borders
border-t border-white/10
```

### Border Radius
- **Cards**: `rounded-2xl` (16px)
- **Buttons**: `rounded-full` (pill shape)
- **Inputs**: `rounded-xl` (12px)
- **Badges**: `rounded-full`
- **Icons**: `rounded-lg` (8px)

### Shadows
```jsx
// Hover elevation
hover:shadow-lg

// Featured cards
shadow-lg

// Floating elements (compare bar)
shadow-2xl
```

---

## Responsive Design

### Breakpoints (Tailwind defaults)
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px

### Mobile-First Approach
```jsx
// Base = mobile, then scale up
<div className="text-sm md:text-base lg:text-lg">
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
```

### Common Patterns
```jsx
// Responsive flex direction
<div className="flex flex-col md:flex-row gap-6">

// Responsive text sizing
<h1 className="text-3xl md:text-4xl lg:text-5xl">

// Responsive padding
<div className="px-4 sm:px-6 py-10 md:py-16">
```

---

## Animations & Transitions

### Hover States
```jsx
// Button hover
hover:bg-black/80

// Card hover
hover:shadow-lg transition-shadow

// Icon hover
hover:translate-x-1 transition-transform

// Link hover
hover:text-black transition-colors
```

### Loading States
```jsx
// Skeleton loader
<div className="h-52 animate-pulse bg-black/[0.02]" />

// Spinner
<div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
```

---

## Special Layouts

### Hero Section
```jsx
<section className="relative min-h-[90vh] flex flex-col justify-end text-white overflow-hidden">
  <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
  <div className="absolute inset-0 bg-black/35" />
  <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pb-16 md:pb-20 pt-32">
    {/* Hero content */}
  </div>
</section>
```

### Dark Sections
```jsx
<section className="bg-black text-white">
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
    {/* Dark section content */}
  </div>
</section>
```

### Accent Sections
```jsx
<section className="bg-[#12ccf7] overflow-hidden relative">
  <div className="absolute inset-0 opacity-10">
    <img src="..." className="w-full h-full object-cover" />
  </div>
  <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10">
    {/* Accent section content */}
  </div>
</section>
```

---

## Form Elements

### Input Field
```jsx
<input
  type="text"
  placeholder="Placeholder..."
  className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
/>
```

### Select Dropdown
```jsx
<Select>
  <SelectTrigger className="w-40 rounded-xl border-black/10">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
  </SelectContent>
</Select>
```

### Checkbox
```jsx
<Checkbox className="bg-white border-2 border-black/20 data-[state=checked]:bg-[#144fd9]" />
```

---

## Navigation

### Header
- Sticky: `sticky top-0 z-50`
- Background: `bg-white border-b border-black/10`
- Height: `h-16`

### Footer
- Background: `bg-black text-white`
- Border: `border-t border-black/10`
- Top margin: `mt-20`

### Links
```jsx
// Primary nav link
<Link className="px-3 py-2 text-sm font-medium text-black/70 hover:text-black">

// Footer link
<Link className="text-sm text-white/50 hover:text-white">
```

---

## Accessibility

### Focus States
All interactive elements use Tailwind's default focus rings:
```jsx
focus:outline-none focus:ring-1 focus:ring-ring
```

### Semantic HTML
- Use proper heading hierarchy (h1 → h2 → h3)
- Use `<nav>`, `<main>`, `<footer>`, `<section>` elements
- Include `alt` text on all images
- Use `aria-label` for icon-only buttons

### Color Contrast
- All text meets WCAG AA standards (4.5:1 minimum)
- Primary text: black on white (21:1)
- Secondary text: black/70 on white (14.7:1)

---

## Best Practices

### Component Organization
1. Create small, focused components in `components/` folder
2. Group related components (e.g., `components/home/`, `components/shared/`)
3. Use parallel tool calls when creating multiple files

### CSS Approach
1. **Use Tailwind utility classes** - avoid custom CSS when possible
2. **CSS variables for colors** - defined in `index.css`
3. **Responsive by default** - mobile-first approach
4. **Consistent spacing** - use Tailwind scale (4, 6, 8, 10, 12, 16, 20)

### File Editing
1. **Always use find_replace** for editing existing files
2. **Exception**: Entity JSON files use write_file
3. **Read files first** if content is uncertain
4. **Batch operations** when updating multiple sections

---

## Quick Reference

### Common Utility Combinations

#### Section Header
```jsx
<div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
  <div>
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Eyebrow</p>
    <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Heading</h2>
  </div>
  <Link className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black">
    View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
  </Link>
</div>
```

#### Card Grid
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map(item => (
    <div key={item.id} className="border border-black/8 rounded-2xl p-6 hover:shadow-lg transition-shadow">
      {/* Card content */}
    </div>
  ))}
</div>
```

#### Icon Container
```jsx
<div className="w-12 h-12 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
  <Icon className="w-6 h-6 text-[#12ccf7]" />
</div>
```

---

## Resources

- **Tailwind Documentation**: https://tailwindcss.com/docs
- **Lucide Icons**: https://lucide.dev
- **shadcn/ui Components**: Pre-installed in `components/ui/`
- **Poppins Font**: Google Fonts

---

**Last Updated**: March 2026