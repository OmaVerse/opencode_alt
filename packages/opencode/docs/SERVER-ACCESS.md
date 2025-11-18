# Accessing OpenCode Server and Logs

Yes! OpenCode has a server you can run to access logs and interact with opencode via HTTP API.

## Quick Start

### Option 1: Web Interface (Recommended)

Start the web interface server:

```bash
opencode web
```

This will:
- Start the server on a port (default: random, or use `--port`)
- Open your browser automatically
- Show you the web interface URL

**With custom port:**
```bash
opencode web --port 4096
```

**Access from network:**
```bash
opencode web --hostname 0.0.0.0 --port 4096
```

### Option 2: Headless API Server

Start just the API server (no web UI):

```bash
opencode serve
```

**With custom port:**
```bash
opencode serve --port 4096
```

**Access from network:**
```bash
opencode serve --hostname 0.0.0.0 --port 4096
```

## Server Endpoints

Once the server is running, you can access:

### 1. OpenAPI Documentation

View all available endpoints:

```
http://localhost:4096/doc
```

This shows the complete API specification with all endpoints.

### 2. Available Endpoints

The server provides these main endpoint groups:

#### App
- `GET /app` - Get app info
- `POST /app/init` - Initialize the app
- `POST /app/log` - Write a log entry

#### Config
- `GET /config` - Get config info
- `GET /config/providers` - List providers and models

#### Sessions
- `GET /session` - List all sessions
- `GET /session/:id` - Get session details
- `POST /session` - Create a new session
- `POST /session/:id/message` - Send a message to a session
- `GET /session/:id/message` - Get messages from a session

#### Tools
- `GET /tool` - List available tools
- `GET /tool/:id` - Get tool details

#### Projects
- `GET /project` - Get project info
- `GET /project/file` - List files

## Accessing Logs

### Method 1: Via Log File (Current)

Logs are written to files. You can read them directly:

**Windows:**
```powershell
Get-Content "$env:USERPROFILE\.local\share\opencode\log\dev.log" -Wait
```

**Linux/Mac:**
```bash
tail -f ~/.local/share/opencode/log/dev.log
```

### Method 2: Via Server with Log Endpoint

The server has a `/log` endpoint, but it's currently for **writing** logs, not reading them.

You can write logs via API:
```bash
curl -X POST http://localhost:4096/app/log \
  -H "Content-Type: application/json" \
  -d '{
    "service": "my-service",
    "level": "info",
    "message": "Test log message",
    "extra": {"key": "value"}
  }'
```

### Method 3: View Logs via Web Interface

When you run `opencode web`, the web interface may show logs in the UI (depending on the implementation).

## Example: Complete Setup

### Step 1: Start Server

```bash
# Terminal 1: Start the server
opencode web --port 4096
```

You'll see:
```
opencode server listening on http://127.0.0.1:4096
Web interface:    http://127.0.0.1:4096
```

### Step 2: Access in Browser

Open `http://127.0.0.1:4096` in your browser.

### Step 3: View API Documentation

Open `http://127.0.0.1:4096/doc` to see all available endpoints.

### Step 4: Use API

```bash
# Get app info
curl http://localhost:4096/app

# List sessions
curl http://localhost:4096/session

# Get config
curl http://localhost:4096/config
```

## Network Access

To access from other machines on your network:

```bash
opencode web --hostname 0.0.0.0 --port 4096
```

This will show:
- Local access: `http://localhost:4096`
- Network access: `http://<your-ip>:4096`

## Reading Logs via API (Future Enhancement)

Currently, there's no endpoint to **read** logs via the API. The `/log` endpoint only writes logs.

To add log reading capability, you could:

1. **Read log files directly** (as shown in Method 1 above)
2. **Create a custom endpoint** (would require code changes)
3. **Use the web interface** if it displays logs

## Example: Monitor Logs While Server Runs

### Terminal 1: Start Server
```bash
opencode web --port 4096 --print-logs
```

### Terminal 2: Watch Log File
```bash
# Windows
Get-Content "$env:USERPROFILE\.local\share\opencode\log\dev.log" -Wait

# Linux/Mac
tail -f ~/.local/share/opencode/log/dev.log
```

### Terminal 3: Make API Calls
```bash
curl http://localhost:4096/app
```

You'll see logs in Terminal 1 (if `--print-logs` is used) and Terminal 2 (from log file).

## Server Options

| Option | Description | Default |
|--------|-------------|---------|
| `--port` / `-p` | Port to listen on | `0` (random) or `4096` |
| `--hostname` | Hostname to bind to | `127.0.0.1` |
| `--print-logs` | Print logs to terminal | `false` |
| `--log-level` | Log level (DEBUG, INFO, WARN, ERROR) | `INFO` |

## Complete Example

```bash
# Start server with all options
opencode web \
  --port 4096 \
  --hostname 0.0.0.0 \
  --print-logs \
  --log-level DEBUG
```

This will:
- Start on port 4096
- Accept connections from network (0.0.0.0)
- Print logs to terminal
- Show DEBUG level logs
- Open browser automatically

## API Examples

### Get App Info
```bash
curl http://localhost:4096/app
```

### List Sessions
```bash
curl http://localhost:4096/session
```

### Create Session
```bash
curl -X POST http://localhost:4096/session \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Session"}'
```

### Send Message to Session
```bash
curl -X POST http://localhost:4096/session/{sessionId}/message \
  -H "Content-Type: application/json" \
  -d '{"role": "user", "content": "Hello!"}'
```

### Write Log Entry
```bash
curl -X POST http://localhost:4096/app/log \
  -H "Content-Type: application/json" \
  -d '{
    "service": "test",
    "level": "info",
    "message": "Test log from API"
  }'
```

## Troubleshooting

### Port Already in Use

```bash
# Use a different port
opencode web --port 5000
```

### Can't Access from Network

Make sure you use `--hostname 0.0.0.0`:
```bash
opencode web --hostname 0.0.0.0 --port 4096
```

### Logs Not Showing

1. Check log file location
2. Use `--print-logs` flag
3. Set `--log-level DEBUG` for more verbose output

## Summary

✅ **Yes, there is a server!**

- `opencode web` - Web interface + API
- `opencode serve` - API only
- Access at `http://localhost:4096` (or your port)
- View API docs at `http://localhost:4096/doc`
- Logs are in files (can be read directly or via `--print-logs`)

The server provides full API access to opencode functionality! 🚀

