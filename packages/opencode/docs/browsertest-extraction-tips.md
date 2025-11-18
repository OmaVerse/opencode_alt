# Browser Test Tool - Extraction Tips

## Common Issue: Empty Extraction Results

If `extract` actions return empty strings, try these solutions:

## Solution 1: Wait Before Extracting

Dynamic content needs time to load. Always wait before extracting:

```json
{
  "type": "wait",
  "selector": ".mw-parser-output",
  "timeout": 3000
},
{
  "type": "extract",
  "selector": ".mw-parser-output > p:first-of-type"
}
```

## Solution 2: Use More Specific Selectors

Wikipedia uses specific class structures. Try these selectors:

### For First Paragraph on Wikipedia

**Option 1: Direct paragraph**
```css
.mw-parser-output > p:first-of-type
```

**Option 2: Skip infobox**
```css
.mw-parser-output > p:not(.mw-empty-elt):first-of-type
```

**Option 3: First non-empty paragraph**
```css
#mw-content-text .mw-parser-output > p:not(:empty):first-of-type
```

**Option 4: Using nth-child**
```css
.mw-parser-output p:nth-of-type(1)
```

**Option 5: Content area**
```css
#bodyContent .mw-parser-output > p:first-of-type
```

## Solution 3: Use Evaluate Action for Complex Extraction

If CSS selectors don't work, use JavaScript evaluation:

```json
{
  "type": "evaluate",
  "code": "document.querySelector('.mw-parser-output > p:first-of-type')?.textContent?.trim() || document.querySelector('#mw-content-text p')?.textContent?.trim() || 'Not found'"
}
```

Or get multiple paragraphs:

```json
{
  "type": "evaluate",
  "code": "Array.from(document.querySelectorAll('.mw-parser-output > p')).filter(p => p.textContent.trim().length > 0).slice(0, 3).map(p => p.textContent.trim()).join('\\n\\n')"
}
```

## Solution 4: Extract HTML and Parse

Extract the HTML structure:

```json
{
  "type": "extract",
  "selector": ".mw-parser-output"
}
```

Then parse the HTML content manually.

## Complete Working Example

Here's a complete example that should work for Wikipedia:

```json
{
  "url": "https://en.wikipedia.org/wiki/Artificial_intelligence",
  "actions": [
    {
      "type": "wait",
      "selector": ".mw-parser-output",
      "timeout": 5000
    },
    {
      "type": "evaluate",
      "code": "Array.from(document.querySelectorAll('.mw-parser-output > p')).filter(p => p.textContent.trim().length > 50).slice(0, 1).map(p => p.textContent.trim())[0] || 'Paragraph not found'"
    },
    {
      "type": "navigate",
      "text": "https://www.wikipedia.org"
    },
    {
      "type": "wait",
      "selector": "#searchInput",
      "timeout": 3000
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
      "selector": "#firstHeading",
      "timeout": 10000
    },
    {
      "type": "extract",
      "selector": "#firstHeading"
    }
  ]
}
```

## Natural Language Command

Use this command:

```
"Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence, 
wait for the content to load (selector: .mw-parser-output, timeout 5 seconds), 
use JavaScript to extract the first non-empty paragraph from .mw-parser-output, 
then navigate to https://www.wikipedia.org, 
search for 'Machine learning', 
wait for the article page, 
and extract the article title"
```

## Why Extractions Fail

1. **Timing**: Content loads dynamically - always wait first
2. **Selector specificity**: Wikipedia has complex HTML - use more specific selectors
3. **Empty elements**: Some paragraphs are empty placeholders - filter them out
4. **JavaScript rendering**: Some content is rendered by JS - wait longer or use evaluate

## Best Practices

1. ✅ **Always wait before extracting** - Use wait action with selector
2. ✅ **Use evaluate for complex cases** - JavaScript can filter and process
3. ✅ **Try multiple selectors** - Have fallbacks ready
4. ✅ **Check for empty content** - Filter out empty elements
5. ✅ **Increase timeouts** - Dynamic content needs time

## Debugging Extraction

If extraction fails, try this evaluate action to see what's available:

```json
{
  "type": "evaluate",
  "code": "JSON.stringify({ paragraphs: Array.from(document.querySelectorAll('.mw-parser-output > p')).map((p, i) => ({ index: i, text: p.textContent.trim(), length: p.textContent.trim().length, hasContent: p.textContent.trim().length > 0 })), firstNonEmpty: Array.from(document.querySelectorAll('.mw-parser-output > p')).find(p => p.textContent.trim().length > 50)?.textContent.trim() })"
}
```

This will show you:
- All paragraphs and their content
- Which ones have content
- The first non-empty paragraph

## Quick Fix for Your Case

For the AI Wikipedia page, use this:

```
"Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence, 
wait 3 seconds for content to load, 
use JavaScript to get the first paragraph with substantial text from .mw-parser-output (filter out empty ones), 
then navigate to Wikipedia homepage, 
search for 'Machine learning', 
wait for article page, 
extract the heading"
```

The JavaScript approach is more reliable for Wikipedia's dynamic content!

