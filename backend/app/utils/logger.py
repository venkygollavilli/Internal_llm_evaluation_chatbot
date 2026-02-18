"""
Structured Logging Configuration
Provides centralized logging with context-aware loggers
"""
import logging
import sys
from typing import Optional
from app.config import settings

# Log format for structured logging
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
JSON_LOG_FORMAT = '{"timestamp": "%(asctime)s", "logger": "%(name)s", "level": "%(levelname)s", "message": "%(message)s", "module": "%(module)s", "function": "%(funcName)s", "line": %(lineno)d}'


def setup_logging(environment: Optional[str] = None) -> None:
    """
    Configure application-wide logging
    
    Args:
        environment: Environment name (development, production, etc.)
    """
    import os
    env = environment or os.getenv('ENVIRONMENT', 'development').lower()
    
    # Determine log level
    log_level = logging.DEBUG if env == 'development' else logging.INFO
    
    # Configure root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    
    # Remove existing handlers
    root_logger.handlers.clear()
    
    # Create console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    
    # Use JSON format in production, simple format in development
    if env == 'production':
        formatter = logging.Formatter(JSON_LOG_FORMAT)
    else:
        formatter = logging.Formatter(LOG_FORMAT)
    
    console_handler.setFormatter(formatter)
    root_logger.addHandler(console_handler)
    
    # Set levels for third-party libraries
    logging.getLogger("uvicorn").setLevel(logging.WARNING)
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    """
    Get a logger instance for a module
    
    Args:
        name: Logger name (typically __name__)
    
    Returns:
        Configured logger instance
    """
    return logging.getLogger(name)


# Initialize logging on module import
import os
setup_logging()
