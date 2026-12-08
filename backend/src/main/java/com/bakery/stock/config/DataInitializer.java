package com.bakery.stock.config;

import com.bakery.stock.model.Client;
import com.bakery.stock.model.Product;
import com.bakery.stock.repository.ClientRepository;
import com.bakery.stock.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initDatabase(ClientRepository clientRepository, ProductRepository productRepository) {
        return args -> {
            if (clientRepository.count() == 0) {
                clientRepository.save(new Client(null, "John Doe", "john@example.com", "555-1234"));
                clientRepository.save(new Client(null, "Maria Garcia", "maria@example.com", "555-5678"));
                clientRepository.save(new Client(null, "Acme Bakery", "orders@acmebakery.com", "555-9999"));
                System.out.println("Test clients seeded.");
            }

            if (productRepository.count() == 0) {
                productRepository.save(new Product(null, "Baguette", "Fresh traditional French baguette", new BigDecimal("2.50"), 50, null));
                productRepository.save(new Product(null, "Croissant", "Butter croissant", new BigDecimal("1.75"), 100, null));
                productRepository.save(new Product(null, "Sourdough", "Artisan sourdough loaf", new BigDecimal("4.00"), 30, null));
                productRepository.save(new Product(null, "Whole Wheat Flour (1kg)", "Baking supply", new BigDecimal("1.20"), 200, null));
                System.out.println("Test products seeded.");
            }
        };
    }
}
