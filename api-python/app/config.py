import os


class Settings:
    """Configuration for the Python FastAPI + PyMongo microservice."""

    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
    MONGO_DB: str = os.getenv("MONGO_DB", "keystone_property")
    PORT: int = int(os.getenv("PYTHON_API_PORT", "8000"))
    HOST: str = os.getenv("PYTHON_API_HOST", "127.0.0.1")


settings = Settings()
