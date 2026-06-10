import json
import os
from typing import Optional, List, Dict, Any

# Resolve absolute path to the topics.json file
JSON_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "data",
    "health_kb",
    "topics.json"
)

def load_topics() -> List[Dict[str, Any]]:
    """Loads all knowledge base topics from topics.json."""
    if not os.path.exists(JSON_PATH):
        return []
    try:
        with open(JSON_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def search_health_kb(query: str) -> Optional[Dict[str, Any]]:
    """
    Searches the knowledge base for a topic matching keywords in the query.
    Returns the first matching topic dictionary or None.
    """
    topics = load_topics()
    normalized_query = query.lower()
    
    # Simple keyword scanning
    for topic in topics:
        for keyword in topic.get("keywords", []):
            if keyword.lower() in normalized_query:
                return topic
                
    # Return first topic as a fallback if no match (standard Fever advice) or None
    return topics[0] if topics else None
