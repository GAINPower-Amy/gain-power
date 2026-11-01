# GAIN Power — UI/UX Style Guide

> v2.0 · Last updated: June 2026
> 
> This guide documents the actual design patterns, components, and conventions used across the GAIN Power platform. It supersedes all prior style documentation.

---

## Imagery Policy: No AI-Generated Images

No AI-generated images may appear anywhere on the site. All imagery — hero photos, banners, avatars, share cards, illustrations, placeholders — must come from one of:

- Real stock photography (Unsplash, etc.)
- A user-uploaded file
- An organization-provided logo / photo / video
- An original in-app asset (SVG, CSS, base64 icon)

Empty states and default avatars use a plain silhouette, initials block, or neutral lucide icon — never an AI-generated face or scene. The `generateImage` functions in the share-card components are html2canvas DOM snapshots, not AI, and are allowed. When a feature needs a new image, choose a real stock photo or an upload; do not use the AI image generator.

---

## Design Philosophy

GAIN Power's interface operates across **two visual modes** that serve different contexts:

| Mode | Use Case | Character |
|---|---|---|
| **Standard** | Cards, lists, forms, dashboards | Clean, soft, professional |
| **Brutalist** | Hero sections, feature cards, CTAs | Bold, high-contrast, energetic |

Both modes use the same color palette, typography, and spacing system — they differ only in border weight, shadow treatment, and corner radius.

---

## Color Palette

### Accent Colors (Brand)

```css
--accent-cyan:   #12ccf7;   /* Primary: links, CTAs, networking */
--accent-lime:   #bffa30;   /* Learning, growth, career content */
--accent-pink:   #eb00b0;   /* RARE highlight only: one element per screen, never buttons, labels, or gradients */
--accent-mint:   #48f1d0;   /* Support, secondary highlights */
--accent-blue:   #144fd9;   /* Trust, professional services */
--accent-lilac:  #ffaffc;   /* Soft decoration */
--accent-green:  #00bf63;   /* Success, verification, positive states */
```

### Neutrals

| Token | Value | Usage |
|---|---|---|
| `black` | `#000000` | Primary text, buttons, hard borders |
| `black/80` | 80% black | Rich body text |
| `black/70` | 70% black | Secondary body text |
| `black/60` | 60% black | Label text, metadata |
| `black/50` | 50% black | Tertiary text, footer links |
| `black/40` | 40% black | Icon tint, subtle metadata |
| `black/30` | 30% black | Disabled, eyebrow text |
| `black/20` | 20% black | Medium borders |
| `black/10` | 10% black | Subtle borders, dividers |
| `black/8` | 8% black | Card borders (standard) |
| `black/5` | 5% black | Subtle backgrounds, tag pills |
| `white` | `#FFFFFF` | Page backgrounds, reverse text |
| `white/80` | 80% white | Body text on dark |
| `white/70` | 70% white | Secondary text on dark |
| `white/50` | 50% white | Footer links on dark |
| `white/40` | 40% white | Placeholder text on dark |
| `white/10` | 10% white | Dark section borders |

### Color Assignments by Feature Area

| Feature | Accent | Rationale |
|---|---|---|
| Networking & People | `#12ccf7` (Cyan) | Open, approachable |
| Jobs & Hiring | `#bffa30` (Lime) | Growth, opportunity |
| Organizations & Services | `#12ccf7` (Cyan) | Primary, bold, distinctive |
| Learning & Training | `#00bf63` (Green) | Growth, progress |
| Trust & Professional | `#144fd9` (Blue) | Authority, reliability |
| Donations & Community | `#12ccf7` (Cyan) for CTAs, black for labels | Emotional connection without a loud accent |

### Dark Section Overrides

On `bg-black` sections:
- Body text → `text-white/80`
- Secondary text → `text-white/70`
- Muted text → `text-white/50`
- Accents keep their hex values. Pink is rare: one element per screen, never buttons, tags, tabs, or gradients (see Site color rules in the design system README)
- Borders → `border-white/10`

---

## Typography

### Font Stack

**Poppins** (Google Fonts) — loaded via `@import` in `index.css`. Weights: 300, 400, 500, 600, 700.

