package com.bakery.stock.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String senderEmail;
    private String receiverEmail;
    
    @Column(columnDefinition = "TEXT")
    private String content;

    private String attachmentName;
    private String attachmentType;
    
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] attachmentData;

    private LocalDateTime timestamp;
}
