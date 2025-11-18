# Browser Test Tool

The Browser Test Tool is an AI-driven browser automation tool that allows agents to test web pages, verify UI elements, and automate browser workflows using natural language instructions.

## Installation

### Step 1: Install Dependencies

Navigate to the opencode package directory and install Puppeteer:

```bash
cd packages/opencode
bun install
```

This will install the `puppeteer` package (version 23.11.1) that was added to `package.json`.

### Step 2: Install Chrome Browser

Puppeteer requires Chrome/Chromium browser to be installed separately:

```bash
# From packages/opencode directory
npx puppeteer browsers install chrome

# Or using bun
bunx puppeteer browsers install chrome
```

This downloads Chrome to your cache directory:
- Linux/Mac: `~/.cache/puppeteer`
- Windows: `C:\Users\<username>\.cache\puppeteer`

**Note**: This is a one-time setup. Chrome will be cached and reused for future runs.

### Step 3: Verify Installation

The tool is automatically registered in the tool registry. You can verify it's available by checking the tool list in your opencode session.

## Features

The Browser Test Tool supports the following actions:

- **Navigate**: Go to URLs
- **Click**: Click on elements using CSS selectors
- **Type**: Type text into input fields
- **Wait**: Wait for selectors, text, or timeouts
- **Screenshot**: Take full-page screenshots
- **Extract**: Extract text or HTML from elements
- **Evaluate**: Run custom JavaScript in the browser context
- **Scroll**: Scroll to elements or to the bottom of the page

## Usage

### Basic Example

```typescript
// The agent can use the tool like this:
{
  "url": "https://example.com",
  "actions": [
    {
      "type": "screenshot"
    },
    {
      "type": "extract",
      "selector": "h1"
    }
  ]
}
```

### Natural Language Usage

You can instruct the agent using natural language:

```
"Test the login page at https://example.com/login. Take a screenshot, 
fill in the username field with 'test@example.com', and click the submit button."
```

The agent will automatically convert this into the appropriate tool call with actions.

## Configuration

### Permissions

You can configure permissions for the browser test tool in your `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "browsertest": "ask"
  }
}
```

Options:
- `"allow"` - Allow all browser tests without approval (default)
- `"ask"` - Prompt for approval before running browser tests
- `"deny"` - Disable the browser test tool

### Per-Agent Configuration

You can also configure permissions per agent:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "agent": {
    "testing": {
      "permission": {
        "browsertest": "allow"
      }
    }
  }
}
```

## Tool Parameters

### Required Parameters

- **`url`** (string): The URL to navigate to and test. Must start with `http://` or `https://`

- **`actions`** (array): Array of actions to perform in sequence. Each action has:
  - **`type`** (enum): One of: `click`, `type`, `wait`, `screenshot`, `extract`, `evaluate`, `navigate`, `scroll`
  - **`selector`** (string, optional): CSS selector for the element to interact with
  - **`text`** (string, optional): Text to type or content to wait for
  - **`code`** (string, optional): JavaScript code to evaluate in the browser context
  - **`timeout`** (number, optional): Timeout for this specific action in milliseconds

### Optional Parameters

- **`headless`** (boolean, optional): Run browser in headless mode. Default: `true`
- **`viewport`** (object, optional): Viewport dimensions
  - **`width`** (number, optional): Viewport width in pixels. Default: `1280`
  - **`height`** (number, optional): Viewport height in pixels. Default: `720`
- **`timeout`** (number, optional): Overall timeout in milliseconds (max 300000 = 5 minutes). Default: `30000` (30 seconds)

## Action Types

### Click

Click on an element using a CSS selector.

```json
{
  "type": "click",
  "selector": "#submit-button"
}
```

### Type

Type text into an input field.

```json
{
  "type": "type",
  "selector": "#username",
  "text": "test@example.com"
}
```

### Wait

Wait for a selector, text, or timeout.

```json
// Wait for selector
{
  "type": "wait",
  "selector": ".loading-spinner"
}

// Wait for text
{
  "type": "wait",
  "text": "Welcome"
}

// Wait for timeout
{
  "type": "wait",
  "timeout": 2000
}
```

### Screenshot

Take a full-page screenshot. Screenshots are automatically attached to the response.

```json
{
  "type": "screenshot"
}
```

### Extract

Extract text or HTML content from an element.

```json
{
  "type": "extract",
  "selector": ".product-title"
}
```

### Evaluate

Run custom JavaScript code in the browser context.

```json
{
  "type": "evaluate",
  "code": "document.querySelector('h1').textContent"
}
```

### Navigate

Navigate to a different URL.

```json
{
  "type": "navigate",
  "text": "https://example.com/about"
}
```

### Scroll

Scroll to an element or to the bottom of the page.

