import time
import sys
import logging

logging.basicConfig(filename="diagnose.log", level=logging.INFO, force=True)

def test_import(name):
    t0 = time.time()
    logging.info(f"Importing {name}...")
    try:
        __import__(name)
        logging.info(f"Successfully imported {name} in {time.time() - t0:.2f}s")
    except Exception as e:
        logging.error(f"Failed importing {name} in {time.time() - t0:.2f}s: {e}")

test_import("fastapi")
test_import("pydantic")
test_import("pydantic_settings")
test_import("dotenv")
test_import("sqlalchemy")
test_import("sarvamai")
test_import("openai")
test_import("redis")
test_import("requests")
test_import("aiofiles")
test_import("jose")
test_import("passlib")
test_import("bcrypt")
