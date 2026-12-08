package com.bakery.stock.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.bakery.stock.model.Ingredient;
import com.bakery.stock.model.Supplier;
import com.bakery.stock.repository.IngredientRepository;
import com.bakery.stock.repository.SupplierRepository;
import java.util.List;

@RestController
@RequestMapping("/api/ingredients")
@CrossOrigin(origins = "*")
public class IngredientController {

    @Autowired
    private IngredientRepository ingredientRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @GetMapping
    public List<Ingredient> getAllIngredients() {
        return ingredientRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Ingredient> createIngredient(@RequestBody IngredientRequest request) {
        Ingredient ingredient = new Ingredient();
        ingredient.setName(request.getName());
        ingredient.setStockQuantity(request.getStockQuantity());
        ingredient.setUnitOfMeasure(request.getUnitOfMeasure());
        ingredient.setUnitCost(request.getUnitCost());
        ingredient.setPicture(request.getPicture());
        if(request.getSupplierId() != null) {
            Supplier supplier = supplierRepository.findById(request.getSupplierId()).orElse(null);
            ingredient.setSupplier(supplier);
        }
        return ResponseEntity.ok(ingredientRepository.save(ingredient));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Ingredient> updateIngredient(@PathVariable Long id, @RequestBody IngredientRequest request) {
        return ingredientRepository.findById(id).map(ingredient -> {
            ingredient.setName(request.getName());
            ingredient.setStockQuantity(request.getStockQuantity());
            ingredient.setUnitOfMeasure(request.getUnitOfMeasure());
            ingredient.setUnitCost(request.getUnitCost());
            ingredient.setPicture(request.getPicture());
            if(request.getSupplierId() != null) {
                Supplier supplier = supplierRepository.findById(request.getSupplierId()).orElse(null);
                ingredient.setSupplier(supplier);
            } else {
                ingredient.setSupplier(null);
            }
            return ResponseEntity.ok(ingredientRepository.save(ingredient));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIngredient(@PathVariable Long id) {
        if(ingredientRepository.existsById(id)) {
            ingredientRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Helper DTO for mapping
    public static class IngredientRequest {
        private String name;
        private Double stockQuantity;
        private String unitOfMeasure;
        private Double unitCost;
        private String picture;
        private Long supplierId;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Double stockQuantity) { this.stockQuantity = stockQuantity; }
        public String getUnitOfMeasure() { return unitOfMeasure; }
        public void setUnitOfMeasure(String unitOfMeasure) { this.unitOfMeasure = unitOfMeasure; }
        public Double getUnitCost() { return unitCost; }
        public void setUnitCost(Double unitCost) { this.unitCost = unitCost; }
        public String getPicture() { return picture; }
        public void setPicture(String picture) { this.picture = picture; }
        public Long getSupplierId() { return supplierId; }
        public void setSupplierId(Long supplierId) { this.supplierId = supplierId; }
    }
}
