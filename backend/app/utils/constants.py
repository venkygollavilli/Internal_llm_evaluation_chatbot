"""
Application Constants
Centralized constants to avoid hardcoded values throughout the codebase
"""

# Message Constants
MAX_MESSAGE_LENGTH = 10000
MIN_MESSAGE_LENGTH = 1
MAX_COMMENT_LENGTH = 1000

# Session Constants
MAX_SESSION_TITLE_LENGTH = 255
MIN_SESSION_TITLE_LENGTH = 1

# User Constants
MIN_USERNAME_LENGTH = 3
MAX_USERNAME_LENGTH = 100
MIN_PASSWORD_LENGTH = 8  # Increased from 5 for better security
MAX_PASSWORD_LENGTH = 128

# Model Constants
MODEL_STATUS_ACTIVE = "active"
MODEL_STATUS_TAKEN_DOWN = "taken_down"

# Message Role Constants
MESSAGE_ROLE_USER = "user"
MESSAGE_ROLE_ASSISTANT = "assistant"
MESSAGE_ROLE_SYSTEM = "system"

# Feedback Constants
FEEDBACK_RATING_LIKE = "like"
FEEDBACK_RATING_DISLIKE = "dislike"

# User Role Constants
USER_ROLE_ADMIN = "admin"
USER_ROLE_USER = "user"

# Default Configuration Values
DEFAULT_TEMPERATURE = 0.7
DEFAULT_TOP_P = 0.9
DEFAULT_MAX_TOKENS = 2048
DEFAULT_FREQUENCY_PENALTY = 0.0
DEFAULT_PRESENCE_PENALTY = 0.0

# API Constants
API_VERSION = "v1"
DEFAULT_PAGE_SIZE = 50
MAX_PAGE_SIZE = 100

# Rate Limiting Constants
RATE_LIMIT_PER_MINUTE = 60
RATE_LIMIT_MESSAGE_PER_MINUTE = 10
