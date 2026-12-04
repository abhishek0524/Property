from __future__ import annotations

from typing import Any
from pymongo import MongoClient
from pymongo.database import Database

from app.config import settings

_client: MongoClient[dict[str, Any]] | None = None


def get_mongo_client() -> MongoClient[dict[str, Any]]:
    global _client
    if _client is None:
        _client = MongoClient(settings.MONGO_URI, serverSelectionTimeoutMS=3000)
    return _client


def get_database() -> Database[dict[str, Any]]:
    return get_mongo_client()[settings.MONGO_DB]


def check_mongo_health() -> bool:
    try:
        get_mongo_client().admin.command("ping")
        return True
    except Exception:
        return False