```json
// Scroll to element
{
  "type": "scroll",
  "selector": "#footer"
}

// Scroll to bottom
{
  "type": "scroll"
}
```

## Complete Examples

### Example 1: Login Flow Test

```json
{
  "url": "https://example.com/login",
  "headless": true,
  "actions": [
    {
      "type": "screenshot"
    },
    {
      "type": "type",
      "selector": "#username",
      "text": "test@example.com"
    },
    {
      "type": "type",
      "selector": "#password",
      "text": "password123"
    },
    {
      "type": "click",
      "selector": "#login-button"
    },
    {
      "type": "wait",
      "text": "Welcome"
    },
    {
      "type": "screenshot"
    }
  ]
}
```

### Example 2: Content Extraction

```json
{
  "url": "https://example.com/products",
  "actions": [
    {
      "type": "extract",
      "selector": ".product-list"
    },
    {
      "type": "evaluate",
      "code": "Array.from(document.querySelectorAll('.product')).map(p => p.textContent)"
    }
  ]
}
```

### Example 3: Form Submission Test

```json
{
  "url": "https://example.com/contact",
  "viewport": {
    "width": 1920,
    "height": 1080
  },
  "actions": [
    {
      "type": "type",
      "selector": "#name",
      "text": "John Doe"
    },
    {
      "type": "type",
      "selector": "#email",
      "text": "john@example.com"
    },
    {
      "type": "type",
      "selector": "#message",
      "text": "This is a test message"
    },
    {
      "type": "screenshot"
    },
    {
      "type": "click",
      "selector": "#submit"
    },
    {
      "type": "wait",
      "selector": ".success-message",
      "timeout": 5000
    },
    {
      "type": "screenshot"
    }
  ]
}
```

## Response Format

The tool returns:

- **`title`**: A descriptive title for the test
- **`output`**: A summary of all actions performed
- **`metadata`**: Additional information including:
  - `url`: The initial URL
  - `finalUrl`: The final URL after all actions
  - `title`: The page title
  - `actionsCount`: Number of actions performed
  - `screenshotsCount`: Number of screenshots taken
- **`attachments`**: Array of screenshot files (if any screenshots were taken)

## Error Handling

The tool handles errors gracefully:

- If an action fails, it logs the error and continues with the next action
- If Puppeteer is not installed, it throws a clear error message
- Invalid URLs are validated before navigation
- Timeouts are configurable per action or globally

## Best Practices

1. **Use specific selectors**: Prefer IDs or data attributes over class names for more reliable element selection
2. **Add wait actions**: Use wait actions before interacting with dynamic content
3. **Take screenshots**: Capture screenshots at key points to verify UI state
4. **Set appropriate timeouts**: Adjust timeouts based on expected page load times
5. **Test in headless mode first**: Use headless mode for faster execution, then switch to visible mode for debugging

## Troubleshooting

### Puppeteer Not Found

If you see an error about Puppeteer not being installed:

```bash
cd packages/opencode
bun install
```

### Chrome Browser Not Found

If you see an error "Could not find Chrome":

```bash
# Install Chrome for Puppeteer
npx puppeteer browsers install chrome

# Or using bun
bunx puppeteer browsers install chrome
```

This downloads Chrome to your cache directory. The download is typically 100-200MB and only needs to be done once.

### Browser Launch Fails

On some systems, you may need additional dependencies. The tool includes `--no-sandbox` and `--disable-setuid-sandbox` flags to help with compatibility.

### Timeout Issues

If actions are timing out:

1. Increase the global timeout parameter
2. Add specific timeouts to individual actions
3. Add wait actions before interacting with elements

### Screenshots Not Appearing

Screenshots are automatically attached to the response. Make sure:
- The screenshot action is included in your actions array
- The tool execution completed successfully
- Your client supports file attachments

## Integration with Agents

The tool is automatically available to all agents. You can configure which agents can use it:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "agent": {
    "qa": {
      "tools": {
        "browsertest": true
      }
    },
    "developer": {
      "tools": {
        "browsertest": false
      }
    }
  }
}
```

## Security Considerations

- The tool runs in a sandboxed browser environment
- Screenshots may contain sensitive information - be careful when sharing results
- JavaScript evaluation runs in the browser context - only use trusted code
- Network requests are made from the machine running opencode - ensure proper network security

## Limitations

- Maximum timeout is 5 minutes (300000ms)
- Screenshots are full-page only
- Browser runs in a single instance (no parallel testing)
- No built-in test assertions (use evaluate action for custom checks)

## Future Enhancements

Potential improvements:
- Support for multiple browser instances
- Built-in assertion helpers
- Test result comparison
- Video recording of test sessions
- Integration with test frameworks

