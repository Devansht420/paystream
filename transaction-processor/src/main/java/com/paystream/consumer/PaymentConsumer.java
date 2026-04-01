package com.paystream.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.paystream.model.Transaction;
import com.paystream.producer.PaymentResultProducer;
import com.paystream.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class PaymentConsumer {

    private final PaymentService paymentService;
    private final PaymentResultProducer resultProducer;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "payment.initiated", groupId = "processor-group")
    public void consume(String message, @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        try {
            Map<String, Object> event = objectMapper.readValue(message, Map.class);
            Transaction txn = paymentService.processPayment(event);
            resultProducer.publishResult(txn);
        } catch (Exception e) {
            System.err.println("Failed to process payment event: " + e.getMessage());
        }
    }
}
