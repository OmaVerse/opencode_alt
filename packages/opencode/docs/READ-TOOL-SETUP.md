# Read Tool - CSV, Excel, PDF Support Setup

## Quick Setup

### Step 1: Install Dependencies

```bash
cd packages/opencode
bun add xlsx pdf-parse
```

This installs:
- `xlsx` (v0.18.5) - For reading Excel files (.xlsx, .xls)
- `pdf-parse` (v1.1.1) - For reading PDF files (.pdf)

### Step 2: Test It

The read tool now supports:

✅ **CSV files** - Works immediately (no package needed)
✅ **Excel files** - After installing `xlsx`
✅ **PDF files** - After installing `pdf-parse`
✅ **Text files** - Already supported
✅ **Image files** - Already supported

## Test Commands

### Test CSV (No installation needed)

Create a test CSV:
```csv
Name,Age,City
John,30,New York
Jane,25,London
```

Then:
```
"Read the CSV file at /absolute/path/to/test.csv"
```

### Test Excel

After installing `xlsx`:
```
"Read the Excel file at /absolute/path/to/data.xlsx"
```

### Test PDF

After installing `pdf-parse`:
```
"Read the PDF file at /absolute/path/to/document.pdf"
```

## What Was Added

1. ✅ **CSV support** - Explicit handling (was already working)
2. ✅ **Excel support** - Reads .xlsx and .xls files
3. ✅ **PDF support** - Extracts text from PDF files
4. ✅ **Updated tool description** - Documents all supported formats
5. ✅ **Dependencies added** - xlsx and pdf-parse in package.json

## Features

### Excel Files
- Reads first sheet by default
- Shows sheet name and total sheets
- Converts rows to comma-separated format
- Supports offset/limit for pagination

### PDF Files
- Extracts text from all pages
- Shows page count
- Shows document title (if available)
- Supports offset/limit for pagination

### CSV Files
- Reads as plain text
- Line-by-line format
- Supports offset/limit for pagination

## Error Messages

If packages aren't installed, you'll get helpful errors:

```
Failed to read Excel file: /path/to/file.xlsx. 
The 'xlsx' package may not be installed. 
Install it with: bun add xlsx
```

## Next Steps

1. Install dependencies: `bun add xlsx pdf-parse`
2. Test with a CSV file (should work immediately)
3. Test with an Excel file (after installing xlsx)
4. Test with a PDF file (after installing pdf-parse)

Everything is ready! 🚀

