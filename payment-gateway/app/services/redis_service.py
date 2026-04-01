import redis.asyncio as redis
import json
from app.config import settings

client = redis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, db=settings.REDIS_DB, decode_responses=True)

async def check_idempotency(key: str) -> dict | None:
    val = await client.get(f"idem:{key}")
    return json.loads(val) if val else None

async def store_idempotency(key: str, response: dict):
    await client.setex(f"idem:{key}", settings.IDEMPOTENCY_TTL, json.dumps(response))

async def is_rate_limited(user_id: str) -> bool:
    key = f"rate:{user_id}"
    count = await client.incr(key)
    if count == 1:
        await client.expire(key, settings.RATE_LIMIT_WINDOW)
    return count > settings.RATE_LIMIT_MAX

async def cache_payment_status(payment_id: str, data: dict):
    await client.setex(f"status:{payment_id}", 3600, json.dumps(data))

async def get_payment_status(payment_id: str) -> dict | None:
    val = await client.get(f"status:{payment_id}")
    return json.loads(val) if val else None
