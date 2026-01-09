"""
LLM Service - vLLM / Groq / Mock Integration
"""
import time
from typing import List, Dict, Any

from sqlalchemy.orm import Session
from app.models.llm_model import LLMModel
from app.config import settings

# Import OpenAI only if needed
if not settings.USE_MOCK_LLM:
    from openai import OpenAI

# Import Groq - handle gracefully if not installed
try:
    from groq import Groq
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False
    Groq = None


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

        # Get provider, default to "azure" if not set (for backward compatibility)
        provider = getattr(model, 'provider', None) or "azure"
        
        start_time = time.time()

        # 🟢 GROQ PROVIDER
        if provider == "groq":
            if not GROQ_AVAILABLE:
                raise ValueError("Groq package is not installed. Install it with: pip install groq")
            
            if not settings.GROQ_API_KEY:
                raise ValueError("GROQ_API_KEY is not configured. Please set it in your .env file")
            
            try:
                client = Groq(api_key=settings.GROQ_API_KEY)
                
                # Groq supports max_tokens, respect the model's limit
                max_tokens = min(
                    config.get("max_tokens", 2048),
                    model.max_tokens_limit
                )
                
                # Get model identifier, with fallback
                model_identifier = model.model_identifier.strip() if model.model_identifier else "llama3-70b-8192"
                
                # Prepare request parameters
                request_params = {
                    "model": model_identifier,
                    "messages": messages,
                    "temperature": config.get("temperature", 0.7),
                    "max_tokens": max_tokens,
                }
                
                # Groq also supports top_p, but it's optional
                if "top_p" in config:
                    request_params["top_p"] = config.get("top_p")
                
                response = client.chat.completions.create(**request_params)

                latency_ms = int((time.time() - start_time) * 1000)

                # Validate response
                if not response.choices or len(response.choices) == 0:
                    raise ValueError("Groq API returned no choices in response")
                
                message_content = response.choices[0].message.content
                if message_content is None:
                    raise ValueError("Groq API returned None content. This might indicate content filtering or an error.")
                
                if not message_content.strip():
                    raise ValueError("Groq API returned empty content")
                
                finish_reason = response.choices[0].finish_reason
                
                # Check for content filtering
                if finish_reason == "content_filter":
                    raise ValueError(
                        "Groq content filter blocked the response. "
                        "This might be due to safety filters. Try rephrasing your query."
                    )
                
                # Some models return "safe" when content is filtered (even if finish_reason isn't content_filter)
                if message_content.strip().lower() == "safe":
                    raise ValueError(
                        "Groq returned 'safe' response, indicating content was filtered. "
                        "This might be due to safety filters. Try rephrasing your query or using a different model."
                    )

                return {
                    "content": message_content,
                    "metadata": {
                        "provider": "groq",
                        "model": response.model,
                        "finish_reason": finish_reason,
                        "prompt_tokens": response.usage.prompt_tokens if response.usage else None,
                        "completion_tokens": response.usage.completion_tokens if response.usage else None,
                        "total_tokens": response.usage.total_tokens if response.usage else None,
                    },
                    "latency_ms": latency_ms,
                }
            except ValueError:
                # Re-raise ValueError as-is (these are our validation errors)
                raise
            except Exception as e:
                # Wrap other exceptions with more context
                error_msg = str(e)
                if "401" in error_msg or "authentication" in error_msg.lower():
                    raise ValueError(
                        "Groq API authentication failed. Please check your GROQ_API_KEY in .env file"
                    )
                elif "429" in error_msg or "rate limit" in error_msg.lower():
                    raise ValueError("Groq API rate limit exceeded. Please try again later.")
                else:
                    raise ValueError(f"Groq API error: {error_msg}")

        # 🔵 AZURE / vLLM PROVIDER (FUTURE)
        if provider == "azure":
            if not model.base_url or model.base_url.strip() == "":
                raise ValueError("Base URL is required for Azure provider")
            
            if not settings.VLLM_API_KEY or settings.VLLM_API_KEY == "your-vllm-api-key":
                raise ValueError(
                    "VLLM_API_KEY is not configured. Please set it in your .env file. "
                    "For testing with Groq, set the model provider to 'groq' instead."
                )
            
            try:
                client = OpenAI(
                    base_url=model.base_url,
                    api_key=settings.VLLM_API_KEY
                )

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
                        "prompt_tokens": response.usage.prompt_tokens if response.usage else None,
                        "completion_tokens": response.usage.completion_tokens if response.usage else None,
                        "total_tokens": response.usage.total_tokens if response.usage else None,
                        "model": response.model
                    },
                    "latency_ms": latency_ms
                }
            except Exception as e:
                raise ValueError(f"Azure/vLLM API error: {str(e)}")
            
        # 🟡 MOCK PROVIDER (Add this part!)
        if provider == "mock":
            start_time = time.time()
            user_message = messages[-1]["content"]

            return {
                "content": (
                    "🤖 Mock LLM Response\n\n"
                    f"User asked: '{user_message}'\n\n"
                    "This is a mocked response for backend testing."
                ),
                "metadata": {
                    "provider": "mock",
                    "finish_reason": "mock",
                    "prompt_tokens": len(user_message.split()),
                    "completion_tokens": 20,
                    "total_tokens": len(user_message.split()) + 20,
                    "model": model.name
                },
                "latency_ms": int((time.time() - start_time) * 1000)
            }
        raise ValueError(
            f"Unsupported provider: '{provider}'. "
            f"Supported providers are: 'groq', 'azure', 'mock'. "
            f"Model ID: {model_id}, Model Name: {model.name}"
        )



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
