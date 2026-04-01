from pydantic import BaseModel, condecimal
from typing import Optional
from enum import Enum
import uuid

class PaymentStatus(str, Enum):
    PROCESSING = "PROCESSING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    FLAGGED = "FLAGGED"

class PaymentRequest(BaseModel):
    idempotency_key: str = str(uuid.uuid4())
    sender_id: str
    receiver_id: str
    amount: float
    currency: str = "INR"
    note: Optional[str] = None

class PaymentResponse(BaseModel):
    payment_id: str
    status: PaymentStatus
    message: str

class PaymentStatusResponse(BaseModel):
    payment_id: str
    status: PaymentStatus
    sender_id: Optional[str] = None
    receiver_id: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
