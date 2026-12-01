# DESIGN.md — Medmity Design System

## Visual Direction
**Achromatic Clinical Ledger (Light)** and **True Slate Flat (Dark)** paired with **iOS 26-inspired Liquid Glass** (`liquid-glass` skill):
- **Content layer (`GlassBackground`, resting `GlassSurface`, `ListGroup`, `SalesChart`)**: Solid tonal surfaces (`background` -> `cardBackground` -> `surfaceSubtle`) with crisp `1px` dividers/borders. Glass is never applied to resting lists, tables, or text blocks.
- **Navigation & interactive control layer**:
  - **Floating Tab Dock (`AnimatedTabBar`)**: Translucent Liquid Glass capsule (`variant="prominent"`) with hex+opacity SVG refraction sheen, specular top rim, and real-time horizontal finger-scrubbing (`PanResponder`) where the active glass lens expands and glides smoothly across tabs.
  - **Interactive Toggle (`LiquidGlassSwitch`)**: Real-time finger-tracking toggle where pressing or sliding across the switch morphs the thumb into a translucent refractive Liquid Glass droplet (`scaleX: 1.22, scaleY: 1.18`) before springing into place.
  - **Interactive Segmented Track (`SegmentedControl`)**: Finger-scrubbable sliding Liquid Glass capsule pill with refraction sheen.
  - **Interactive Glass Buttons & Sheets (`Button variant="glass"`, `BottomSheet`, `AlertModal`, `POSCartScreen` docked bar)**: Spring scale feedback, translucent refraction sheen, and accessible `reduceMotion` / `reduceTransparency` fallbacks.

## Color Tokens (`src/theme/tokens.ts`)
- **Primary Accent**: `#0B63E5` (Light) / `#3B82F6` (Dark)
- **Ground & Surface**: `#F4F6F9` / `#FFFFFF` (Light); `#0B0E14` / `#141923` (Dark)
- **Ink**: `#0F172A` / `#475569` / `#64748B` (Light); `#F1F5F9` / `#94A3B8` / `#64748B` (Dark)
- **Semantic (Data & Alerts only)**: Success `#15803D` / `#4ADE80`, Warning `#B45309` / `#FBBF24`, Danger `#BE123C` / `#FB7185`, Info `#0369A1` / `#38BDF8`
