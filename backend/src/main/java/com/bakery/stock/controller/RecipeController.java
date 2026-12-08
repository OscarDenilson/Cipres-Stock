package com.bakery.stock.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.bakery.stock.model.Recipe;
import com.bakery.stock.model.RecipeIngredient;
import com.bakery.stock.model.Product;
import com.bakery.stock.model.Ingredient;
import com.bakery.stock.repository.RecipeRepository;
import com.bakery.stock.repository.ProductRepository;
import com.bakery.stock.repository.IngredientRepository;
import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/recipes")
@CrossOrigin(origins = "*")
public class RecipeController {

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private IngredientRepository ingredientRepository;

    @GetMapping
    public List<Recipe> getAllRecipes() {
        return recipeRepository.findAll();
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<Recipe> getRecipeByProduct(@PathVariable Long productId) {
        return recipeRepository.findByProductId(productId)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Recipe> createOrUpdateRecipe(@RequestBody RecipeRequest request) {
        Product product = productRepository.findById(request.getProductId()).orElse(null);
        if (product == null) return ResponseEntity.badRequest().build();

        Recipe recipe = recipeRepository.findByProductId(product.getId()).orElse(new Recipe());
        recipe.setProduct(product);
        recipe.setInstructions(request.getInstructions());

        List<RecipeIngredient> newIngredients = new ArrayList<>();
        if (request.getIngredients() != null) {
            for (RecipeIngredientRequest reqIngredient : request.getIngredients()) {
                Ingredient ingredient = ingredientRepository.findById(reqIngredient.getIngredientId()).orElse(null);
                if (ingredient != null) {
                    RecipeIngredient ri = new RecipeIngredient();
                    ri.setIngredient(ingredient);
                    ri.setRequiredQuantity(reqIngredient.getRequiredQuantity());
                    newIngredients.add(ri);
                }
            }
        }
        recipe.setRecipeIngredients(newIngredients);
        return ResponseEntity.ok(recipeRepository.save(recipe));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecipe(@PathVariable Long id) {
        if(recipeRepository.existsById(id)) {
            recipeRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // DTOs
    public static class RecipeRequest {
        private Long productId;
        private String instructions;
        private List<RecipeIngredientRequest> ingredients;

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public String getInstructions() { return instructions; }
        public void setInstructions(String instructions) { this.instructions = instructions; }
        public List<RecipeIngredientRequest> getIngredients() { return ingredients; }
        public void setIngredients(List<RecipeIngredientRequest> ingredients) { this.ingredients = ingredients; }
    }

    public static class RecipeIngredientRequest {
        private Long ingredientId;
        private Double requiredQuantity;

        public Long getIngredientId() { return ingredientId; }
        public void setIngredientId(Long ingredientId) { this.ingredientId = ingredientId; }
        public Double getRequiredQuantity() { return requiredQuantity; }
        public void setRequiredQuantity(Double requiredQuantity) { this.requiredQuantity = requiredQuantity; }
    }
}
