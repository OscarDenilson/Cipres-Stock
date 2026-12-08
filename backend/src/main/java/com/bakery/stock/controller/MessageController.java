package com.bakery.stock.controller;

import com.bakery.stock.model.Message;
import com.bakery.stock.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    @Autowired
    private MessageRepository messageRepository;

    @GetMapping
    public List<Message> getMessages(@RequestParam String email) {
        // Return messages where the user is either sender or receiver
        return messageRepository.findBySenderEmailOrReceiverEmailOrderByTimestampAsc(email, email);
    }

    @PostMapping
    public ResponseEntity<Message> sendMessage(
            @RequestParam("senderEmail") String senderEmail,
            @RequestParam("receiverEmail") String receiverEmail,
            @RequestParam("content") String content,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        
        Message message = new Message();
        message.setSenderEmail(senderEmail);
        message.setReceiverEmail(receiverEmail);
        message.setContent(content);
        message.setTimestamp(LocalDateTime.now());
        
        if (file != null && !file.isEmpty()) {
            try {
                message.setAttachmentName(file.getOriginalFilename());
                message.setAttachmentType(file.getContentType());
                message.setAttachmentData(file.getBytes());
            } catch (Exception e) {
                return ResponseEntity.status(500).build();
            }
        }
        
        Message savedMessage = messageRepository.save(message);
        return ResponseEntity.ok(savedMessage);
    }
}
