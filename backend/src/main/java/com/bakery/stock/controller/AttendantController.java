package com.bakery.stock.controller;

import com.bakery.stock.model.Attendant;
import com.bakery.stock.repository.AttendantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendants")
@CrossOrigin(origins = "*")
public class AttendantController {

    @Autowired
    private AttendantRepository attendantRepository;

    @GetMapping
    public List<Attendant> getAllAttendants() {
        return attendantRepository.findAll();
    }

    @PostMapping
    public Attendant createAttendant(@RequestBody Attendant attendant) {
        return attendantRepository.save(attendant);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Attendant> getAttendantById(@PathVariable Long id) {
        return attendantRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Attendant> updateAttendant(@PathVariable Long id, @RequestBody Attendant attendantDetails) {
        return attendantRepository.findById(id)
                .map(attendant -> {
                    attendant.setName(attendantDetails.getName());
                    attendant.setEmail(attendantDetails.getEmail());
                    attendant.setSchedule(attendantDetails.getSchedule());
                    attendant.setTerminalNumber(attendantDetails.getTerminalNumber());
                    attendant.setClockedIn(attendantDetails.getClockedIn());
                    attendant.setLastLogout(attendantDetails.getLastLogout());
                    return ResponseEntity.ok(attendantRepository.save(attendant));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAttendant(@PathVariable Long id) {
        return attendantRepository.findById(id)
                .map(attendant -> {
                    attendantRepository.delete(attendant);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
