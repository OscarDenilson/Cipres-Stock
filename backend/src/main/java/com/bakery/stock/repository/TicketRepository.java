package com.bakery.stock.repository;

import com.bakery.stock.model.Ticket;
import com.bakery.stock.model.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByClient(Client client);
}
