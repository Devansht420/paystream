from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    KAFKA_BOOTSTRAP_SERVERS: str = "localhost:9092"
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_DB: int = 0
    IDEMPOTENCY_TTL: int = 86400
    RATE_LIMIT_WINDOW: int = 60
    RATE_LIMIT_MAX: int = 5

    class Config:
        env_file = ".env"

settings = Settings()
