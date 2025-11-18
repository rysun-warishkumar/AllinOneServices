# Creating App Assets

The app requires the following asset files. For now, you can use placeholder images or create your own.

## Quick Fix - Use Expo Default Assets

You can temporarily comment out the asset references in `app.json` or create simple placeholder images.

## Required Assets

1. **icon.png** (1024x1024px)
   - App icon for iOS and Android
   - Place in: `./assets/icon.png`

2. **splash.png** (1284x2778px recommended)
   - Splash screen image
   - Place in: `./assets/splash.png`

3. **adaptive-icon.png** (1024x1024px)
   - Android adaptive icon
   - Place in: `./assets/adaptive-icon.png`

4. **favicon.png** (48x48px, optional)
   - Web favicon
   - Place in: `./assets/favicon.png`

## Quick Solution

For development, you can:
1. Download placeholder images from any free icon site
2. Or use Expo's default assets by removing the asset references temporarily
3. Or create simple colored squares as placeholders

The app will work without these assets, but you'll see warnings. For production, you'll need proper assets.

