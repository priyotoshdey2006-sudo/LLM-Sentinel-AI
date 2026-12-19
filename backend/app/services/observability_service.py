
from langfuse import get_client
import os

langfuse = None


def initialize_langfuse():
    global langfuse

    if not os.getenv("LANGFUSE_PUBLIC_KEY") or not os.getenv("LANGFUSE_SECRET_KEY"):
        print("Langfuse: Not configured")
        return None

    try:
        langfuse = get_client()
        print("Langfuse: Initialized successfully")
        return langfuse

    except Exception as error:
        print(f"Langfuse initialization failed: {error}")
        return None


def get_langfuse():
    return langfuse


def flush_langfuse():
    if langfuse:
        langfuse.flush()
