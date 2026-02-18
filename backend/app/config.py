"""
Application Configuration
"""
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator
from typing import List, Union
import os
import json


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""

    # Database
    DATABASE_URL: str = Field(
        default="postgresql://localhost:5432/llm_eval",
        description="PostgreSQL database connection URL"
    )

    # JWT Configuration
    JWT_SECRET: str = Field(
        default="your-secret-key-change-in-production",
        description="JWT secret key for token signing"
    )
    JWT_ALGORITHM: str = Field(default="HS256", description="JWT algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=1440, ge=1, description="Token expiration in minutes")

    # vLLM Configuration
    VLLM_API_KEY: str = Field(
        default="your-vllm-api-key",
        description="API key for vLLM/Azure endpoints"
    )
    USE_MOCK_LLM: bool = Field(
        default=True,  # Default to mock for safety
        description="Use mock LLM responses (set False for production)"
    )
    
    # Groq Configuration (for testing until Azure vLLM is available)
    GROQ_API_KEY: str | None = Field(
        default=None,
        description="Groq API key for testing"
    )

    # Server Configuration
    PORT: int = Field(default=8001, ge=1024, le=65535, description="Server port (changed from 8000 to avoid conflict)")
    CORS_ORIGINS: List[str] = Field(
        default=[
            "http://localhost:3001",
            "http://localhost:3002",
            "http://localhost:3003",
            "http://127.0.0.1:3001",
            "http://127.0.0.1:3002",
            "http://127.0.0.1:3003",
        ],
        description="Allowed CORS origins"
    )

    # Database Connection Pooling
    DB_POOL_SIZE: int = Field(default=5, ge=1, le=20, description="Database connection pool size")
    DB_MAX_OVERFLOW: int = Field(default=10, ge=0, description="Database connection pool max overflow")
    DB_POOL_TIMEOUT: int = Field(default=30, ge=1, description="Database connection pool timeout in seconds")
    
    # Environment
    ENVIRONMENT: str = Field(
        default="development",
        description="Application environment (development, production, testing)"
    )

    @field_validator('JWT_SECRET')
    @classmethod
    def validate_jwt_secret(cls, v: str) -> str:
        """Validate JWT secret is not default in production"""
        is_production = os.getenv('ENVIRONMENT', '').lower() == 'production'
        if is_production and v in ['your-secret-key-change-in-production', '']:
            raise ValueError(
                'JWT_SECRET must be set to a secure value in production. '
                'Generate a strong secret key.'
            )
        # Only validate length in production mode (relaxed for development)
        if is_production and len(v) < 32:
            raise ValueError('JWT_SECRET must be at least 32 characters long in production')
        return v

    @field_validator('DATABASE_URL')
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        """Validate database URL format"""
        if not v or not v.startswith(('postgresql://', 'postgresql+psycopg2://')):
            raise ValueError('DATABASE_URL must be a valid PostgreSQL connection string')
        return v

    @field_validator('CORS_ORIGINS', mode='before')
    @classmethod
    def parse_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        """Parse CORS_ORIGINS from various formats"""
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            # Try parsing as JSON array first
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
            except (json.JSONDecodeError, TypeError):
                pass
            # Try comma-separated string
            if ',' in v:
                return [origin.strip() for origin in v.split(',') if origin.strip()]
            # Single string value
            return [v.strip()] if v.strip() else []
        return []

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()
