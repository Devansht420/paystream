from aiokafka import AIOKafkaProducer
import json
from app.config import settings

producer: AIOKafkaProducer = None

async def start_producer():
    global producer
    producer = AIOKafkaProducer(
        bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
        value_serializer=lambda v: json.dumps(v).encode("utf-8")
    )
    await producer.start()

async def stop_producer():
    global producer
    if producer:
        await producer.stop()

async def publish_payment(event: dict):
    await producer.send_and_wait("payment.initiated", event)
