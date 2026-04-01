from aiokafka import AIOKafkaConsumer
import json
from app.config import settings
from app.services.redis_service import update_payment_status

async def consume_results():
    consumer = AIOKafkaConsumer(
        "payment.result",
        bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
        group_id=settings.KAFKA_GROUP_ID,
        value_deserializer=lambda v: json.loads(v.decode("utf-8")),
        auto_offset_reset="earliest"
    )
    await consumer.start()
    try:
        async for msg in consumer:
            data = msg.value
            await update_payment_status(data["payment_id"], data)
    finally:
        await consumer.stop()
