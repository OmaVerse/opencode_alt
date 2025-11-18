# Browser Test Tool - Avoiding Screenshot Errors

## The Problem

When using the `screenshot` action, the tool creates file attachments with data URLs. These attachments are then sent to the AI model, which tries to download them, causing errors:

```
AI_DownloadError: Failed to download data:image/png;base64,...
```

## The Solution: Use Extract Instead of Screenshots

**Don't use screenshots when the model needs to process results.** Use the `extract` action instead to get text content.

## Recommended Approach

### ❌ Avoid This (Causes Errors)

```
"Navigate to Wikipedia AI page, take a screenshot, extract paragraph, then search for Machine Learning"
```

The screenshot creates an attachment that the model tries to download.

### ✅ Use This Instead

```
"Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence, 
extract the first paragraph (selector: .mw-parser-output > p:first-of-type), 
then navigate to https://www.wikipedia.org, 
click the search box (#searchInput), 
type 'Machine learning', 
click search button, 
wait for results (#firstHeading), 
extract the article title (#firstHeading)"
```

This approach:
- ✅ Uses `extract` to get text content (no attachments)
- ✅ Model can process the extracted text
- ✅ No download errors
- ✅ More efficient

## Action Comparison

| Action | Use For | Model Can Process? | Creates Attachment? |
|--------|---------|-------------------|---------------------|
| `screenshot` | Visual verification only | ❌ No | ✅ Yes (causes errors) |
| `extract` | Getting text content | ✅ Yes | ❌ No |

## When to Use Screenshots

Only use screenshots when:
- You want visual verification in the UI
- The model doesn't need to continue processing
- It's the final action in your test

## Example: Proper Usage

### Good: Extract Text

```json
{
  "url": "https://en.wikipedia.org/wiki/Artificial_intelligence",
  "actions": [
    {
      "type": "extract",
      "selector": ".mw-parser-output > p:first-of-type"
    },
    {
      "type": "navigate",
      "text": "https://www.wikipedia.org"
    },
    {
      "type": "click",
      "selector": "#searchInput"
    },
    {
      "type": "type",
      "selector": "#searchInput",
      "text": "Machine learning"
    },
    {
      "type": "click",
      "selector": "button[type='submit']"
    },
    {
      "type": "wait",
      "selector": "#firstHeading"
    },
    {
      "type": "extract",
      "selector": "#firstHeading"
    }
  ]
}
```

### Bad: Using Screenshots

```json
{
  "url": "https://en.wikipedia.org/wiki/Artificial_intelligence",
  "actions": [
    {
      "type": "screenshot"  // ❌ Creates attachment that causes error
    },
    {
      "type": "extract",
      "selector": "p:first-of-type"
    }
  ]
}
```

## Quick Reference

**To get content for the model:**
- Use `extract` action with a CSS selector
- Extract text, headings, paragraphs, etc.
- Model receives clean text content

**To verify visually:**
- Use `screenshot` only as final action
- Or use `screenshot` when model doesn't need to continue
- Screenshots are for UI viewing, not model processing

## Updated Tool Description

The tool description has been updated to strongly discourage screenshots when the model needs to process results. Always prefer `extract` for getting content.

## Summary

- ❌ **Don't**: Use screenshots when model needs to process results
- ✅ **Do**: Use extract to get text content
- ✅ **Do**: Use screenshots only for final visual verification
- ✅ **Do**: Extract text, headings, paragraphs for model to use

This prevents the download error and makes the tool more efficient!

