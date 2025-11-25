# How to Start the FastAPI Server

## Prerequisites

1. **Python 3.10+** installed
2. **Virtual environment** activated (`.venv` or `venv`)
3. **Dependencies installed**: `pip install -r requirements.txt`

## Starting the Server

### Option 1: From the backend directory (Recommended)

```bash
cd backend
uvicorn api.main:app --reload --port 8000
```

### Option 2: From the project root

```bash
uvicorn backend.api.main:app --reload --port 8000
```

### Option 3: Using Python module syntax

```bash
cd backend
python -m uvicorn api.main:app --reload --port 8000
```

## Server URLs

Once started, the server will be available at:

- **API Root**: http://localhost:8000/
- **API Documentation (Swagger)**: http://localhost:8000/docs
- **ReDoc Documentation**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/api/health

## Environment Configuration

The server uses environment variables from `.env` file (optional). Default settings are in `api/config.py`:

- `BACKEND_HOST`: 0.0.0.0 (default)
- `BACKEND_PORT`: 8000 (default)
- `CORS_ORIGINS`: http://localhost:3000 (default)
- `ENABLE_BROKERS`: false (default)
- `ENABLE_RESONANCE`: true (default)
- `ENABLE_ML_STRATEGIES`: true (default)

## Troubleshooting

### Import Errors

If you encounter import errors:

1. Make sure you're in the correct directory
2. Verify your virtual environment is activated
3. Check that all dependencies are installed: `pip install -r requirements.txt`
4. Ensure Python path includes the backend directory

### Port Already in Use

If port 8000 is already in use:

```bash
# Windows: Find and kill the process
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Or use a different port
uvicorn api.main:app --reload --port 8001
```

### Database Errors

The server uses SQLite database (`marketforge.db`). If you see database errors:

1. Check file permissions
2. Ensure the database directory is writable
3. The database will be created automatically on first run

## Verification

After starting, verify the server is running:

```bash
# Check health endpoint
curl http://localhost:8000/api/health

# Or visit in browser
http://localhost:8000/api/health
```

Expected response:

```json
{
  "api": "healthy",
  "database": "connected",
  "tradingview_bridge": "active"
}
```