```css
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
body { font-family: 'Poppins', sans-serif; }
```

### Type Scale & Usage

| Role | Tailwind Classes | Size | Weight | Case |
|---|---|---|---|---|
| Hero Headline | `text-5xl md:text-8xl font-black uppercase tracking-tight` | 48–96px | 900 | UPPER |
| Page Title | `text-3xl md:text-4xl font-black uppercase tracking-tight` | 30–36px | 900 | UPPER |
| Section Header | `text-3xl md:text-4xl font-black uppercase tracking-tight` | 30–36px | 900 | UPPER |
| Card Title | `text-base font-bold` or `text-sm font-semibold` | 14–16px | 600–700 | Sentence |
| Body Paragraph | `text-sm text-black/80 leading-relaxed` | 14px | 400 | Sentence |
| Metadata | `text-xs text-black/50` | 12px | 400 | Sentence |
| Button Label | `text-xs font-bold uppercase tracking-wider` | 12px | 700 | UPPER |
| Small Button | `text-[10px] font-bold uppercase tracking-wider` | 10px | 700 | UPPER |
| Eyebrow | `text-[10px] font-bold uppercase tracking-[0.2em] text-black/30` | 10px | 700 | UPPER |

### Key Typography Rules

- **Headings are always uppercase, black, and font-black (900)** — never regular weight, never sentence case
- **Section headers get a thick bottom border** — `border-b-4 border-black pb-4` (brutalist) or `border-b-2 border-black pb-4` (standard)
- **Card titles are sentence case** — not uppercase
- **Body text uses `text-black/80` with `leading-relaxed`** for readability
- **Never center-align body text** — left-align for readability
- **"View All" links use `text-xs font-bold uppercase tracking-wider`** with an arrow icon

---

## Spacing & Layout

### Container

```jsx
<div className="max-w-6xl mx-auto px-4 sm:px-6">
  {/* 1152px max-width, responsive padding */}
</div>
```

For wider layouts (directories):
```jsx
<div className="max-w-7xl mx-auto px-4 sm:px-6">
```

### Vertical Rhythm

| Context | Spacing |
|---|---|
| Between major sections | `py-20` (80px) |
| Section heading → content | `mb-8` (32px) |
| Card → next card (list) | `mb-2` or `space-y-4` |
| Card internal padding | `p-5` or `p-6` |
| Grid gap (cards) | `gap-4` (16px) |
| Dark section padding | `py-16 md:py-20` |

### Grid Patterns

```jsx
// 2-column (jobs + events side by side)
<div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

// 3-column card grid
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

// 4-column (hero widgets)
<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

// 2×2 stat grid
<div className="grid grid-cols-2 md:grid-cols-4 gap-8">
```

---

## Components

### Standard Card

The default card pattern used for lists, directories, and feeds.

```jsx
<div className="bg-white border border-black/8 rounded-xl hover:border-black/20 hover:shadow-md transition-all duration-300">
  {/* content */}
</div>
```

**Rules:**
- `border-black/8` — subtle, non-aggressive border
- `rounded-xl` (12px) — standard; `rounded-2xl` (16px) for featured/organization cards
- `hover:shadow-md` — gentle elevation on hover
- `hover:border-black/20` — border darkens on hover
- Always use `transition-all duration-300`

### Brutalist Card

The high-impact card pattern used on the home page for feature widgets and CTAs.

```jsx
<div className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform">
  {/* content */}
</div>
```

**Rules:**
- `border-2 border-black` — thick, high-contrast border
- `shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]` — solid offset shadow (no blur)
- `rounded-2xl` (16px) — softer corners to balance the hard shadow
- `hover:-translate-y-1` — lifts on hover
- Use for: hero widgets, feature tiles, primary CTAs

**Brutalist accent button (inside brutalist cards):**
```jsx
<button className="rounded-lg bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#12ccf7] transition-colors">
```

**Brutalist shadow variations:**
```jsx
// Standard brutalist
shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]

// Deeper (hover state)
hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]

// Small (icon containers, badges inside brutalist cards)
shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
```

