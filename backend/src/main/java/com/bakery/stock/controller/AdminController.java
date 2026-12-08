package com.bakery.stock.controller;

import com.bakery.stock.model.Admin;
import com.bakery.stock.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admins")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private AdminRepository adminRepository;

    private void validateSuperAdminAction(Long requesterId, Admin targetAdmin, String requestedRole) {
        boolean targetIsSuper = targetAdmin != null && "SUPER_ADMIN".equals(targetAdmin.getRole());
        boolean targetWillBeSuper = "SUPER_ADMIN".equals(requestedRole);

        if (targetIsSuper || targetWillBeSuper) {
            if (requesterId == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can perform this action on a SUPER_ADMIN account");
            }
            Admin requester = adminRepository.findById(requesterId).orElse(null);
            if (requester == null || !"SUPER_ADMIN".equals(requester.getRole())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can perform this action on a SUPER_ADMIN account");
            }
        }
    }

    @GetMapping
    public List<Admin> getAllAdmins() {
        return adminRepository.findAll();
    }

    @PostMapping
    public Admin createAdmin(@RequestBody Admin admin, @RequestHeader(value = "Requester-Id", required = false) Long requesterId) {
        if (admin.getRole() == null || admin.getRole().isEmpty()) {
            admin.setRole("ADMIN");
        }
        
        validateSuperAdminAction(requesterId, null, admin.getRole());
        
        return adminRepository.save(admin);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Admin> updateAdmin(@PathVariable Long id, @RequestBody Admin adminDetails, @RequestHeader(value = "Requester-Id", required = false) Long requesterId) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found with id " + id));

        // Ensure only SUPER_ADMIN can modify an existing SUPER_ADMIN or promote someone to SUPER_ADMIN
        validateSuperAdminAction(requesterId, admin, adminDetails.getRole());

        admin.setName(adminDetails.getName());
        admin.setEmail(adminDetails.getEmail());
        if (adminDetails.getPassword() != null && !adminDetails.getPassword().isEmpty()) {
            admin.setPassword(adminDetails.getPassword());
        }
        if (adminDetails.getRole() != null) {
            admin.setRole(adminDetails.getRole());
        }
        
        admin.setClockedIn(adminDetails.getClockedIn());
        admin.setLastLogout(adminDetails.getLastLogout());

        Admin updatedAdmin = adminRepository.save(admin);
        return ResponseEntity.ok(updatedAdmin);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdmin(@PathVariable Long id, @RequestHeader(value = "Requester-Id", required = false) Long requesterId) {
        // Ensure only SUPER_ADMIN can delete admins
        validateSuperAdminAction(requesterId, null, "SUPER_ADMIN");

        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found with id " + id));
        adminRepository.delete(admin);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/login")
    public ResponseEntity<Admin> login(@RequestBody Admin loginRequest) {
        Admin admin = adminRepository.findByEmailAndPassword(loginRequest.getEmail(), loginRequest.getPassword())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));
        return ResponseEntity.ok(admin);
    }
}
