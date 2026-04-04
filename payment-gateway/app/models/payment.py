from pydantic import BaseModel # pyright: ignore[reportMissingImports]
from typing import Optional
from enum import Enum

class PaymentStatus(str, Enum):
    PROCESSING = "PROCESSING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    FLAGGED = "FLAGGED"

class PaymentRequest(BaseModel):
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