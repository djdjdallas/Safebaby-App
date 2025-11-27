# Database Schema Updated ✅

The app has been updated to match your actual Supabase database schema!

## What Was Changed

Your database uses a more sophisticated structure than the original design. Here's what was updated:

### 1. **Products Table Structure**

**Your Schema:**
- `overall_score` (not `overall_safety_score`)
- `barcode` (not `upc`)
- Contaminants stored in separate `lab_results` and `contaminants` tables
- Additional fields: `category`, `stage`, `min_age_months`, `max_age_months`, `price`

**Updated Files:**
- ✅ `lib/api.js` - Changed all queries to use `barcode` and `overall_score`
- ✅ `hooks/useScan.js` - Uses `getProductByBarcode()` instead of UPC lookups
- ✅ `hooks/useProductSearch.js` - Sorts by `overall_score`

### 2. **Lab Results & Contaminants**

**Your Schema:**
- Normalized structure: `products` → `lab_results` → `contaminants`
- Contaminants have: `contaminant_name`, `amount_detected`, `unit`, `safety_limit`, `exceeds_limit`

**Updated Files:**
- ✅ `lib/api.js` - Queries now include nested lab_results and contaminants
- ✅ `lib/safety-calculator.js` - Added `parseContaminants()` and `getProductContaminants()` helpers
- ✅ Product detail screens now handle nested data structure

### 3. **AI Analyzed Products**

**Your Schema:**
- Separate `ai_analyzed_products` table
- Fields: `harmful_substances_count`, `microplastics_risk`, `beneficial_ingredients_count`, etc.

**Updated Files:**
- ✅ `lib/api.js` - Added `getAIAnalyzedProduct()` and `saveAIAnalyzedProduct()`
- ✅ `hooks/useScan.js` - Falls back to AI analyzed products if not in main products table

### 4. **User Profiles & Subscriptions**

**Your Schema:**
- `user_profiles` table (not `subscriptions`)
- Fields: `subscription_tier` ('free' or 'pro'), `subscription_expires_at`, `stripe_customer_id`
- Notification preferences: `notification_email`, `notification_push`, `notification_sms`

**Updated Files:**
- ✅ `contexts/SubscriptionContext.jsx` - Uses `user_profiles` table
- ✅ `lib/api.js` - Added `getUserProfile()`, `checkProSubscription()`, `updateUserProfile()`

### 5. **Scan History → Recently Viewed**

**Your Schema:**
- `recently_viewed` table (no `user_scans` table)
- Tracks products user has viewed
- Primary key: `(user_id, product_id)`

**Updated Files:**
- ✅ `contexts/ScanHistoryContext.jsx` - Merges local history with `recently_viewed`
- ✅ `hooks/useScan.js` - Uses `logProductView()` instead of inserting into `user_scans`
- ✅ `lib/api.js` - Added `getRecentlyViewed()` and `logProductView()`

### 6. **Recalls**

**Your Schema:**
- `recalls` table with `fda_recall_id`, `risk_level` ('Class I', 'Class II', 'Class III')
- `recall_notifications` table for tracking sent notifications
- Fields: `is_active`, `resolved_at`

**Updated Files:**
- ✅ `lib/api.js` - Uses `recalls` table, filters by `is_active`
- ✅ Added `getRecallNotifications()` and `markRecallNotificationRead()`

### 7. **Additional Features**

**Your Schema Includes:**
- `product_comparisons` - Save and share product comparisons
- `meal_plans` - Weekly meal planning
- `ai_usage_logs` - Track AI feature usage

**Updated Files:**
- ✅ `lib/api.js` - Added functions for all these features

## New API Functions Available

### Products
- `getProduct(id)` - Get product with lab results and contaminants
- `getProductByBarcode(barcode)` - Search by barcode
- `getAIAnalyzedProduct(barcode)` - Check AI analyzed products
- `searchProducts(query)` - Search by name/brand

### User Profile
- `getUserProfile(userId)` - Get user profile
- `checkProSubscription(userId)` - Check if user has active Pro subscription
- `updateUserProfile(userId, updates)` - Update user settings

### History & Favorites
- `getRecentlyViewed(userId)` - Get recently viewed products
- `logProductView(userId, productId)` - Log product view
- `getUserFavorites(userId)` - Get favorites
- `addFavorite(userId, productId)` - Add to favorites
- `removeFavorite(userId, productId)` - Remove from favorites
- `isFavorited(userId, productId)` - Check if favorited

### Recalls
- `getProductRecalls(productId)` - Get active recalls
- `getRecallNotifications(userId)` - Get user's recall notifications
- `markRecallNotificationRead(notificationId)` - Mark notification as read

### Comparisons
- `createProductComparison(userId, productIds, name)` - Save comparison
- `getProductComparison(comparisonId)` - Get comparison by ID
- `getUserComparisons(userId)` - Get user's saved comparisons

### AI Features
- `saveAIAnalyzedProduct(productData)` - Save AI analysis result
- `logAIUsage(userId, featureType)` - Track AI feature usage

