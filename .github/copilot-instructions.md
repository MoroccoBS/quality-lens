# Copilot Instructions

## Project Overview

This is a **WXT-based browser extension** for analyzing media quality options on torrent/streaming sites and helping users choose the best quality-to-size ratio. Built with React, TypeScript, and Tailwind CSS using the WXT framework.

### Core Functionality

- **Quality Analysis**: AI-powered analysis of media listings on sites like `uhdmovies.tube`, `nyaa.si`
- **Smart Recommendations**: Finds optimal quality-to-size ratio based on user preferences
- **Auto-Navigation**: Scrolls to and highlights the recommended choice on the page
- **User Preferences**: Popup interface for selecting criteria (1080p/4K, HDR/SDR, IMAX, etc.)

## Architecture Patterns

### Extension Structure

- **Entrypoints**: All extension components live in `src/entrypoints/`
  - `background.ts` - Service worker for backend API communication and cross-tab coordination
  - `content.ts` - Content script for webpage analysis, DOM manipulation, and highlighting
  - `popup/` - User preference interface (resolution, HDR/SDR, IMAX preferences)
- **Shared Components**: React components for preference forms and quality indicators
- **Assets**: Static files in `src/assets/` and `public/`

### Domain-Specific Patterns

- **Content Analysis**: Parse media listings, file sizes, and quality indicators from target sites
- **Quality Scoring**: Algorithm for evaluating quality-to-size ratios based on user criteria
- **Page Interaction**: Programmatic scrolling and element highlighting for recommended choices
- **Site Targeting**: Content scripts configured for specific torrent/streaming domains

### WXT Framework Conventions

- Use `defineBackground()` for background scripts handling API calls and data processing
- Use `defineContentScript()` with `matches` array targeting media sites (`*.uhdmovies.tube`, `*.nyaa.si`)
- Popup manages user preferences and displays analysis results
- Background-Content messaging for coordinating analysis and highlighting
- WXT handles manifest generation and cross-browser compatibility

## Development Workflow

### Key Commands

```bash
bun dev              # Development with Chrome/Thorium
bun dev:firefox      # Development with Firefox/Zen Browser
bun build            # Production build
bun zip              # Package for store submission
bun compile          # TypeScript check only
```

### Browser Configuration

- Custom browser paths in `web-ext.config.ts`
- Chrome: Thorium browser
- Firefox: Zen browser

## Code Standards

### Styling & UI

- **Tailwind CSS v4**
- **shadcn/ui components** with "new-york" style variant
- CSS variables for theming, base color: neutral
- Component styling in `src/entrypoints/popup/style.css`

### TypeScript Patterns

- Path alias `@/` maps to `src/`
- Strict TypeScript configuration
- Component props use `React.ComponentProps<"element">` pattern
- Variant props with `class-variance-authority` (see `Button` component)

### Code Quality

- **Biome** for formatting/linting (extends `@ivangabriele/biome-config`)
- Double quotes for strings
- Space indentation
- Use `cn()` utility from `@/utils/cn` for className merging

## Integration Points

### Dependencies

- **WXT Module React**: Handles React integration (`@wxt-dev/module-react`)
- **Radix UI**: Headless components for preference forms (`@radix-ui/react-slot`)
- **Lucide React**: Icon library for quality indicators and UI
- **Tailwind Merge + clsx**: Conditional styling for highlighted elements

### Backend Integration

- **API Communication**: Background script handles calls to AI analysis backend
- **Data Processing**: Parse webpage content and send to quality analysis service
- **Cross-Origin**: Configure permissions for target domains and backend API
- **State Management**: Coordinate analysis results between background and content scripts

### File Structure Conventions

- UI components follow shadcn/ui patterns (compound exports, variants)
- Entrypoints are framework-specific (WXT) - don't treat as regular React components
- Assets referenced with `@/` alias or absolute paths from `public/`

## Extension-Specific Considerations

- **Content Scripts**: Need explicit `matches` patterns for target websites (`*.uhdmovies.tube`, `*.nyaa.si`)
- **DOM Manipulation**: Highlight and scroll to recommended media options
- **Background API**: Service worker context for backend communication (limited APIs)
- **Popup Constraints**: Limited real estate (~300x400px) for preference selection interface
- **Cross-Browser**: WXT handles compatibility, use `browser.*` APIs instead of `chrome.*`
- **Site Parsing**: Different torrent/streaming sites may have varying DOM structures for listings
