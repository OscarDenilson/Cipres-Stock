package com.bakery.stock.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "recipes")
public class Recipe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(columnDefinition = "LONGTEXT")
    private String instructions;

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("recipe")
    private List<RecipeIngredient> recipeIngredients = new ArrayList<>();

    public Recipe() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
    public List<RecipeIngredient> getRecipeIngredients() { return recipeIngredients; }
    
    public void addRecipeIngredient(RecipeIngredient ri) {
        recipeIngredients.add(ri);
        ri.setRecipe(this);
    }
    
    public void removeRecipeIngredient(RecipeIngredient ri) {
        recipeIngredients.remove(ri);
        ri.setRecipe(null);
    }
    
    public void setRecipeIngredients(List<RecipeIngredient> ingredients) {
        this.recipeIngredients.clear();
        if(ingredients != null) {
            for(RecipeIngredient ri : ingredients) {
                addRecipeIngredient(ri);
            }
        }
    }
}
