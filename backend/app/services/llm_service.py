"""
LLM Service - vLLM / Mock Integration
"""
import time
from typing import List, Dict, Any

from sqlalchemy.orm import Session
from app.models.llm_model import LLMModel
from app.config import settings

# Import OpenAI only if needed
if not settings.USE_MOCK_LLM:
    from openai import OpenAI


class LLMService:
    """Service for interacting with LLM models"""

    def __init__(self, db: Session):
        self.db = db

    async def send_message(
        self,
        model_id: int,
        messages: List[Dict[str, str]],
        config: Dict[str, Any]
    ) -> Dict[str, Any]:

        # ✅ MOCK MODE (CURRENT PHASE)
        if settings.USE_MOCK_LLM:
            start_time = time.time()

            user_message = messages[-1]["content"]

            return {
                "content": (
                    "🤖 Mock LLM Response\n\n"
                    f"User asked: '{user_message}'\n\n"
                    "This is a mocked response for backend testing."
                ),
                "metadata": {
                    "finish_reason": "mock",
                    "prompt_tokens": len(user_message.split()),
                    "completion_tokens": 20,
                    "total_tokens": len(user_message.split()) + 20,
                    "model": "mock-llm"
                },
                "latency_ms": int((time.time() - start_time) * 1000)
            }

        # ✅ REAL vLLM MODE (FUTURE)
        model = self.db.query(LLMModel).filter(
            LLMModel.id == model_id,
            LLMModel.status == "active"
        ).first()

        if not model:
            raise ValueError("Model not found or not active")

        client = OpenAI(
            base_url=model.base_url,
            api_key=settings.VLLM_API_KEY
        )

        start_time = time.time()

        response = client.chat.completions.create(
            model=model.model_identifier,
            messages=messages,
            temperature=config.get("temperature", 0.7),
            top_p=config.get("top_p", 0.9),
            max_tokens=min(
                config.get("max_tokens", 2048),
                model.max_tokens_limit
            ),
            frequency_penalty=config.get("frequency_penalty", 0.0),
            presence_penalty=config.get("presence_penalty", 0.0)
        )

        latency_ms = int((time.time() - start_time) * 1000)

        return {
            "content": response.choices[0].message.content,
            "metadata": {
                "finish_reason": response.choices[0].finish_reason,
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens,
                "model": response.model
            },
            "latency_ms": latency_ms
        }


# """
# LLM Service - vLLM Integration via OpenAI SDK
# """
# import time
# from typing import List, Dict, Any

# from openai import OpenAI
# from sqlalchemy.orm import Session

# from app.models.llm_model import LLMModel
# from app.config import settings


# class LLMService:
#     """Service for interacting with LLM models via vLLM"""

#     def __init__(self, db: Session):
#         self.db = db

#     async def send_message(
#         self,
#         model_id: int,
#         messages: List[Dict[str, str]],
#         config: Dict[str, Any]
#     ) -> Dict[str, Any]:
#         """
#         Send messages to LLM and get response

#         Args:
#             model_id: ID of the LLM model to use
#             messages: List of conversation messages
#             config: Session configuration (temperature, max_tokens, etc.)

#         Returns:
#             Dictionary containing response content, metadata, and latency

#         Raises:
#             ValueError: If model not found or not active
#             Exception: For LLM API errors
#         """
#         # Get model configuration
#         model = self.db.query(LLMModel).filter(
#             LLMModel.id == model_id,
#             LLMModel.status == "active"
#         ).first()

#         if not model:
#             raise ValueError("Model not found or not active")

#         # Initialize client with model-specific base_url
#         client = OpenAI(
#             base_url=model.base_url,
#             api_key=settings.VLLM_API_KEY
#         )

#         # Track latency
#         start_time = time.time()

#         # Make request to vLLM with enforced max_tokens limit
#         response = client.chat.completions.create(
#             model=model.model_identifier,
#             messages=messages,
#             temperature=config.get("temperature", 0.7),
#             top_p=config.get("top_p", 0.9),
#             max_tokens=min(
#                 config.get("max_tokens", 2048),
#                 model.max_tokens_limit  # Enforce model's limit
#             ),
#             frequency_penalty=config.get("frequency_penalty", 0.0),
#             presence_penalty=config.get("presence_penalty", 0.0)
#         )

#         latency_ms = int((time.time() - start_time) * 1000)

#         return {
#             "content": response.choices[0].message.content,
#             "metadata": {
#                 "finish_reason": response.choices[0].finish_reason,
#                 "prompt_tokens": response.usage.prompt_tokens if response.usage else None,
#                 "completion_tokens": response.usage.completion_tokens if response.usage else None,
#                 "total_tokens": response.usage.total_tokens if response.usage else None,
#                 "model": response.model
#             },
#             "latency_ms": latency_ms
#         }
