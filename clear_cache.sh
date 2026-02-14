#!/bin/bash
# Force clear Vite cache and restart dev server

echo "🔧 Clearing Vite cache..."
rm -rf node_modules/.vite
rm -rf dist

echo "✅ Cache cleared!"
echo ""
echo "📝 Instructions for browser:"
echo "1. Open DevTools (F12)"
echo "2. Right-click Refresh button"
echo "3. Select 'Empty Cache and Hard Reload'"
echo "4. OR use: Ctrl + Shift + Delete → Clear all browser data"
echo ""
echo "🚀 Now restart dev server with: npm run dev"
