# Testing Browser Tool with Wikipedia - Correct Approach

## Important: Use browsertest, not webfetch

The **browsertest tool** is for browser automation (clicking, typing, interacting).  
The **webfetch tool** is just for fetching HTML content.

To properly test the browsertest tool, you need to use it for interactive browser actions.

## Correct Test Command

Use this command to test the browsertest tool with Wikipedia:

```
"Use the browsertest tool to search Wikipedia: Navigate to https://www.wikipedia.org, 
click on the search input box (selector: #searchInput), type 'Artificial Intelligence', 
click the search button or press Enter, wait for the article page to load (wait for selector: #firstHeading), 
take a screenshot, and extract the main heading (selector: #firstHeading)."
```

## What This Tests

This will test:
- ✅ Browser navigation
- ✅ Element clicking
- ✅ Text input
- ✅ Form submission
- ✅ Waiting for dynamic content
- ✅ Screenshot capture
- ✅ Content extraction

## Alternative: Simpler Direct Navigation

If you want a simpler test that still exercises the tool:

```
"Use the browsertest tool: Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence, 
take a screenshot, and extract the main heading using selector #firstHeading."
```

This tests:
- ✅ Navigation
- ✅ Screenshot
- ✅ Content extraction

## Full Interactive Test

For a complete test of all features:

```
"Test the browsertest tool with Wikipedia:
1. Navigate to https://www.wikipedia.org
2. Take an initial screenshot
3. Click the search input (#searchInput)
4. Type 'Machine Learning' in the search box
5. Submit the search (click button or press Enter)
6. Wait for the article page to load (wait for #firstHeading, timeout 10 seconds)
7. Take a final screenshot
8. Extract the article title (#firstHeading)
9. Extract the first paragraph (p:first-of-type)"
```

## Expected Tool Call Structure

The agent will generate something like this:

```json
{
  "url": "https://www.wikipedia.org",
  "headless": true,
  "actions": [
    {
      "type": "screenshot"
    },
    {
      "type": "click",
      "selector": "#searchInput"
    },
    {
      "type": "type",
      "selector": "#searchInput",
      "text": "Artificial Intelligence"
    },
    {
      "type": "click",
      "selector": "button[type='submit']"
    },
    {
      "type": "wait",
      "selector": "#firstHeading",
      "timeout": 10000
    },
    {
      "type": "screenshot"
    },
    {
      "type": "extract",
      "selector": "#firstHeading"
    }
  ]
}
```

## Why browsertest vs webfetch?

| Feature | browsertest | webfetch |
|---------|-------------|----------|
| Browser automation | ✅ Yes | ❌ No |
| Clicking elements | ✅ Yes | ❌ No |
| Typing in forms | ✅ Yes | ❌ No |
| Screenshots | ✅ Yes | ❌ No |
| JavaScript execution | ✅ Yes | ❌ No |
| Fetch HTML content | ✅ Yes | ✅ Yes |
| Interactive testing | ✅ Yes | ❌ No |

## Quick Test Commands

**Test 1: Simple Navigation + Screenshot**
```
"Use browsertest to navigate to https://en.wikipedia.org/wiki/Python_(programming_language), 
take a screenshot, and extract the h1 heading."
```

**Test 2: Search Flow**
```
"Use browsertest: Go to Wikipedia, search for 'JavaScript', wait for results, 
take screenshot, extract title."
```

**Test 3: Multiple Actions**
```
"Test browsertest tool: Navigate to Wikipedia homepage, take screenshot, 
search for 'TypeScript', wait for article, take another screenshot, extract heading."
```

## Verification

After running, you should see:
- ✅ Screenshots attached to the response
- ✅ Summary of actions performed
- ✅ Extracted content
- ✅ Final URL
- ✅ Page title

This confirms the browsertest tool is working correctly!

