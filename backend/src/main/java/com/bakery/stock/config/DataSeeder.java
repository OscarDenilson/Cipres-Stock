package com.bakery.stock.config;

import com.bakery.stock.model.Admin;
import com.bakery.stock.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private com.bakery.stock.repository.SupplierRepository supplierRepository;
    
    @Autowired
    private com.bakery.stock.repository.IngredientRepository ingredientRepository;
    
    @Autowired
    private com.bakery.stock.repository.ProductRepository productRepository;
    
    @Autowired
    private com.bakery.stock.repository.RecipeRepository recipeRepository;

    @Override
    public void run(String... args) throws Exception {
        adminRepository.findByEmail("oscar@gmail.com").ifPresentOrElse(
            admin -> {
                if (!"SUPER_ADMIN".equals(admin.getRole())) {
                    admin.setRole("SUPER_ADMIN");
                    adminRepository.save(admin);
                    System.out.println("Promoted 'oscar@gmail.com' to SUPER_ADMIN.");
                }
            },
            () -> {
                Admin admin = new Admin();
                admin.setName("Oscar");
                admin.setEmail("oscar@gmail.com");
                admin.setPassword("1111");
                admin.setRole("SUPER_ADMIN");
                adminRepository.save(admin);
                System.out.println("Default Admin Seeder: Created 'oscar@gmail.com' as SUPER_ADMIN.");
            }
        );

        adminRepository.findByEmail("admin@gmail.com").ifPresentOrElse(
            admin -> {
                if (!"SUPER_ADMIN".equals(admin.getRole())) {
                    admin.setRole("SUPER_ADMIN");
                    adminRepository.save(admin);
                    System.out.println("Promoted 'admin@gmail.com' to SUPER_ADMIN.");
                }
            },
            () -> {
                Admin admin = new Admin();
                admin.setName("System Admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword("1111");
                admin.setRole("SUPER_ADMIN");
                adminRepository.save(admin);
                System.out.println("Default Admin Seeder: Created 'admin@gmail.com' as SUPER_ADMIN.");
            }
        );

        
        if (adminRepository.findByEmail("baker@gmail.com").isEmpty()) {
            Admin baker = new Admin();
            baker.setName("Master Baker");
            baker.setEmail("baker@gmail.com");
            baker.setPassword("1111");
            baker.setRole("BAKER");
            adminRepository.save(baker);
            System.out.println("Default Admin Seeder: Created example baker 'baker@gmail.com'.");
        }

        if (adminRepository.findByEmail("supplier@gmail.com").isEmpty()) {
            Admin supplier = new Admin();
            supplier.setName("Supplier Contact");
            supplier.setEmail("supplier@gmail.com");
            supplier.setPassword("1111");
            supplier.setRole("SUPPLIER");
            adminRepository.save(supplier);
            System.out.println("Default Admin Seeder: Created example supplier 'supplier@gmail.com'.");
        }
        
        if (supplierRepository.count() == 0) {
            com.bakery.stock.model.Supplier s1 = new com.bakery.stock.model.Supplier("Molinos El Paraíso", "ventas@elparaiso.mx", "555-0101", "Calle Harina 123");
            com.bakery.stock.model.Supplier s2 = new com.bakery.stock.model.Supplier("Lácteos Premium", "contacto@lacteos.mx", "555-0202", "Av. Vaca 456");
            supplierRepository.save(s1);
            supplierRepository.save(s2);
            System.out.println("Seeded Suppliers.");
            
            if (ingredientRepository.count() == 0) {
                String imgHarina = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZTZkMiIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNWM0YTNkIj5IYXJpbmE8L3RleHQ+PC9zdmc+";
                String imgAzucar = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2ZkZmRmZCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjODg4Ij5BenVjYXI8L3RleHQ+PC9zdmc+";
                String imgMantequilla = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2ZjZTQ4NCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk2YTAwIj5NYW50ZXF1aWxsYTwvdGV4dD48L3N2Zz4=";

                com.bakery.stock.model.Ingredient i1 = new com.bakery.stock.model.Ingredient("Harina de Trigo", 50.0, "Kg");
                i1.setSupplier(s1);
                i1.setPicture(imgHarina);
                
                com.bakery.stock.model.Ingredient i2 = new com.bakery.stock.model.Ingredient("Azúcar Refinada", 25.0, "Kg");
                i2.setSupplier(s1);
                i2.setPicture(imgAzucar);
                
                com.bakery.stock.model.Ingredient i3 = new com.bakery.stock.model.Ingredient("Mantequilla Sin Sal", 10.0, "Kg");
                i3.setSupplier(s2);
                i3.setPicture(imgMantequilla);
                
                ingredientRepository.save(i1);
                ingredientRepository.save(i2);
                ingredientRepository.save(i3);
                System.out.println("Seeded Ingredients with images.");
                
                if (productRepository.count() == 0) {
                    com.bakery.stock.model.Product p1 = new com.bakery.stock.model.Product();
                    p1.setName("Concha Tradicional");
                    p1.setPrice(new java.math.BigDecimal("15.0"));
                    p1.setStockQuantity(100);
                    productRepository.save(p1);
                    
                    if (recipeRepository.count() == 0) {
                        com.bakery.stock.model.Recipe r1 = new com.bakery.stock.model.Recipe();
                        r1.setProduct(p1);
                        r1.setInstructions("1. Mezclar harina y azúcar.\n2. Amasar con mantequilla.\n3. Hornear a 180°C por 20 minutos.");
                        
                        com.bakery.stock.model.RecipeIngredient ri1 = new com.bakery.stock.model.RecipeIngredient();
                        ri1.setIngredient(i1);
                        ri1.setRequiredQuantity(0.5); 
                        
                        com.bakery.stock.model.RecipeIngredient ri2 = new com.bakery.stock.model.RecipeIngredient();
                        ri2.setIngredient(i2);
                        ri2.setRequiredQuantity(0.1); 

                        r1.addRecipeIngredient(ri1);
                        r1.addRecipeIngredient(ri2);
                        
                        recipeRepository.save(r1);
                        System.out.println("Seeded Products and Recipes.");
                    }
                }
            }
        }
    }
}
