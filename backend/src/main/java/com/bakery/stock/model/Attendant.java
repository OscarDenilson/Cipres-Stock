package com.bakery.stock.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "attendants")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Attendant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    
    @Column(unique = true)
    private String email;
    
    private String schedule;
    private String terminalNumber;

    private Boolean clockedIn;
    private java.time.LocalDateTime lastLogout;
}