### Buttons

#### Primary (Black)
```jsx
<button className="bg-black text-white hover:bg-black/80 rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs">
  Action Label
</button>
```

#### Accent (Cyan — default CTA)
```jsx
<button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs">
  Primary CTA
</button>
```

#### Pink Accent (rare: one element per screen)
```jsx
<button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs">
  Donate / Join
</button>
```

#### Outline (Secondary)
```jsx
<button className="border border-black/20 bg-white hover:bg-black/5 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black/70">
  Secondary
</button>
```

#### Small Brutalist (in cards)
```jsx
<button className="rounded-lg bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#12ccf7] transition-colors px-3 py-2">
```

**Button conventions:**
- Always `rounded-full` (pill) unless in brutalist context → then `rounded-lg`
- Labels always uppercase, bold, with `tracking-wider`
- Text size: `text-xs` (12px) default, `text-[10px]` for small/compact
- NEVER use sentence case on button labels
- Icon + label: icon size `w-4 h-4`, gap-1.5 or gap-2

### Badges & Tags

#### Feature/Status Badge
```jsx
<span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
  Featured
</span>
```

#### Tag Pill
```jsx
<span className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full text-black/50">
  tag-name
</span>
```

#### Boosted Badge
```jsx
<span className="text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
  <Zap className="w-3 h-3 fill-amber-500 text-amber-500 inline mr-1" /> Boosted
</span>
```

#### Membership Badge
```jsx
<span className="text-[10px] font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
  Premium
</span>
```

#### Identity Badge (org cards)
```jsx
<span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[9px] font-bold rounded-sm uppercase tracking-wider">
  Women-Owned
</span>
```

### Section Headers

#### Brutalist (Home page)
```jsx
<div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
  <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Section Title</h2>
  <Link to="/page" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/60 hover:text-black mb-1">
    View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
  </Link>
</div>
```

#### Standard
```jsx
<div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
  <div>
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Eyebrow Label</p>
    <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Section Title</h2>
  </div>
</div>
```

### Icon Container

```jsx
// Standard
<div className="w-12 h-12 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
  <Icon className="w-6 h-6 text-[#12ccf7]" />
</div>

// Brutalist (inside brutalist cards)
<div className="w-12 h-12 rounded-xl bg-[#12ccf7] border-2 border-black text-black flex items-center justify-center">
  <Icon className="w-6 h-6" />
</div>
```

### Empty States

```jsx
<div className="text-slate-500 text-sm py-8 text-center border-2 border-dashed border-slate-300 rounded-xl">
  No items available.
</div>
```

### Loading Skeletons

```jsx
<div className="animate-pulse">
  <div className="h-4 bg-black/5 rounded w-3/4 mb-2" />
  <div className="h-3 bg-black/5 rounded w-1/2" />
</div>
```

### Spinner

```jsx
<div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
```

---

## Card Patterns by Content Type

### Job Card (Standard)
```jsx
<Link to={jobUrl} className="bg-white border border-black/8 rounded-xl p-5 hover:border-black/20 hover:shadow-md transition-all duration-300">
  <div className="flex gap-4">
    <div className="w-16 h-16 rounded-xl bg-black/5 shrink-0 border border-black/5 overflow-hidden">
      <img src={logo} className="w-full h-full object-cover" />
    </div>
    <div className="min-w-0 flex-1">
      <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">{title}</h3>
      <p className="text-xs text-black/50 mt-0.5">{orgName}</p>
      <div className="flex items-center gap-3 mt-2 flex-wrap">
        <Badge variant="outline" className="text-[10px] border-black/10 text-black/60">{type}</Badge>
        <span className="text-[10px] text-black/40">{location}</span>
      </div>
    </div>
  </div>
</Link>
```

### Job Card (Brutalist — Home Page)
```jsx
<Link to={jobUrl} className="flex items-start gap-4 p-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 bg-white transition-all">
  <div className="w-12 h-12 rounded-lg bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center shrink-0 overflow-hidden">
    <img src={logo} className="w-full h-full object-cover" />
  </div>
  <div className="flex-1">
    <h3 className="font-bold text-base text-slate-900 line-clamp-1">{title}</h3>
    <p className="text-sm text-slate-700 font-medium">{orgName}</p>
    <p className="text-xs text-slate-500 mt-1">{location}</p>
  </div>
</Link>
```

