package com.bakery.stock.repository;

import com.bakery.stock.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findBySenderEmailOrReceiverEmailOrderByTimestampAsc(String senderEmail, String receiverEmail);
}
