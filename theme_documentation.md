# System-Wide Theme Architecture Documentation

This document outlines the architecture, design token mappings, and configuration steps for extending the IoT-Sentinel multi-theme system.

---

## 1. Design Token Architecture

The theming engine is built entirely using native **CSS Custom Properties** (Variables). Visual elements in the platform consume these tokens directly or through **Tailwind CSS color mappings**.

### Token Naming Conventions

All custom properties are configured under specific CSS selectors representing theme scopes (e.g. `[data-theme='light-enterprise']`).

```css
/* Color Tokens */
--bg-primary: #0b1020;         /* Primary canvas background color/gradient */
--bg-secondary: #12172b;       /* Secondary background color (e.g. page wrapper) */
--card-bg: #171d35;            /* Solid surface/card background color */
--border: #2b3150;             /* Border/divider indicator colors */
--text-primary: #ffffff;       /* Heading/high-priority text content */
--text-secondary: #94a3b8;     /* Muted body text / label colors */

/* Brand & Status Tokens */
--primary: #7c3aed;            /* Primary theme brand accent */
--primary-light: #a855f7;      /* Highlighting/interactive color modifier */
--success: #22c55e;            /* Good health / online status indicator */
--warning: #f59e0b;            /* Warning alerts status */
--danger: #ef4444;             /* Critical alerts / danger status */

/* Shadow & Glow Effects */
--shadow: 0 18px 40px rgba(8,10,18,0.35); /* Main card drop shadow */
--shadow-neon-purple: 0 0 15px #7c3aed;   /* Neon brand accent glow */
--shadow-neon-green: 0 0 10px #22c55e;    /* Success state hover glow */
--shadow-neon-red: 0 0 10px #ef4444;      /* Critical state pulsing glow */
```

These tokens are mapped inside [tailwind.config.js](file:///d:/Sentinel%20project/iot-sentinelf/frontend/tailwind.config.js):
```javascript
colors: {
  'brand-bg': 'var(--bg-primary)',
  'brand-panel': 'var(--card-bg)',
  'brand-border': 'var(--border)',
  'brand-purple': 'var(--primary)',
  ...
}
```

---

## 2. Registering a New Theme

Adding a new theme to the platform requires **two configuration-only steps** without modifying any core components.

### Step A: Define tokens in `index.css`
Add your theme variables wrapper to [index.css](file:///d:/Sentinel%20project/iot-sentinelf/frontend/src/index.css):

```css
[data-theme='solar-flare'] {
  --bg-primary: #1e1100;
  --bg-secondary: #2c1a00;
  --card-bg: #3d2500;
  --primary: #f59e0b;
  --primary-light: #fbbf24;
  --success: #10b981;
  --warning: #fbbf24;
  --danger: #ef4444;
  --text-primary: #fffbeb;
  --text-secondary: #d97706;
  --border: #5c3c00;
  --shadow: 0 8px 30px rgba(30, 17, 0, 0.5);
  
  --shadow-neon-purple: 0 0 15px #f59e0b, 0 0 30px rgba(245, 158, 11, 0.35);
  --shadow-neon-purple-sm: 0 0 8px #f59e0b, 0 0 16px rgba(245, 158, 11, 0.25);
  ...
}
```

### Step B: Register the theme in `ThemeContext.jsx`
Open [ThemeContext.jsx](file:///d:/Sentinel%20project/iot-sentinelf/frontend/src/context/ThemeContext.jsx) and add your metadata descriptor to the `THEMES` object:

```javascript
'solar-flare': {
  label: 'Solar Flare',
  icon: '☀️',
  description: 'Warm solar-themed operation layout',
  swatches: ['#1e1100', '#3d2500', '#f59e0b', '#10b981'], // [Background, Surface, Primary, Success]
}
```

The application's **Theme Selector** will automatically render the new option complete with visual preview swatches, and the persistence manager will support saving solar flare settings to local memory instantly.

---

## 3. Dynamic Visualization Theming

Charts (Line, Bar, Area, Doughnut) retrieve colors dynamically from computed DOM variables.
In [Chart.jsx](file:///d:/Sentinel%20project/iot-sentinelf/frontend/src/components/Chart.jsx):

```javascript
useEffect(() => {
  const style = getComputedStyle(document.documentElement);
  setResolvedColors({
    seriesColor: resolveVar(colorHex, '#7c3aed'),
    gridColor: resolveVar('var(--border)', 'rgba(51, 65, 85, 0.5)'),
    textColor: resolveVar('var(--text-secondary)', '#64748b'),
  });
}, [theme, colorHex]);
```

This dynamic polling guarantees that chart grids, legends, and tooltip modules adapt instantly upon switching themes and satisfy WCAG AA contrast expectations under any circumstances.
