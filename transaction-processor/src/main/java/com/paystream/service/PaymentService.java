package com.paystream.service;

import com.paystream.model.Transaction;
import com.paystream.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final TransactionRepository transactionRepository;

    @Value("${paystream.fraud.max-amount}")
    private double maxAmount;

    @Value("${paystream.fraud.velocity-limit}")
    private int velocityLimit;

    public Transaction processPayment(Map<String, Object> event) {
        Transaction txn = new Transaction();
        txn.setPaymentId((String) event.get("payment_id"));
        txn.setSenderId((String) event.get("sender_id"));
        txn.setReceiverId((String) event.get("receiver_id"));
        txn.setAmount(((Number) event.get("amount")).doubleValue());
        txn.setCurrency((String) event.get("currency"));
        txn.setNote((String) event.get("note"));

        Transaction.TransactionStatus status = determineStatus(txn);
        txn.setStatus(status);

        return transactionRepository.save(txn);
    }

    private Transaction.TransactionStatus determineStatus(Transaction txn) {
        if (txn.getAmount() > maxAmount) {
            return Transaction.TransactionStatus.FLAGGED;
        }

        long recentCount = transactionRepository.countBySenderIdAndCreatedAtAfter(
            txn.getSenderId(),
            LocalDateTime.now().minusMinutes(1)
        );

        if (recentCount >= velocityLimit) {
            return Transaction.TransactionStatus.FLAGGED;
        }

        return Transaction.TransactionStatus.SUCCESS;
    }

    public Map<String, Object> getStats() {
        return Map.of(
            "total_volume", transactionRepository.getTotalVolume(),
            "success_count", transactionRepository.countByStatus(Transaction.TransactionStatus.SUCCESS),
            "failed_count", transactionRepository.countByStatus(Transaction.TransactionStatus.FAILED),
            "flagged_count", transactionRepository.countByStatus(Transaction.TransactionStatus.FLAGGED)
        );
    }
}