### Event Card (Standard)
```jsx
<div className="bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300">
  <div className="flex flex-col sm:flex-row">
    <div className="w-full sm:w-48 h-32 sm:h-auto shrink-0 bg-black/5">
      <img src={image} className="w-full h-full object-cover" />
    </div>
    <div className="flex flex-1">
      {/* Date block — 80px left column, light bg, border-right */}
      <div className="w-20 shrink-0 bg-black/[0.03] flex flex-col items-center justify-center p-3 border-r border-black/5">
        <span className="text-[10px] font-semibold uppercase text-black/40">JUN</span>
        <span className="text-2xl font-bold leading-tight">19</span>
        <span className="text-[10px] text-black/40">Thu</span>
      </div>
      <div className="p-4 flex-1">
        <h3 className="font-semibold text-sm group-hover:text-[#144fd9]">{title}</h3>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[10px] text-black/40"><Clock className="w-3 h-3 inline mr-1" />3:00 PM</span>
          <Badge variant="outline" className="text-[10px] border-black/10 text-black/60">Virtual</Badge>
        </div>
      </div>
      {/* Action column */}
      <div className="flex flex-col items-end justify-between p-3 shrink-0 gap-2 border-l border-black/5">
        <SaveButton />
        <button className="text-[10px] font-semibold px-2.5 py-1 rounded-full border border-black/15">RSVP</button>
      </div>
    </div>
  </div>
</div>
```

### Organization Card (Standard)
```jsx
<div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-xl transition-all duration-300">
  {/* Cover image — 112px */}
  <div className="h-28 bg-black/5 relative overflow-hidden">
    <img src={coverImage} className="w-full h-full object-cover" />
  </div>
  {/* Body — logo overlaps cover by 32px */}
  <div className="p-5 pt-0 relative">
    <div className="w-16 h-16 rounded-xl border-[3px] border-white bg-white shadow-md -mt-8 relative z-10 overflow-hidden">
      <img src={logo} className="w-full h-full object-cover" />
    </div>
    <h3 className="font-bold text-base text-slate-900 mt-4">{orgName}</h3>
    <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">{tagline}</p>
    <Badge variant="outline" className="text-[10px] border-black/10 text-black/60 mt-3">{orgType}</Badge>
  </div>
</div>
```

### Post Card (Standard)
```jsx
<Link to={postUrl} className="bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300">
  <div className="h-40 overflow-hidden">
    <img src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
  </div>
  <div className="p-5">
    <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-2">{title}</h3>
    <div className="flex items-center gap-3 mt-3">
      <span className="text-[10px] text-black/40">{author}</span>
      <span className="text-[10px] text-black/40"><Clock className="w-3 h-3 inline mr-1" />2 days ago</span>
    </div>
    <div className="flex gap-1.5 mt-3">
      <span className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full text-black/50">tag</span>
    </div>
  </div>
</Link>
```

---

## Forms & Inputs

### Text Input
```jsx
<input
  type="text"
  placeholder="Search..."
  className="w-full px-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30 placeholder:text-black/40"
/>
```

### Text Input with Icon
```jsx
<div className="relative">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
  <input className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30" />
</div>
```

### Select Dropdown (shadcn/ui)
```jsx
<Select>
  <SelectTrigger className="w-40 rounded-xl border-black/10">
    <SelectValue placeholder="Select..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option">Option</SelectItem>
  </SelectContent>
</Select>
```

### Checkbox
```jsx
<Checkbox className="bg-white border-2 border-black/20 data-[state=checked]:bg-[#144fd9]" />
```

### Textarea
```jsx
<textarea className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:border-black/30 resize-none" rows={4} />
```

### Form Labels
```jsx
<label className="text-sm font-semibold text-black mb-1.5 block">Field Name</label>
```

---

## Navigation & Layout

