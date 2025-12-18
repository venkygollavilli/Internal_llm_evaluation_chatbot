from fastapi import FastAPI
from app.api import auth,models


app = FastAPI(title="Internal LLM Evaluation Chatbot")
app.include_router(auth.router)
app.include_router(models.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}