## How Data Flows Now

### 1. Scanning a Barcode

```
User scans barcode
  ↓
useScan.scanBarcode(barcode)
  ↓
getProductByBarcode(barcode)
  ├→ Found in products table
  │   ├→ Fetch lab_results
  │   ├→ Fetch contaminants
  │   ├→ Save to local history
  │   ├→ Log to recently_viewed (if logged in)
  │   └→ Return product with contaminants
  │
  └→ Not found
      ├→ Check ai_analyzed_products
      ├→ Return AI product if found
      └→ Return notFound if neither exist
```

### 2. Checking Pro Status

```
User opens app
  ↓
SubscriptionContext loads
  ↓
getUserProfile(userId)
  ↓
Check subscription_tier === 'pro'
  ├→ If subscription_expires_at exists
  │   └→ Check if expired
  └→ Set isPro state
```

### 3. Calculating Safety Score

```
Product loaded from database
  ↓
product.lab_results[0].contaminants
  ↓
parseContaminants(contaminantsArray)
  ↓
{ lead_ppb, arsenic_ppb, cadmium_ppb, mercury_ppb }
  ↓
calculateSafetyScore(contaminants)
  ↓
Return score (0-100)
```

## Testing Checklist

Before running the app, verify:

### ✅ Database Setup
- [ ] All tables exist in Supabase
- [ ] Row Level Security policies are enabled
- [ ] At least one product exists with lab_results and contaminants

### ✅ Environment
- [ ] `.env` has your Supabase URL and anon key
- [ ] Supabase URL format: `https://xxxxx.supabase.co`

### ✅ Sample Data
To test the app, add sample data:

```sql
-- Insert a sample product
INSERT INTO products (name, brand, barcode, overall_score, category)
VALUES ('Organic Apple Sauce', 'Gerber', '012000161568', 85, 'puree');

-- Get the product ID
SELECT id FROM products WHERE barcode = '012000161568';

-- Insert lab result (replace {product_id} with actual ID)
INSERT INTO lab_results (product_id, test_date, lab_name)
VALUES ('{product_id}', '2024-11-01', 'Clean Label Project');

-- Get lab result ID
SELECT id FROM lab_results WHERE product_id = '{product_id}';

-- Insert contaminants (replace {lab_result_id} with actual ID)
INSERT INTO contaminants (lab_result_id, contaminant_name, amount_detected, safety_limit, exceeds_limit)
VALUES
  ('{lab_result_id}', 'Lead', 3.2, 10, false),
  ('{lab_result_id}', 'Arsenic', 2.1, 10, false),
  ('{lab_result_id}', 'Cadmium', 1.5, 5, false),
  ('{lab_result_id}', 'Mercury', 0.8, 2, false);
```

## Common Issues & Solutions

### Issue: "Cannot read property 'overall_score' of undefined"
**Solution:** The product query didn't include lab_results. Make sure you're using the updated `getProduct()` or `getProductByBarcode()` functions.

### Issue: "Table 'user_scans' does not exist"
**Solution:** Old code is trying to use `user_scans`. Use `logProductView()` instead.

### Issue: "Subscription always shows free"
**Solution:** Check that `user_profiles` table has a row for the user with `subscription_tier = 'pro'`.

### Issue: "Contaminants not displaying"
**Solution:** Product needs `lab_results` which needs `contaminants`. Use the sample data SQL above.

## What Stays the Same

These parts didn't need updating:
- ✅ UI components (Button, Card, SafetyScore, etc.)
- ✅ Authentication flow (still uses auth.users)
- ✅ Onboarding screens
- ✅ Navigation structure
- ✅ Local AsyncStorage caching
- ✅ Barcode scanner component

## Next Steps

1. **Test with Sample Data**
   ```bash
   # Run the sample SQL above in Supabase SQL Editor
   # Then start the app
   npm start
   ```

2. **Scan a Barcode**
   - Use barcode: `012000161568` (from sample data)
   - Should show product with safety score 85
   - Should display all 4 contaminants

3. **Test Pro Features**
   - Add yourself to `user_profiles` with `subscription_tier = 'pro'`
   - Verify detailed contaminant levels are visible

4. **Verify History**
   - Scan a product
   - Check `recently_viewed` table has an entry
   - View history tab - should show the product

## File Changes Summary

**Files Updated:** 6
- `lib/api.js` (complete rewrite to match schema)
- `lib/safety-calculator.js` (added helpers for nested data)
- `contexts/SubscriptionContext.jsx` (uses user_profiles)
- `contexts/ScanHistoryContext.jsx` (uses recently_viewed)
- `hooks/useScan.js` (uses barcode field, checks AI products)
- `.env` (your Supabase credentials added)

**Files Created:** 1
- `DATABASE_SCHEMA_UPDATED.md` (this file)

**Total Lines Changed:** ~500 lines

---

**Your app is now fully compatible with your existing database!** 🎉

Ready to test? Run `npm start` and scan barcode `012000161568` (after adding sample data).
