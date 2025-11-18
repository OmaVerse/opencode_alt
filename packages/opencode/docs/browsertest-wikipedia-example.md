# Testing Browser Tool with Wikipedia Search

This guide shows you how to test the browser test tool by searching on Wikipedia.

## Quick Test

Simply ask your agent:

```
"Search for 'Artificial Intelligence' on Wikipedia at https://www.wikipedia.org. 
Take a screenshot and extract the search results or main heading."
```

## Step-by-Step Example

### Example 1: Simple Wikipedia Search

**Natural Language Command:**
```
"Go to https://www.wikipedia.org, search for 'Machine Learning', 
wait for results, take a screenshot, and extract the first result title."
```

**What the agent will do:**
1. Navigate to Wikipedia
2. Find the search box
3. Type "Machine Learning"
4. Submit the search
5. Wait for results
6. Take a screenshot
7. Extract the first result

### Example 2: Direct Article Access

**Natural Language Command:**
```
"Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence, 
take a screenshot, and extract the main heading (h1)."
```

This goes directly to an article page.

### Example 3: Full Search Flow

**Natural Language Command:**
```
"Test Wikipedia search: Go to https://www.wikipedia.org, 
click the search box, type 'Python programming', submit the search, 
wait for results, take a screenshot, and extract the page title."
```

## Manual Tool Call Structure

If you want to understand the exact structure, here's what the tool call looks like:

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
      "selector": "#search-form button[type='submit']"
    },
    {
      "type": "wait",
      "selector": "#firstHeading",
      "timeout": 5000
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

## Ready-to-Use Examples

### Test 1: Search and Extract Title

```
"Search Wikipedia for 'Quantum Computing'. Take a screenshot and show me the article title."
```

### Test 2: Navigate and Verify Content

```
"Go to https://en.wikipedia.org/wiki/JavaScript, take a screenshot, 
and extract the first paragraph of the article."
```

### Test 3: Test Search Functionality

```
"Test Wikipedia search: Navigate to https://www.wikipedia.org, 
search for 'TypeScript', wait for the article page to load, 
take a screenshot, and extract the main heading."
```

## Complete Example with All Steps

Here's a comprehensive test that exercises multiple features:

**Command:**
```
"Perform a complete Wikipedia test: 
1. Navigate to https://www.wikipedia.org
2. Take an initial screenshot
3. Click on the search input box
4. Type 'OpenAI' in the search box
5. Click the search button
6. Wait for the article page to load (wait for h1 with id 'firstHeading')
7. Take a final screenshot
8. Extract the article title (h1#firstHeading)
9. Extract the first paragraph (p:first-of-type)"
```

## Expected Results

After running the test, you should see:

1. **Screenshots**: Two screenshots attached to the response
   - Initial Wikipedia homepage
   - Final article page

2. **Output**: Summary of actions performed
   ```
   Navigated to https://www.wikipedia.org
   Screenshot saved: screenshot-1234567890.png
   Clicked element: #searchInput
   Typed "OpenAI" into #searchInput
   Clicked element: #search-form button[type='submit']
   Waited for selector: #firstHeading
   Screenshot saved: screenshot-1234567891.png
   Extracted from #firstHeading: OpenAI
   Extracted from p:first-of-type: [First paragraph text...]
   
   Final URL: https://en.wikipedia.org/wiki/OpenAI
   Page title: OpenAI - Wikipedia
   ```

3. **Metadata**: Information about the test run

## Troubleshooting

### If search doesn't work

Wikipedia's HTML structure may vary. Try these alternatives:

**Alternative Selector:**
```
"Search Wikipedia for 'Python'. Use the search box with id 'searchInput' 
or class 'vector-search-box-input', submit with Enter key or search button."
```

**Using Evaluate Action:**
```
"Navigate to https://www.wikipedia.org, use JavaScript to find and 
fill the search box with 'Python', submit the form, wait for results, 
and take a screenshot."
```

### If elements aren't found

Add wait actions before interactions:

```
"Go to Wikipedia, wait 2 seconds for page to load, then search for 'AI'."
```

## Advanced: Testing Multiple Searches

```
"Test Wikipedia search functionality:
1. Navigate to https://www.wikipedia.org
2. Search for 'JavaScript'
3. Take screenshot
4. Extract article title
5. Navigate back to homepage
6. Search for 'TypeScript'
7. Take screenshot
8. Extract article title
9. Compare both results"
```

## Tips for Wikipedia Testing

1. **Use specific selectors**: Wikipedia uses `#searchInput` for the search box
2. **Wait for navigation**: After search, wait for `#firstHeading` to appear
3. **Handle language variants**: Use `en.wikipedia.org` for English
4. **Test different pages**: Try various topics to test robustness
5. **Check mobile vs desktop**: Wikipedia has responsive design

## Quick Test Commands

Copy and paste these into your opencode session:

```
"Search Wikipedia for 'Python programming language' and show me the article title"
```

```
"Go to https://en.wikipedia.org/wiki/Web_browser, take a screenshot, 
and extract the main heading"
```

```
"Test Wikipedia: Search for 'Machine Learning', wait for results, 
take a screenshot, and extract the first paragraph"
```

## What to Look For

When testing, verify:

✅ Screenshots are captured correctly  
✅ Search input is found and filled  
✅ Search is submitted successfully  
✅ Page navigation works  
✅ Content extraction works  
✅ Error handling (if element not found)  
✅ Timeouts are appropriate  

## Next Steps

After testing Wikipedia, try:

1. **Other websites**: Test with different sites
2. **Form submissions**: Test login forms, contact forms
3. **Dynamic content**: Test sites with JavaScript-heavy content
4. **Error scenarios**: Test with invalid inputs
5. **Performance**: Test with slow-loading pages

Happy testing! 🚀

