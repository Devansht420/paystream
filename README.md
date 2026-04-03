# PayStream — Distributed Payment Processing System

A production-inspired, event-driven payment processing platform built with a polyglot microservices architecture. Simulates how fintech companies like Razorpay and Stripe handle high-throughput transactions with async processing, fraud detection, and fault tolerance.

---

## Architecture

```
[React UI] → [FastAPI Gateway] → [Kafka] → [Spring Boot Processor] → [MySQL]
                    ↕                              ↓
                 [Redis]          [Kafka] → [FastAPI Notification Service]
                                                   ↓
                                                [Redis] ← [React polls status]
```

---

## Tech Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React + Vite | Payment UI and live dashboard |
| API Gateway | FastAPI (Python) | Payment intake, idempotency, rate limiting |
| Event Bus | Apache Kafka | Async decoupled event streaming |
| Cache / State | Redis | Idempotency keys, rate limiting, status cache |
| Processor | Spring Boot (Java) | Fraud detection, transaction persistence |
| Database | MySQL | ACID-compliant transaction ledger |
| Containers | Docker + Compose | Full local orchestration |

---

## Services

| Service | Port | Description |
|---|---|---|
| payment-gateway | 8000 | Accepts payments, publishes to Kafka |
| notification-service | 8001 | Consumes results, updates Redis |
| transaction-processor | 8080 | Processes payments, writes to MySQL |
| frontend | 3000 | React dashboard |
| Kafka | 9092 | Event broker |
| Redis | 6379 | In-memory store |
| MySQL | 3306 | Relational DB |

---

## Key Features

- **Idempotency** — duplicate payment requests return cached responses, no double charges
- **Rate Limiting** — max 5 payments per minute per user enforced via Redis atomic counters
- **Fraud Detection** — flags transactions over ₹1,00,000 or users exceeding velocity threshold
- **Async Processing** — gateway returns immediately, processing happens via Kafka pipeline
- **Fault Tolerance** — Kafka retains events if processor is down; replays on restart
- **Separate Docker Networks** — `api-net` for services, `db-net` for infrastructure isolation

---

## Running the Project

### Prerequisites
- Docker + Docker Compose installed
- Ports 3000, 8000, 8001, 8080, 9092, 6379, 3306 free

### Start everything

```bash
git clone https://github.com/YOUR_USERNAME/paystream.git
cd paystream
docker-compose up --build
```

First run takes 3–5 minutes (Maven downloads dependencies, images pull).

### Access

| Interface | URL |
|---|---|
| React Frontend | http://localhost:3000 |
| Gateway API Docs | http://localhost:8000/docs |
| Processor Health | http://localhost:8080/api/v1/health |
| Stats API | http://localhost:8080/api/v1/stats |

### Stop

```bash
docker-compose down
docker-compose down -v   # also removes MySQL volume
```

---

## API Reference

### POST /api/v1/payments
Initiate a payment.

```json
{
  "idempotency_key": "uuid-here",
  "sender_id": "user_001",
  "receiver_id": "user_002",
  "amount": 5000,
  "currency": "INR",
  "note": "Rent"
}
```

Response:
```json
{
  "payment_id": "uuid",
  "status": "PROCESSING",
  "message": "Payment is being processed."
}
```

### GET /api/v1/payments/{payment_id}
Poll for payment status. Returns `PROCESSING`, `SUCCESS`, `FAILED`, or `FLAGGED`.

### GET /api/v1/stats (port 8080)
Returns aggregate transaction stats: total volume, success/failed/flagged counts.

---

## Fraud Detection Rules

| Rule | Threshold | Result |
|---|---|---|
| High value | Amount > ₹1,00,000 | FLAGGED |
| Velocity | > 5 payments/min from same sender | FLAGGED |

---

## Running Without Docker (Development)

### 1. Start infrastructure manually
```bash
# Kafka (via Confluent or local install)
# Redis
redis-server

# MySQL — create database
mysql -u root -p -e "CREATE DATABASE paystream;"
```

### 2. Payment Gateway
```bash
cd payment-gateway
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Notification Service
```bash
cd notification-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

### 4. Transaction Processor
```bash
cd transaction-processor
./mvnw spring-boot:run
```

### 5. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
paystream/
├── docker-compose.yml
├── payment-gateway/          # FastAPI — Port 8000
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── routes/payments.py
│       ├── services/
│       │   ├── redis_service.py
│       │   └── kafka_producer.py
│       └── models/payment.py
├── notification-service/     # FastAPI — Port 8001
│   └── app/
│       ├── main.py
│       └── services/
│           ├── kafka_consumer.py
│           └── redis_service.py
├── transaction-processor/    # Spring Boot — Port 8080
│   └── src/main/java/com/paystream/
│       ├── consumer/PaymentConsumer.java
│       ├── service/PaymentService.java
│       ├── producer/PaymentResultProducer.java
│       ├── model/Transaction.java
│       ├── repository/TransactionRepository.java
│       └── config/StatsController.java
└── frontend/                 # React + Vite — Port 3000
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── PaymentForm.jsx
        │   ├── PaymentStatus.jsx
        │   └── Dashboard.jsx
        └── services/api.js
```

--- 

## Architecture Trade-offs & Production Considerations

### Current: Direct DB Write → Kafka Publish
PayStream's transaction processor writes to MySQL then publishes the result 
to Kafka as two separate operations. This works correctly under normal 
conditions but has a failure window — if the service crashes after the MySQL 
commit but before the Kafka publish, the payment is persisted as SUCCESS in 
the database but the notification service never receives the result. Redis 
remains PROCESSING indefinitely while the user has been charged.

### Production: The Outbox Pattern
In a production payment system this would be solved with the Outbox Pattern. 
The DB write and the Kafka event are committed atomically in a single MySQL 
transaction — one row to `transactions`, one row to an `outbox` table. A 
separate relay process polls the outbox and publishes to Kafka, marking rows 
as sent only after confirmed delivery. A crash at any point leaves the outbox 
row intact — the relay replays it on restart. MySQL remains the single source 
of truth. Split state between Redis and MySQL becomes impossible by design.

This is the approach used by Stripe, Razorpay, and most production fintech 
systems operating at scale. PayStream deliberately uses the simpler model to 
keep the architecture readable — the trade-off is intentional.
