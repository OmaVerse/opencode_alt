# Browser Test Tool - Screenshot Attachment Fix

## Issue

When using the browsertest tool with screenshots, you may encounter an error:

```
AI_DownloadError: Failed to download data:image/png;base64,...
```

This happens because the AI model tries to download screenshot data URLs, which are meant to be file attachments, not downloadable URLs.

## Solution

Screenshots are now properly handled as file attachments. The tool has been updated to:

1. ✅ Clearly indicate screenshots are attachments
2. ✅ Add better messaging about screenshot availability
3. ✅ Update tool description to clarify screenshot handling

## How Screenshots Work

- Screenshots are captured and attached as **file attachments**
- They are **NOT** sent directly to the AI model for processing
- They are available in the UI for viewing
- The model should **NOT** try to download or process screenshot data URLs

## Usage

When you use the screenshot action, the tool will:

1. Capture a full-page screenshot
2. Attach it as a file attachment
3. Report: "Screenshot captured: screenshot-{timestamp}.png (available as attachment)"
4. Include a note in the output about attachments

## Example

```
"Navigate to https://example.com, take a screenshot, and extract the main heading"
```

The tool will:
- Navigate to the page
- Take a screenshot (attached as file)
- Extract the heading (text returned to model)
- The screenshot is available for viewing in the UI

## What Changed

### Before
- Screenshots were attached but model tried to download them
- Error: `AI_DownloadError: Failed to download data:image/png;base64,...`

### After
- Screenshots are clearly marked as attachments
- Better messaging about attachment availability
- Model understands screenshots are for viewing, not processing

## Best Practices

1. **Use screenshots for verification**: Screenshots help verify what the browser saw
2. **Extract text separately**: Use the `extract` action to get text content for the model
3. **Don't ask model to process screenshots**: The model should work with extracted text, not image data

## Example Workflow

```
"Test Wikipedia: 
1. Navigate to https://en.wikipedia.org/wiki/Artificial_intelligence
2. Take a screenshot (for verification)
3. Extract the main heading (for model to use)
4. Extract the first paragraph (for model to use)"
```

This way:
- Screenshot = visual verification (attachment)
- Extracted text = content for model to process

## Troubleshooting

**Issue**: Model tries to download screenshot
**Solution**: The tool now prevents this. Screenshots are attachments only.

**Issue**: Need to see what browser captured
**Solution**: Screenshots are available as file attachments in the response - check the UI.

**Issue**: Want model to analyze screenshot
**Solution**: Use `extract` action to get text content, or use image-reading capabilities if your model supports vision.

## Technical Details

Screenshots are stored as:
- Format: PNG
- Encoding: Base64 data URL
- Type: File attachment (not model input)
- Available in: UI attachments, not model context

The model receives:
- Text output with action summaries
- Extracted text content (from `extract` actions)
- Metadata about the test run

The model does NOT receive:
- Screenshot image data directly
- Base64 encoded images in the prompt

This prevents the download error and keeps responses efficient.

