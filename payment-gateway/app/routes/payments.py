from fastapi import APIRouter, HTTPException, Header  # pyright: ignore[reportMissingImports]
from app.models.payment import PaymentRequest, PaymentResponse, PaymentStatusResponse, PaymentStatus
from app.services import redis_service, kafka_producer
import uuid

router = APIRouter()

@router.post("/payments", response_model=PaymentResponse)
async def initiate_payment(
    request: PaymentRequest,
    idempotency_key: str = Header(..., alias="Idempotency-Key")
):
    cached = await redis_service.check_idempotency(idempotency_key)
    if cached:
        return PaymentResponse(**cached)

    if await redis_service.is_rate_limited(request.sender_id):
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Max 5 payments per minute.")

    payment_id = str(uuid.uuid4())

    event = {
        "payment_id": payment_id,
        "idempotency_key": idempotency_key,
        "sender_id": request.sender_id,
        "receiver_id": request.receiver_id,
        "amount": request.amount,
        "currency": request.currency,
        "note": request.note,
    }

    await redis_service.cache_payment_status(payment_id, {**event, "status": "PROCESSING"})
    await kafka_producer.publish_payment(event)

    response = {"payment_id": payment_id, "status": PaymentStatus.PROCESSING, "message": "Payment is being processed."}
    await redis_service.store_idempotency(idempotency_key, response)

    return PaymentResponse(**response)

@router.get("/payments/{payment_id}", response_model=PaymentStatusResponse)
async def get_payment(payment_id: str):
    data = await redis_service.get_payment_status(payment_id)
    if not data:
        raise HTTPException(status_code=404, detail="Payment not found.")
    return PaymentStatusResponse(**data)