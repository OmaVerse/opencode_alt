# Viewing OpenCode Server Logs

There are several ways to view logs from the opencode server:

## Method 1: View Log Files Directly

Log files are stored in the following locations:

### Log File Locations

- **macOS/Linux**: `~/.local/share/opencode/log/`
- **Windows**: `%USERPROFILE%\.local\share\opencode\log\`

### Log File Names

- **Production**: Timestamped files like `2025-01-09T123456.log`
- **Development**: `dev.log` (when running locally)

The system keeps the most recent 10 log files and automatically cleans up older ones.

### Viewing Logs

**On Linux/macOS:**
```bash
# View the latest log file
tail -f ~/.local/share/opencode/log/dev.log

# Or for production logs
tail -f ~/.local/share/opencode/log/$(ls -t ~/.local/share/opencode/log/*.log | head -1)

# View all logs
cat ~/.local/share/opencode/log/*.log
```

**On Windows (PowerShell):**
```powershell
# View the latest log file
Get-Content "$env:USERPROFILE\.local\share\opencode\log\dev.log" -Wait -Tail 50

# Or for production logs
Get-ChildItem "$env:USERPROFILE\.local\share\opencode\log\*.log" | 
  Sort-Object LastWriteTime -Descending | 
  Select-Object -First 1 | 
  Get-Content -Wait -Tail 50
```

**On Windows (CMD):**
```cmd
type "%USERPROFILE%\.local\share\opencode\log\dev.log"
```

## Method 2: Print Logs to Terminal

Use the `--print-logs` flag to see logs directly in your terminal:

```bash
opencode --print-logs serve
```

Or for any command:

```bash
opencode --print-logs <command>
```

This will output all logs to stderr (terminal) instead of writing to files.

## Method 3: Set Log Level

Control the verbosity of logs with the `--log-level` option:

```bash
# Show all logs including debug
opencode --log-level DEBUG serve

# Show only warnings and errors
opencode --log-level WARN serve

# Show only errors
opencode --log-level ERROR serve
```

Available log levels:
- `DEBUG` - Most verbose (includes debug, info, warn, error)
- `INFO` - Default (includes info, warn, error)
- `WARN` - Only warnings and errors
- `ERROR` - Only errors

### Combine Options

You can combine both options:

```bash
opencode --print-logs --log-level DEBUG serve
```

This will print all debug logs to your terminal.

## Method 4: Programmatically Get Log File Path

If you're writing code that needs to access logs, you can get the current log file path:

```typescript
import { Log } from "@/util/log"

const logPath = Log.file()
console.log("Log file:", logPath)
```

## Log Format

Log entries follow this format:

```
[TIMESTAMP] [+DURATIONms] [KEY=VALUE ...] MESSAGE
```

Example:
```
2025-01-09T12:34:56 +123ms service=server message=Server started port=3000
DEBUG 2025-01-09T12:34:57 +1ms service=browsertest-tool message=Navigated to https://example.com
ERROR 2025-01-09T12:34:58 +1ms service=browsertest-tool message=Chrome browser is not installed error=Could not find Chrome
```

## Filtering Logs

### Filter by Service

```bash
# Linux/macOS
grep "service=browsertest" ~/.local/share/opencode/log/dev.log

# Windows PowerShell
Select-String -Path "$env:USERPROFILE\.local\share\opencode\log\dev.log" -Pattern "service=browsertest"
```

### Filter by Log Level

```bash
# Linux/macOS - Show only errors
grep "^ERROR" ~/.local/share/opencode/log/dev.log

# Linux/macOS - Show debug logs
grep "^DEBUG" ~/.local/share/opencode/log/dev.log
```

### Filter by Time

```bash
# Linux/macOS - Show logs from last hour
grep "$(date -u -d '1 hour ago' +%Y-%m-%dT%H)" ~/.local/share/opencode/log/dev.log
```

## Real-time Monitoring

### Using tail (Linux/macOS)

```bash
tail -f ~/.local/share/opencode/log/dev.log
```

### Using Get-Content (Windows PowerShell)

```powershell
Get-Content "$env:USERPROFILE\.local\share\opencode\log\dev.log" -Wait
```

### Using less (Linux/macOS)

```bash
less +F ~/.local/share/opencode/log/dev.log
```

Press `Ctrl+C` to stop following, then `q` to quit.

## Common Use Cases

### Debug Browser Test Tool Issues

```bash
# View logs with debug level
opencode --print-logs --log-level DEBUG

# Or filter logs for browsertest
grep "browsertest" ~/.local/share/opencode/log/dev.log
```

### Monitor Server Startup

```bash
# Start server with logs printed
opencode --print-logs serve

# Or watch log file
tail -f ~/.local/share/opencode/log/dev.log
```

### Find Errors

```bash
# Show only errors
grep "^ERROR" ~/.local/share/opencode/log/dev.log

# Or with context (3 lines before and after)
grep -B 3 -A 3 "^ERROR" ~/.local/share/opencode/log/dev.log
```

## Log File Management

- Log files are automatically cleaned up
- Only the most recent 10 log files are kept
- Older files are automatically deleted
- Production logs are timestamped (one per day typically)
- Development logs use `dev.log` (overwritten on each run)

## Troubleshooting

### Logs Not Appearing

1. **Check if log directory exists:**
   ```bash
   # Linux/macOS
   ls -la ~/.local/share/opencode/log/
   
   # Windows
   dir "%USERPROFILE%\.local\share\opencode\log\"
   ```

2. **Check permissions:**
   Make sure the directory is writable.

3. **Use --print-logs:**
   If files aren't being written, use `--print-logs` to see output in terminal.

### Too Many Logs

1. **Increase log level:**
   ```bash
   opencode --log-level WARN serve
   ```

2. **Filter output:**
   Use grep or other tools to filter what you need.

### Finding Specific Errors

```bash
# Find Chrome installation errors
grep -i "chrome" ~/.local/share/opencode/log/dev.log

# Find Puppeteer errors
grep -i "puppeteer" ~/.local/share/opencode/log/dev.log

# Find all errors with context
grep -B 5 -A 5 "^ERROR" ~/.local/share/opencode/log/dev.log
```

## Quick Reference

| Method | Command | Use Case |
|--------|---------|----------|
| View file | `tail -f ~/.local/share/opencode/log/dev.log` | Real-time monitoring |
| Print to terminal | `opencode --print-logs serve` | See logs while running |
| Debug level | `opencode --log-level DEBUG serve` | Maximum verbosity |
| Filter errors | `grep "^ERROR" ~/.local/share/opencode/log/dev.log` | Find problems |
| Filter service | `grep "service=server" ~/.local/share/opencode/log/dev.log` | Specific component |

## Example: Debugging Browser Test Tool

```bash
# 1. Start opencode with debug logs printed to terminal
opencode --print-logs --log-level DEBUG

# 2. In another terminal, run your browser test
# The logs will show in the first terminal

# 3. Or check the log file after
tail -100 ~/.local/share/opencode/log/dev.log | grep browsertest
```

