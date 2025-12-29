"""
Seed Initial LLM Models Script
Run this script to seed some initial LLM model configurations
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import SessionLocal
from app.models.llm_model import LLMModel


def seed_models():
    """Seed initial LLM models"""
    db = SessionLocal()

    try:
        # Check if models already exist
        if db.query(LLMModel).count() > 0:
            print("Models already exist in database. Skipping seed.")
            return

        # Define initial models
        models = [
            LLMModel(
                name="Llama 2 70B",
                model_identifier="llama-2-70b",
                base_url="https://vllm-llama2-70b.azure.com/v1",
                description="Meta Llama 2 70B parameter model - excellent for general tasks",
                status="active",
                max_tokens_limit=4096
            ),
            LLMModel(
                name="Llama 2 13B",
                model_identifier="llama-2-13b",
                base_url="https://vllm-llama2-13b.azure.com/v1",
                description="Meta Llama 2 13B parameter model - faster responses",
                status="active",
                max_tokens_limit=4096
            ),
            LLMModel(
                name="Mistral 7B",
                model_identifier="mistral-7b",
                base_url="https://vllm-mistral-7b.azure.com/v1",
                description="Mistral 7B model - efficient and capable",
                status="active",
                max_tokens_limit=8192
            ),
        ]

        # Add models to database
        for model in models:
            db.add(model)

        db.commit()

        print("=" * 50)
        print(f"✅ Successfully seeded {len(models)} LLM models:")
        print("=" * 50)
        for model in models:
            print(f"  - {model.name} ({model.model_identifier})")
        print("=" * 50)

    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding models: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_models()
