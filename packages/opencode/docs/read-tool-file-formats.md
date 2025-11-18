# Read Tool - File Format Support

The `read` tool now supports multiple file formats including CSV, Excel, and PDF files.

## Supported Formats

### ✅ CSV Files (.csv)
- **Status**: Works out of the box (plain text)
- **How it works**: Reads as text, line by line
- **Example**: 
  ```
  "Read the CSV file at /path/to/data.csv"
  ```

### ✅ Excel Files (.xlsx, .xls)
- **Status**: Requires `xlsx` package
- **Installation**: `bun add xlsx`
- **How it works**: 
  - Reads the first sheet by default
  - Converts rows to comma-separated format
  - Shows sheet name and total sheets
- **Example**:
  ```
  "Read the Excel file at /path/to/data.xlsx"
  ```

### ✅ PDF Files (.pdf)
- **Status**: Requires `pdf-parse` package
- **Installation**: `bun add pdf-parse`
- **How it works**:
  - Extracts text from all pages
  - Shows page count and document title
  - Displays text line by line
- **Example**:
  ```
  "Read the PDF file at /path/to/document.pdf"
  ```

### ✅ Text Files
- **Status**: Works out of the box
- **Formats**: .txt, .md, .json, .js, .ts, .py, etc.
- Any plain text file format

### ✅ Image Files
- **Status**: Works if model supports vision
- **Formats**: .jpg, .jpeg, .png, .gif, .bmp, .webp
- Attached as image for vision-capable models

## Installation

To enable Excel and PDF support:

```bash
cd packages/opencode
bun add xlsx pdf-parse
```

## Usage Examples

### Reading CSV

```
"Read the CSV file at /absolute/path/to/data.csv"
```

The tool will read it as plain text, line by line.

### Reading Excel

```
"Read the Excel file at /absolute/path/to/spreadsheet.xlsx"
```

Output includes:
- Sheet name
- Total number of sheets
- Rows in comma-separated format
- Total row count

### Reading PDF

```
"Read the PDF file at /absolute/path/to/document.pdf"
```

Output includes:
- Document title (if available)
- Page count
- Extracted text from all pages
- Line-by-line format

## Features

### Pagination Support

All formats support `offset` and `limit` parameters:

```
"Read the Excel file at /path/to/data.xlsx starting from row 100, limit 50 rows"
```

### Multiple Sheets (Excel)

The tool reads the first sheet by default. Information about other sheets is shown in the output.

## Error Handling

If packages are not installed, you'll get a clear error:

```
Failed to read Excel file: /path/to/file.xlsx. 
The 'xlsx' package may not be installed. 
Install it with: bun add xlsx
```

## Testing

### Test CSV (should work immediately)

Create a test CSV file:
```csv
Name,Age,City
John,30,New York
Jane,25,London
```

Then read it:
```
"Read the CSV file at /absolute/path/to/test.csv"
```

### Test Excel

1. Create or use an existing .xlsx file
2. Install xlsx: `bun add xlsx`
3. Read it:
   ```
   "Read the Excel file at /absolute/path/to/test.xlsx"
   ```

### Test PDF

1. Use an existing PDF file
2. Install pdf-parse: `bun add pdf-parse`
3. Read it:
   ```
   "Read the PDF file at /absolute/path/to/test.pdf"
   ```

## Limitations

- **Excel**: Only reads first sheet (can be enhanced to read specific sheets)
- **PDF**: Text extraction only (no images, tables, or complex layouts)
- **Large files**: Limited to 2000 lines by default (use offset/limit for more)

## Future Enhancements

Potential improvements:
- Read specific Excel sheets by name
- Better PDF table extraction
- Support for more formats (Word docs, etc.)
- Structured data output (JSON) for Excel/CSV

## Quick Reference

| Format | Extension | Package Required | Status |
|--------|-----------|------------------|--------|
| CSV | .csv | None | ✅ Works |
| Excel | .xlsx, .xls | xlsx | ✅ After install |
| PDF | .pdf | pdf-parse | ✅ After install |
| Text | .txt, .md, etc. | None | ✅ Works |
| Images | .jpg, .png, etc. | None | ✅ Works |

## Installation Command

```bash
cd packages/opencode
bun add xlsx pdf-parse
```

Then restart your opencode session to use the new capabilities!

