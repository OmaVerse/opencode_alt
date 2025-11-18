# Browser Test Tool - Chrome Installation Fix

## Issue

When using the browsertest tool, you may encounter this error:

```
Could not find Chrome (ver. 131.0.6778.204). This can occur if either
1. you did not perform an installation before running the script (e.g. `npx puppeteer browsers install chrome`) or
2. your cache path is incorrectly configured
```

## Solution

Puppeteer requires Chrome/Chromium browser to be installed separately. Follow these steps:

### Step 1: Navigate to opencode package

```bash
cd packages/opencode
```

### Step 2: Install Chrome for Puppeteer

```bash
# Using npm/npx
npx puppeteer browsers install chrome

# Or using bun
bunx puppeteer browsers install chrome
```

This will:
- Download Chrome browser (~100-200MB)
- Install it to your cache directory:
  - **Linux/Mac**: `~/.cache/puppeteer`
  - **Windows**: `C:\Users\<username>\.cache\puppeteer`

### Step 3: Verify Installation

After installation, try using the browsertest tool again:

```
"Test https://www.google.com and take a screenshot"
```

## What Was Fixed

1. ✅ **Improved error handling** - The tool now catches Chrome installation errors and provides clear instructions
2. ✅ **Updated documentation** - All docs now include the Chrome installation step
3. ✅ **Better error messages** - More helpful error messages that guide you to the solution

## Updated Files

- `src/tool/browsertest.ts` - Improved error handling for Chrome installation
- `docs/BROWSERTEST-SETUP.md` - Added Chrome installation step
- `docs/browsertest-quickstart.md` - Added Chrome installation step  
- `docs/browsertest-tool.md` - Added Chrome installation step and troubleshooting

## Quick Reference

**Install Chrome:**
```bash
cd packages/opencode
npx puppeteer browsers install chrome
```

**Test it works:**
```
"Navigate to https://www.google.com, take a screenshot, and extract the page title"
```

## Notes

- Chrome installation is a **one-time setup** - it will be cached and reused
- The download is typically 100-200MB
- Chrome runs in headless mode by default (no visible window)
- You can set `headless: false` in tool parameters to see the browser

## Still Having Issues?

1. **Check cache directory permissions** - Make sure you have write access to the cache directory
2. **Check network connection** - Chrome download requires internet connection
3. **Try manual installation** - You can manually download Chrome and configure Puppeteer to use it
4. **Check Puppeteer version** - Ensure you're using Puppeteer 23.11.1 or compatible version

For more details, see the full documentation:
- [Setup Guide](./BROWSERTEST-SETUP.md)
- [Quick Start](./browsertest-quickstart.md)
- [Full Documentation](./browsertest-tool.md)

