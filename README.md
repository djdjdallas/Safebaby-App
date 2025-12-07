# SafeBaby Mobile App

**Production-ready React Native app for checking baby food safety**

SafeBaby helps parents scan baby food products to check for heavy metal contamination (lead, arsenic, cadmium, mercury) using real lab-tested data and AI-powered analysis.

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Expo account (free): https://expo.dev/signup
- Supabase account (free): https://supabase.com
- Physical iOS/Android device for testing (barcode scanner requires real camera)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a Supabase project at https://app.supabase.com
2. Copy your credentials from Settings > API
3. Update `.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Set Up Database

Run this SQL in your Supabase SQL Editor:

```sql
-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  upc VARCHAR(14) UNIQUE,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT,
  image_url TEXT,
  overall_safety_score INTEGER,
  lead_ppb DECIMAL,
  arsenic_ppb DECIMAL,
  cadmium_ppb DECIMAL,
  mercury_ppb DECIMAL,
  test_date DATE,
  lab_source TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User scans
CREATE TABLE user_scans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  product_id UUID REFERENCES products(id),
  scan_type TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- User favorites
CREATE TABLE user_favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  product_id UUID REFERENCES products(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Subscriptions
CREATE TABLE subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE,
  plan_type TEXT,
  status TEXT,
  current_period_end TIMESTAMPTZ
);

-- Push tokens
CREATE TABLE user_push_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  token TEXT NOT NULL,
  platform TEXT,
  UNIQUE(user_id, platform)
);

-- Product recalls
CREATE TABLE product_recalls (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id),
  recall_reason TEXT NOT NULL,
  recall_date DATE NOT NULL,
  severity TEXT
);

-- Enable Row Level Security
ALTER TABLE user_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own scans"
  ON user_scans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own favorites"
  ON user_favorites FOR ALL
  USING (auth.uid() = user_id);

-- Products are public
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT
  USING (true);
```

### 4. Run the App

```bash
# Start Expo dev server
npm start

# Or directly run on platform
npm run ios      # iOS Simulator
npm run android  # Android Emulator
```

Scan the QR code with:
- **iOS:** Camera app (opens Expo Go)
- **Android:** Expo Go app

## Features

### Core Features
✅ Barcode scanning (UPC/EAN)
✅ Product safety scores (0-100)
✅ Heavy metal levels (ppb)
✅ AI photo analysis (Claude Vision)
✅ Product search
✅ Scan history
✅ Favorites
✅ User authentication
✅ Pro subscription gating
✅ Push notifications

### Pro Features (Requires Subscription)
- Detailed contaminant levels
- Product comparison
- Alternative recommendations
- Export reports

## Project Structure

```
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Main tab navigation
│   ├── (auth)/            # Login/register
│   ├── (product)/         # Product details
│   ├── onboarding.jsx     # First-time flow
│   └── upgrade.jsx        # Pro subscription
├── components/            # Reusable components
├── contexts/              # Global state (Auth, Subscription, etc.)
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities (Supabase, API, etc.)
└── assets/                # Images, fonts
```

## Development

### Tech Stack
- **React Native** with Expo SDK 52
- **Expo Router** (file-based routing)
- **Supabase** (backend)
- **JavaScript** (no TypeScript)
- **AsyncStorage** (offline caching)

### Key Libraries
- `expo-camera` - Barcode scanning
- `expo-notifications` - Push notifications
- `@supabase/supabase-js` - Backend SDK
- `react-native-reanimated` - Animations

### Common Commands

```bash
# Clear cache and restart
npx expo start --clear

# Check for issues
npx expo doctor

# Update dependencies
npx expo install --check

# Build for production
eas build --platform ios
eas build --platform android
```

## Testing

### On Physical Device (Recommended)
1. Install Expo Go from App Store/Play Store
2. Run `npm start`
3. Scan QR code with phone camera
4. Test barcode scanning feature

### On Simulator/Emulator (Limited)
```bash
npm run ios      # Requires Xcode
npm run android  # Requires Android Studio
```

**Note:** Barcode scanner won't work in simulators - need real device.

## Building for Production

### Prerequisites
1. Install EAS CLI: `npm install -g eas-cli`
2. Login: `eas login`
3. Configure: `eas init`

### iOS Build
```bash
eas build --platform ios --profile production
```

Requirements:
- Apple Developer account ($99/year)
- App Store Connect account

### Android Build
```bash
eas build --platform android --profile production
```

Requirements:
- Google Play Console account ($25 one-time)

## Environment Variables

Required in `.env`:
```bash
EXPO_PUBLIC_SUPABASE_URL=your_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key_here
```

**Never commit `.env` to git!** (Already in `.gitignore`)

## Troubleshooting

### "Metro bundler error"
```bash
npx expo start --clear
```

### "Network error connecting to Supabase"
- Check `.env` file has correct credentials
- Verify Supabase project is active
- Check internet connection

### "Camera permission denied"
- Delete app from device
- Reinstall and allow camera permission

### "Barcode not scanning"
- Must use physical device (not simulator)
- Ensure good lighting
- Try different barcode types

## Database Schema

See `BUILD_COMPLETE.md` for full database schema and setup instructions.

## Design System

- **Colors:** Green (safe), Amber (caution), Red (avoid), Blue (CTAs)
- **Typography:** SF Pro Display (iOS), Roboto (Android)
- **Spacing:** 4px grid system
- **Philosophy:** "Calm + Scientific but Clean"

## API Integration

### Supabase Edge Function (AI Analysis)

Create `analyze-product` function in Supabase:

```javascript
// Deploy to: supabase/functions/analyze-product/index.js
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { image } = await req.json()
  // Call Claude API for analysis
  // Return safety estimation
})
```

Deploy:
```bash
supabase functions deploy analyze-product
```

## Payment Flow

SafeBaby uses **web-based payments** to avoid App Store 30% cut:

1. User taps "Upgrade to Pro"
2. App opens `safebaby.co/upgrade` in browser
3. User pays via Stripe
4. Subscription syncs to Supabase
5. App checks Supabase for Pro status

## Support

- **Expo Docs:** https://docs.expo.dev
- **Supabase Docs:** https://supabase.com/docs
- **SafeBaby Website:** https://safebaby.co

## Contributing

This is a production app for SafeBaby. For feature requests or bug reports, contact the development team.

## License

Proprietary - SafeBaby (c) 2025

## Version

- **App Version:** 1.0.0
- **Expo SDK:** 52.0.0
- **React Native:** 0.76.3

---

**Built with Expo + Supabase**
**Designed for parents who care about baby food safety** 👶🥗
# Safebaby-App
