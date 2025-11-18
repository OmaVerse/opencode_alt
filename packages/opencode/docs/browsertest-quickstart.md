# Browser Test Tool - Quick Start Guide

## Step-by-Step Setup

### Step 1: Install Dependencies

```bash
# Navigate to the opencode package
cd packages/opencode

# Install Puppeteer (already added to package.json)
bun install
```

### Step 2: Install Chrome Browser

Puppeteer requires Chrome/Chromium to be installed:

```bash
# Install Chrome for Puppeteer
npx puppeteer browsers install chrome

# Or using bun
bunx puppeteer browsers install chrome
```

### Step 3: Verify Installation

The tool is automatically registered. Start your opencode session and the `browsertest` tool will be available.

### Step 4: Configure Permissions (Optional)

Edit your `opencode.json` to set permissions:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "browsertest": "allow"
  }
}
```

Options:
- `"allow"` - No approval needed (default)
- `"ask"` - Ask before each test
- `"deny"` - Disable the tool

## Quick Examples

### Example 1: Simple Page Test

**Natural Language:**
```
"Test the homepage at https://example.com. Take a screenshot and extract the main heading."
```

**Tool Call (what the agent generates):**
```json
{
  "url": "https://example.com",
  "actions": [
    { "type": "screenshot" },
    { "type": "extract", "selector": "h1" }
  ]
}
```

### Example 2: Form Submission

**Natural Language:**
```
"Test the contact form at https://example.com/contact. Fill in name 'John Doe', email 'john@example.com', 
message 'Test message', take a screenshot, then submit the form."
```

**Tool Call:**
```json
{
  "url": "https://example.com/contact",
  "actions": [
    { "type": "type", "selector": "#name", "text": "John Doe" },
    { "type": "type", "selector": "#email", "text": "john@example.com" },
    { "type": "type", "selector": "#message", "text": "Test message" },
    { "type": "screenshot" },
    { "type": "click", "selector": "#submit" },
    { "type": "wait", "text": "Thank you" },
    { "type": "screenshot" }
  ]
}
```

### Example 3: Login Flow

**Natural Language:**
```
"Test login at https://example.com/login. Enter username 'user@test.com' and password 'pass123', 
click login, wait for dashboard, and take a screenshot."
```

**Tool Call:**
```json
{
  "url": "https://example.com/login",
  "actions": [
    { "type": "type", "selector": "#username", "text": "user@test.com" },
    { "type": "type", "selector": "#password", "text": "pass123" },
    { "type": "click", "selector": "#login-button" },
    { "type": "wait", "selector": ".dashboard", "timeout": 5000 },
    { "type": "screenshot" }
  ]
}
```

## Common Use Cases

### 1. Visual Regression Testing
```
"Take a screenshot of https://example.com and compare it with the previous version"
```

### 2. Content Verification
```
"Check if the text 'Welcome' appears on https://example.com"
```

### 3. Link Testing
```
"Click on the 'About' link on https://example.com and verify the page loads"
```

### 4. Form Validation
```
"Test the registration form at https://example.com/register with invalid data and check error messages"
```

### 5. Responsive Testing
```
"Test https://example.com with viewport 375x667 (mobile size) and take a screenshot"
```

## Action Reference

| Action | Required Fields | Example |
|--------|----------------|---------|
| `click` | `selector` | `{ "type": "click", "selector": "#button" }` |
| `type` | `selector`, `text` | `{ "type": "type", "selector": "#input", "text": "Hello" }` |
| `wait` | `selector` OR `text` OR `timeout` | `{ "type": "wait", "selector": ".loading" }` |
| `screenshot` | (none) | `{ "type": "screenshot" }` |
| `extract` | `selector` | `{ "type": "extract", "selector": ".content" }` |
| `evaluate` | `code` | `{ "type": "evaluate", "code": "document.title" }` |
| `navigate` | `text` (URL) | `{ "type": "navigate", "text": "https://example.com" }` |
| `scroll` | (optional `selector`) | `{ "type": "scroll", "selector": "#footer" }` |

## Tips

1. **Use IDs when possible**: `#my-button` is more reliable than `.button`
2. **Add waits before interactions**: Dynamic content needs time to load
3. **Take screenshots at key points**: Helps verify UI state
4. **Set timeouts appropriately**: Default is 30 seconds, increase for slow pages
5. **Test in headless mode first**: Faster execution, switch to visible for debugging

## Troubleshooting

**Problem**: "Puppeteer is not installed"
**Solution**: Run `bun install` in `packages/opencode`

**Problem**: "Could not find Chrome"
**Solution**: Run `npx puppeteer browsers install chrome` to download Chrome browser

**Problem**: Actions timing out
**Solution**: Increase timeout: `{ "timeout": 60000 }` (60 seconds)

**Problem**: Element not found
**Solution**: Add a wait action first: `{ "type": "wait", "selector": "#element" }`

**Problem**: Screenshots not showing
**Solution**: Check that screenshot action is included and tool completed successfully

## Next Steps

- See [browsertest-tool.md](./browsertest-tool.md) for complete documentation
- Experiment with different action combinations
- Configure permissions for your workflow
- Integrate into your testing pipeline

