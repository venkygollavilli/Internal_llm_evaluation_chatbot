import sys
from pathlib import Path

# Add backend root to PYTHONPATH
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.llm_model import LLMModel


# ---- MODELS TO SEED ----
# These are EXAMPLE placeholders.
# Real base_url / identifiers will be updated later
# when Azure + vLLM details are provided.
MODELS_TO_SEED = [
    {
        "name": "Llama-3-8B",
        "model_identifier": "meta-llama/llama-3-8b",
        "base_url": "http://localhost:8000/v1",
        "description": "LLaMA 3 8B model via vLLM",
        "status": "active",
        "max_tokens_limit": 4096,
    },
    {
        "name": "Mistral-7B",
        "model_identifier": "mistralai/mistral-7b",
        "base_url": "http://localhost:8000/v1",
        "description": "Mistral 7B model via vLLM",
        "status": "active",
        "max_tokens_limit": 4096,
    },
]


def seed_models():
    db: Session = SessionLocal()

    try:
        print("=== Seeding LLM Models ===")

        for model_data in MODELS_TO_SEED:
            existing_model = (
                db.query(LLMModel)
                .filter(LLMModel.name == model_data["name"])
                .first()
            )

            if existing_model:
                print(f"⚠️  Model already exists: {model_data['name']}")
                continue

            model = LLMModel(**model_data)
            db.add(model)
            print(f"✅ Added model: {model_data['name']}")

        db.commit()
        print("🎉 Model seeding completed")

    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding models: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_models()
