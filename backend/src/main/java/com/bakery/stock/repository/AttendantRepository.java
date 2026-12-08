package com.bakery.stock.repository;

import com.bakery.stock.model.Attendant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AttendantRepository extends JpaRepository<Attendant, Long> {
    Optional<Attendant> findByEmail(String email);
}
