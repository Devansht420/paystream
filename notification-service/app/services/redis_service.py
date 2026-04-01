import redis.asyncio as redis
import json
from app.config import settings

client = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, db=settings.REDIS_DB, decode_responses=True)

async def update_payment_status(payment_id: str, data: dict):
    await client.setex(f"status:{payment_id}", 3600, json.dumps(data))
