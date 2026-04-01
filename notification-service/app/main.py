import asyncio
from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.services.kafka_consumer import consume_results

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(consume_results())
    yield
    task.cancel()

app = FastAPI(title="PayStream Notification Service", lifespan=lifespan)

@app.get("/health")
async def health():
    return {"status": "ok"}