### Header
- `sticky top-0 z-50`
- `bg-white border-b border-black/10`
- Height: `h-16`
- Nav links: `text-sm font-medium text-black/70 hover:text-black`

### Mobile Bottom Nav
- Fixed to bottom on mobile (`fixed bottom-0`)
- Hidden on desktop (`lg:hidden`)
- `bg-white border-t border-black/10`

### Footer
- `bg-black text-white`
- `border-t border-black/10`
- `mt-20` (always 80px above footer)
- Internal padding: `py-16`
- Link color: `text-white/50 hover:text-white`

---

## Dark Sections

Used for CTAs, footers, and emphatic content blocks.

```jsx
<section className="bg-black text-white py-24">
  <div className="max-w-6xl mx-auto px-4 sm:px-6">
    {/* Eyebrow */}
    <p className="text-[#bffa30] text-xs font-bold tracking-widest uppercase mb-4">Eyebrow</p>
    {/* Heading */}
    <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-6">
      Bold Heading
    </h2>
    {/* Body */}
    <p className="text-white/70 text-lg mb-10 max-w-md">
      Supporting copy here.
    </p>
    {/* Buttons */}
    <button className="bg-[#bffa30] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm">
      Primary CTA
    </button>
  </div>
</section>
```

### Accent Color Sections

```jsx
<section className="bg-[#12ccf7] py-12">
  <div className="max-w-6xl mx-auto px-4 sm:px-6">
    {/* Content with black text on accent background */}
    <h3 className="text-xl font-black uppercase tracking-tight text-black">Heading</h3>
    <p className="text-black/80 font-medium text-sm">Body text</p>
    <button className="bg-black text-white rounded-full font-bold uppercase">CTA</button>
  </div>
</section>
```

---

## Images

### Standard Image
```jsx
<img src={url} alt="Descriptive alt text" className="w-full h-full object-cover" />
```

### Grayscale (Hero/Editorial)
```jsx
<img src={url} className="w-full h-full object-cover grayscale" />
```

### Unsplash Source Pattern
Use Unsplash URLs with `q=80&auto=format&fit=crop` and appropriate dimensions:
```
https://images.unsplash.com/photo-XXXXX?q=80&w=600&auto=format&fit=crop
```

**Common fallback images:**
- Jobs: `photo-1497215728101-856f4ea42174`
- Events: `photo-1540575467063-178a50c2df87`
- Networking: `photo-1540317580384-e5d43616b9aa`
- Training: `photo-1551818255-e6e10975bc17`

---

## Icons

- **Library**: `lucide-react` exclusively
- **Sizes**: `w-3 h-3` (inline with 10px text), `w-4 h-4` (default inline), `w-5 h-5` (nav/search), `w-6 h-6` (icon containers)
- **Color**: Inherit from parent via `text-*` — never hardcode icon colors

---

## Animations & Transitions

### Hover Patterns (Standard)
```
hover:border-black/20 hover:shadow-md    — Cards
hover:text-black hover:bg-black/5        — Links, icon buttons
hover:bg-black/80                        — Black buttons
hover:bg-[#12ccf7]/90                    — Accent buttons
group-hover:text-[#144fd9]               — Card title inside link
group-hover:translate-x-1                — Arrow icon in "View All"
group-hover:scale-105                    — Card image zoom
```

### Hover Patterns (Brutalist)
```
hover:-translate-y-1                      — Card lift
hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]  — Deeper shadow
hover:bg-[#12ccf7]                       — Icon container fill
hover:bg-[#bffa30]                       — Secondary fill
```

### Transition Classes
- Standard: `transition-all duration-300`
- Image zoom: `transition-transform duration-500`
- Color-only: `transition-colors`

---

## Responsive Design

### Breakpoints (Tailwind defaults)
- `sm` — 640px
- `md` — 768px
- `lg` — 1024px
- `xl` — 1280px

### Mobile-First Conventions

```jsx
// Stack on mobile, side-by-side on desktop
<div className="flex flex-col md:flex-row gap-6">

// Single column → 2 → 3
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

// Responsive text
<h1 className="text-3xl md:text-4xl lg:text-5xl">

// Responsive padding
<div className="px-4 sm:px-6 py-10 md:py-20">

// Show/hide by breakpoint
<span className="hidden sm:inline">...</span>   // Hide on mobile
<div className="lg:hidden">...</div>             // Mobile only
```

