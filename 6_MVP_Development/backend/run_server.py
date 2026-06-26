import sys
import os
import logging

# Set system streams to UTF-8 to prevent cp1252/charmap errors on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Set up logging to a file in the workspace
log_file = os.path.join(os.path.dirname(__file__), "server.log")
logging.basicConfig(
    filename=log_file,
    encoding="utf-8",
    level=logging.DEBUG,
    format='%(asctime)s %(levelname)s %(message)s',
    force=True
)

print(f"Starting server... Logs will be written to {log_file}")
logging.info("Starting server process...")

try:
    import uvicorn
    logging.info("Imported uvicorn successfully.")

    # Import app
    logging.info("Importing app.main...")
    from app.main import app
    logging.info("Imported app.main successfully.")

    port = int(os.getenv("PORT", 8000))
    logging.info(f"Running uvicorn on port {port}...")
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="debug")
except Exception as e:
    logging.exception("Failed to start server:")
    print(f"Error: {e}")
