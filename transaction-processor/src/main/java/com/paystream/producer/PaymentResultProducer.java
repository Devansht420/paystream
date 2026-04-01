package com.paystream.producer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paystream.model.Transaction;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class PaymentResultProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public void publishResult(Transaction txn) {
        try {
            Map<String, Object> result = Map.of(
                "payment_id", txn.getPaymentId(),
                "sender_id", txn.getSenderId(),
                "receiver_id", txn.getReceiverId(),
                "amount", txn.getAmount(),
                "currency", txn.getCurrency(),
                "status", txn.getStatus().name(),
                "created_at", txn.getCreatedAt().toString()
            );
            kafkaTemplate.send("payment.result", txn.getPaymentId(), objectMapper.writeValueAsString(result));
        } catch (Exception e) {
            throw new RuntimeException("Failed to publish payment result", e);
        }
    }
}
