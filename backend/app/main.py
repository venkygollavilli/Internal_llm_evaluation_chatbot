from fastapi import FastAPI
from app.api import auth,admin, models, sessions,messages,feedback

app = FastAPI(title="Internal LLM Evaluation Chatbot")

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(models.router)
app.include_router(sessions.router)
app.include_router(messages.router)
app.include_router(feedback.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
