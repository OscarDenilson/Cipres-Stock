package com.bakery.stock.controller;

import com.bakery.stock.model.Ticket;
import com.bakery.stock.model.Product;
import com.bakery.stock.repository.TicketRepository;
import com.bakery.stock.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "*")
public class TicketController {

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<Ticket> getAllTickets() {
        try {
            return ticketRepository.findAll();
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @PostMapping
    @Transactional
    public Ticket createTicket(@RequestBody Ticket ticket) {
        if (ticket.getIssueDate() == null) {
            ticket.setIssueDate(LocalDateTime.now());
        }
        if (ticket.getItems() != null) {
            ticket.getItems().forEach(item -> {
                item.setTicket(ticket);
                
                // Deduct stock
                if (item.getProduct() != null && item.getProduct().getId() != null) {
                    Product product = productRepository.findById(item.getProduct().getId())
                            .orElseThrow(() -> new RuntimeException("Product not found with id: " + item.getProduct().getId()));
                    
                    if (product.getStockQuantity() < item.getQuantity()) {
                        throw new RuntimeException("Not enough stock for product: " + product.getName());
                    }
                    
                    product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
                    productRepository.save(product);
                }
            });
        }
        return ticketRepository.save(ticket);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getTicketById(@PathVariable Long id) {
        return ticketRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
