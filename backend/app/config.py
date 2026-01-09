"""
Application Configuration
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""

    # Database
    DATABASE_URL: str = "postgresql://localhost:5432/llm_eval"

    # JWT Configuration
    JWT_SECRET: str = "your-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # vLLM Configuration
    VLLM_API_KEY: str = "your-vllm-api-key"
    USE_MOCK_LLM: bool = False  # Set to True to use mock responses
    
    # Groq Configuration (for testing until Azure vLLM is available)
    GROQ_API_KEY: str | None = None


    # Server Configuration
    PORT: int = 8000
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
