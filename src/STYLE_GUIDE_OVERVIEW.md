# GAIN Power Style Guide Overview

This document outlines the core styling and design system tokens used throughout the GAIN Power platform.

## Typography
- **Primary Font:** 'Poppins', sans-serif (Weights: 300, 400, 500, 600, 700)
- **Base Text:** `text-black` or `text-black/80` for readability
- **Headings:** Bold and bold-tracking styles (`font-bold`, `font-black`, `tracking-tight`)

## Color Palette

### Base Theme (Light/Dark via Tailwind)
- **Background:** White (`#FFFFFF` / `hsl(0 0% 100%)`)
- **Foreground/Text:** Very Dark Gray/Black (`hsl(0 0% 3.9%)`)
- **Primary Elements:** Black/Dark (`hsl(0 0% 9%)`)

### Accent Colors (Brand)
The platform uses a vibrant set of accent colors to highlight features, programs, and interactive elements:
- **Cyan:** `#12ccf7`
- **Lime:** `#bffa30`
- **Pink:** `#eb00b0`
- **Mint:** `#48f1d0`
- **Blue:** `#144fd9`
- **Lilac:** `#ffaffc`
- **Green:** `#22b370`

## Component Styling Conventions
- **Rounded Corners:** Extensive use of rounded corners (`rounded-xl`, `rounded-2xl`, `rounded-full`) for cards, buttons, and badges.
- **Borders & Dividers:** Subtle black opacity borders (`border-black/5`, `border-black/10`).
- **Shadows:** Soft shadows (`shadow-sm`, `shadow-md`, `hover:shadow-lg`) used primarily on interactive cards and overlays.
- **Buttons:** 
  - *Primary:* Solid black background with white text (`bg-black text-white hover:bg-black/80`)
  - *Secondary/Ghost:* Light gray/opacity backgrounds with dark text (`bg-black/5 hover:bg-black/10`)
  - *Calls to Action:* Accent blue (`#144fd9`) is frequently used for primary action text or distinct buttons.
- **Rich Text:** Defined via the `.rich-text-content` class which manages standard HTML tags (h1-h3, p, ul, ol, blockquote) providing consistent article reading experiences.

## UI Components
- **Framework:** The app utilizes customized `shadcn/ui` components heavily, adapting standard primitives (like Buttons, Tabs, Dialogs, Inputs) to align with the soft-rounded, high-contrast aesthetic of the platform.
- **Icons:** `lucide-react` is used universally for scalable vector iconography.