---

## Accessibility

### Text Contrast (WCAG AA)
- Black on white → 21:1 ✓
- Black/70 on white → ~14.7:1 ✓
- Black/50 on white → ~10:1 ✓
- White on black → 21:1 ✓
- White/80 on black → ~15:1 ✓

### Focus States
All interactive elements use Tailwind defaults:
```
focus:outline-none focus:ring-1 focus:ring-ring
```

### Semantic Structure
- Use proper heading hierarchy (`h1` → `h2` → `h3`)
- Use `<nav>`, `<main>`, `<footer>`, `<section>` elements
- All images must have `alt` text
- Icon-only buttons must have `aria-label`

---

## Component Organization

### File Structure
```
components/
  home/           — Home page sections
  shared/         — Reusable across the app
  directory/      — Directory-specific
  feed/           — Activity feed
  messages/       — Messaging
  ui/             — shadcn/ui primitives
  dashboard/      — User dashboard widgets
  ...
```

### Import Pattern
```jsx
import ComponentName from "@/components/group/ComponentName";
```

---

## Quick Reference: Tailwind Class Recipes

### Section Header (Brutalist)
```jsx
<div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
  <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Title</h2>
  <Link className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/60 hover:text-black mb-1">
    View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
  </Link>
</div>
```

### Card Grid (3 columns)
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map(item => (
    <div key={item.id} className="bg-white border border-black/8 rounded-xl p-6 hover:border-black/20 hover:shadow-md transition-all duration-300">
      ...
    </div>
  ))}
</div>
```

### Standard Icon Container
```jsx
<div className="w-12 h-12 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
  <Icon className="w-6 h-6 text-[#12ccf7]" />
</div>
```

### Feature Badge
```jsx
<span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
  Featured
</span>
```

### Dark Section
```jsx
<section className="bg-black text-white py-24">
  <div className="max-w-6xl mx-auto px-4 sm:px-6">
    <p className="text-[#bffa30] text-xs font-bold tracking-widest uppercase mb-4">Eyebrow</p>
    <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-6">Heading</h2>
    <p className="text-white/70 text-lg mb-10 max-w-md">Body text.</p>
  </div>
</section>
```

### Brutalist Widget Card
```jsx
<div className="bg-white rounded-2xl p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform">
  <div className="w-12 h-12 rounded-xl bg-[#12ccf7] border-2 border-black text-black flex items-center justify-center mb-4">
    <Icon className="w-6 h-6" />
  </div>
  <h3 className="text-xl font-black uppercase tracking-tight mb-2">Title</h3>
  <p className="text-xs text-gray-600 mb-6">Description.</p>
  <button className="w-full py-2.5 rounded-lg bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#12ccf7] transition-colors">
    Action
  </button>
</div>
```

---

## Do's and Don'ts

| Do | Don't |
|---|---|
| Use Poppins for everything | Mix in other fonts |
| Uppercase all headings and button labels | Use sentence case for headings |
| Use accent colors from the defined palette | Introduce new colors outside the 7 accents |
| Left-align body text | Center-align paragraphs |
| Use `rounded-full` for buttons (standard) | Use sharp corners on standard buttons |
| Use `rounded-xl`/`rounded-2xl` for cards | Use sharp corners on cards |
| Pick one card mode per section (standard or brutalist) | Mix brutalist and standard cards in the same grid |
| Use `text-black/80` for body text | Use pure black for paragraphs |
| Use `border-black/8` for standard card borders | Use heavy borders in standard contexts |
| Include empty states for every list | Leave empty lists blank |
| Include loading skeletons for async content | Show nothing while loading |

---

## Resources

- **Tailwind CSS**: https://tailwindcss.com/docs
- **Lucide Icons**: https://lucide.dev/icons
- **shadcn/ui**: Components in `@/components/ui/`
- **Poppins Font**: Google Fonts
- **Unsplash**: Stock photography