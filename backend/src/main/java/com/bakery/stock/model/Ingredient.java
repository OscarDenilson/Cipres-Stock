package com.bakery.stock.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@Table(name = "ingredients")
public class Ingredient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Double stockQuantity;
    private String unitOfMeasure; // e.g., kg, L, units
    private Double unitCost = 0.0;

    @Column(columnDefinition = "LONGTEXT")
    private String picture;

    @ManyToOne
    @JoinColumn(name = "supplier_id")
    private Supplier supplier;

    public Ingredient() {}

    public Ingredient(String name, Double stockQuantity, String unitOfMeasure) {
        this.name = name;
        this.stockQuantity = stockQuantity;
        this.unitOfMeasure = unitOfMeasure;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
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
    public Supplier getSupplier() { return supplier; }
    public void setSupplier(Supplier supplier) { this.supplier = supplier; }
}
