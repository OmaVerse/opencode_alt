# Browser Test Tool - Setup Steps

## ✅ Step 1: Install Dependencies

```bash
cd packages/opencode
bun install
```

This installs Puppeteer (version 23.11.1) which is required for browser automation.

## ✅ Step 2: Install Chrome Browser

Puppeteer requires Chrome/Chromium to be installed separately:

```bash
# From the packages/opencode directory
npx puppeteer browsers install chrome
```

Or using bun:

```bash
bunx puppeteer browsers install chrome
```

This downloads Chrome to `~/.cache/puppeteer` (or `C:\Users\<username>\.cache\puppeteer` on Windows).

## ✅ Step 3: Tool is Ready

The tool is already registered in the system. No additional configuration needed to start using it.

## ✅ Step 4: Configure Permissions (Optional)

Edit `opencode.json` in your project root:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "browsertest": "allow"
  }
}
```

## ✅ Step 5: Start Using

Simply ask your agent to test a website:

```
"Test https://example.com and take a screenshot"
```

The agent will automatically use the browsertest tool.

## 📚 Documentation

- **Quick Start**: [browsertest-quickstart.md](./browsertest-quickstart.md)
- **Full Documentation**: [browsertest-tool.md](./browsertest-tool.md)

## 🎯 Quick Test

Try this command in your opencode session:

```
"Navigate to https://example.com, take a screenshot, and extract the main heading text"
```

## 🔧 Troubleshooting

**Issue**: "Puppeteer is not installed"
- **Fix**: Run `bun install` in `packages/opencode`

**Issue**: "Could not find Chrome"
- **Fix**: Run `npx puppeteer browsers install chrome` or `bunx puppeteer browsers install chrome`
- This downloads Chrome to your cache directory (~/.cache/puppeteer on Linux/Mac, C:\Users\<username>\.cache\puppeteer on Windows)

**Issue**: Tool not available
- **Fix**: Restart your opencode session after installation

**Issue**: Permission denied
- **Fix**: Check `opencode.json` permissions setting

## 📝 What Was Added

1. ✅ Tool implementation: `src/tool/browsertest.ts`
2. ✅ Tool description: `src/tool/browsertest.txt`
3. ✅ Tool registration: `src/tool/registry.ts`
4. ✅ Permission support: `src/config/config.ts`, `src/agent/agent.ts`
5. ✅ Dependency: `package.json` (puppeteer)

Everything is ready to use! 🚀

