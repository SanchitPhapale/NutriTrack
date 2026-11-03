# NutriTrack

A static, installable nutrition diary PWA built with HTML, CSS and Vanilla JavaScript.

## Run locally in VS Code

1. Extract `NutriTrack.zip`.
2. Open the `NutriTrack` folder in VS Code.
3. Install the **Live Server** extension (or use any static local HTTP server).
4. Right-click `index.html` → **Open with Live Server**.
5. The site opens at a local HTTP address. Use that address for testing.

> Opening `index.html` directly with `file://` may display the interface, but service workers and PWA installation require HTTP/HTTPS.

## Deploy to Vercel

1. Create a GitHub repository and upload the contents of this folder.
2. Import the repository in Vercel.
3. Framework preset: **Other**.
4. Build command: leave empty.
5. Output directory: `.` (project root).
6. Deploy. Vercel serves the static files over HTTPS, enabling PWA installation.

## Included features

- Responsive dashboard, sidebar navigation and light/dark theme
- Food search database with raw ingredients and prepared dishes
- Quantity calculator and food diary grouped by meals
- Macro chart, weekly calorie chart and nutrient totals
- Seven-day history, calories-burned entry and CSV export
- Custom food creator and recipe calculator
- Optional profile, BMI estimate and editable daily targets
- Local JSON backup and restore
- Web app manifest and service worker for offline caching

## Food data notes — please read

The bundled starter catalogue is a practical starter set, not literally every food in the world. It includes common fruits, vegetables, grains, pulses, dairy, eggs/meat, nuts/seeds, Indian prepared foods, snacks, sweets and beverages.

Most generic raw-food values are reference-style estimates per 100 g. Prepared dishes are approximate examples because recipes vary by ingredient ratios, oil, salt, brand and cooking method. Verify values against reliable food-composition references or package labels. A blank/unavailable nutrient is not the same as zero. The data schema includes fields for vitamins A, B1, B2, B3, B5, B6, B7, B9, B12, C, D, E and K, minerals, omega-3, sugars and fat subtypes. Many values are unavailable for individual starter foods; the interface displays an em dash rather than inventing a value. The data is not a fully verified complete nutrient profile for every food.

You can add custom foods using label/recipe values and build recipes from database ingredients. The app calculates from the values supplied.

## Privacy and storage

No account or backend is used. Diary, profile, targets, recipes and custom foods are saved in this browser's local storage on this device. They do not sync across devices or browsers. Download a backup periodically. Clearing browser storage can remove your data.

## PWA and offline notes

The service worker caches the core app shell and bundled food JSON. Chart.js and Google Fonts are loaded from third-party CDNs when online; charts/fonts may not load offline if they were not cached by the browser. Food diary features and core interface are local. Host on HTTPS for installation.

## Nutrition and health disclaimer

NutriTrack is an educational tracking tool, not medical advice. Calorie and nutrient estimates can be inaccurate, especially for mixed dishes and restaurant food. Personal nutrient needs vary. Consult a qualified health professional for medical nutrition advice.

## Technology

HTML5 · CSS3 · Vanilla JavaScript · Chart.js (CDN) · localStorage · Service Worker · Web App Manifest
