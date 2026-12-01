# PRODUCT.md — Medmity

## What Medmity Is
Medmity is an offline-first pharmacy inventory and counter Point-of-Sale (POS) mobile app built with React Native for retail pharmacy owners and counter pharmacists on Android and iOS.

## Core Workflows
- **Counter POS & Billing**: Search medicines or scan barcodes, auto-select batches via FEFO (First Expired, First Out) with manual batch override, apply percentage or flat discounts, calculate GST, verify Rx prescription compliance, generate invoices, and review bill history.
- **Inventory & Batch Control**: Track medicines by category, rack location, low-stock threshold, GST rate, batch expiry, and stock ledger audit trail; receive stock via purchase orders.
- **Reports & Alerts**: Monitor expired and expiring batches (`<=30d`, `60-90d`), low-stock SKUs, 7-day sales trends, and stock valuation (cost vs. MRP vs. potential profit).
- **Suppliers & Backups**: Manage distributors, draft reorder wishlists (with low-stock auto-fill), convert drafts to stock-in, customize shop details, switch Light/Dark/System themes, and export/import full JSON backups.

## Surface Mode & Constraints
- **Mode**: Operate (task-oriented counter software requiring fast scanability, >= 4.5:1 text contrast, tabular numerals, and >= 44pt touch targets).
- **Platforms**: Cross-platform React Native (0.86.2) supporting Android and iOS without breaking offline local storage (`AsyncStorage`) or CI release builds.
