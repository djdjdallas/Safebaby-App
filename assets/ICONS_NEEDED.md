# Assets Needed

You need to add the following image files to the `assets/` directory:

## Required Files

### 1. **icon.png** (1024x1024px)
- App icon for iOS/Android
- Square format
- Use SafeBaby brand color: #10B981 (green)
- Can include "SB" text or baby food icon

### 2. **splash.png** (1284x2778px for iPhone 13 Pro Max)
- Splash screen shown while app loads
- SafeBaby logo centered
- Background color: #10B981 or white

### 3. **adaptive-icon.png** (1024x1024px)
- Android adaptive icon (foreground layer)
- Should work on circular, rounded square, and squircle masks
- Keep important content in center 66% of image

### 4. **favicon.png** (Optional, for web)
- 48x48px
- For PWA/web version

## Quick Solution

### Option 1: Use Figma/Canva
1. Create 1024x1024px artboard
2. Add green background (#10B981)
3. Add "SafeBaby" or "SB" text in white
4. Export as PNG

### Option 2: Use Online Tools
- **Figma:** figma.com (free)
- **Canva:** canva.com (free templates)
- **Adobe Express:** express.adobe.com
- **Placeholders:** Use https://placeholder.com temporarily

### Option 3: Use Default Template
```bash
# Download default Expo template icons
npx create-expo-app temp-icons --template blank
cp temp-icons/assets/*.png assets/
rm -rf temp-icons
```

## Temporary Workaround

For now, I'll create simple colored squares as placeholders so the app can run.

## Design Guidelines

**Colors:**
- Primary: #10B981 (Safety Green)
- Secondary: #3B82F6 (Trust Blue)
- Background: #FFFFFF (White)

**Style:**
- Clean and minimal
- Medical/pediatric feel
- Trust-building
- Parent-friendly

**Icon Ideas:**
- Baby bottle with checkmark
- Magnifying glass over food jar
- "SB" monogram
- Shield with baby silhouette
