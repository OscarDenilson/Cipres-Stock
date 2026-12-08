package com.bakery.stock.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.bakery.stock.model.Supplier;
import com.bakery.stock.repository.SupplierRepository;
import java.util.List;

@RestController
@RequestMapping("/api/suppliers")
@CrossOrigin(origins = "*")
public class SupplierController {

    @Autowired
    private SupplierRepository supplierRepository;

    @GetMapping
    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    @PostMapping
    public Supplier createSupplier(@RequestBody Supplier supplier) {
        return supplierRepository.save(supplier);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Supplier> updateSupplier(@PathVariable Long id, @RequestBody Supplier details) {
        return supplierRepository.findById(id).map(supplier -> {
            supplier.setName(details.getName());
            supplier.setContactEmail(details.getContactEmail());
            supplier.setContactPhone(details.getContactPhone());
            supplier.setAddress(details.getAddress());
            supplier.setClockedIn(details.getClockedIn());
            supplier.setLastLogout(details.getLastLogout());
            return ResponseEntity.ok(supplierRepository.save(supplier));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSupplier(@PathVariable Long id) {
        if(supplierRepository.existsById(id)) {
            supplierRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
