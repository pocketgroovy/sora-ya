package com.soraya.controller;

import com.soraya.model.Product;
import com.soraya.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<Page<Product>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Product> products = productService.getAllProducts(pageRequest);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Product>> getAllProductsList() {
        List<Product> products = productService.getAllActiveProducts();
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{sku}")
    public ResponseEntity<Product> getProductBySku(@PathVariable String sku) {
        try {
            Product product = productService.getProductBySku(sku);
            return ResponseEntity.ok(product);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<Page<Product>> getProductsByCategory(
            @PathVariable Product.Category category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Product> products = productService.getProductsByCategory(category, pageRequest);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/category/{category}/all")
    public ResponseEntity<List<Product>> getProductsByCategoryList(@PathVariable Product.Category category) {
        List<Product> products = productService.getProductsByCategory(category);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(@RequestParam("q") String searchTerm) {
        List<Product> products = productService.searchProducts(searchTerm);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/available")
    public ResponseEntity<List<Product>> getAvailableProducts() {
        List<Product> products = productService.getAvailableProducts();
        return ResponseEntity.ok(products);
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<Product>> getLowStockProducts(@RequestParam(defaultValue = "10") Integer threshold) {
        List<Product> products = productService.getLowStockProducts(threshold);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/price-range")
    public ResponseEntity<List<Product>> getProductsByPriceRange(
            @RequestParam BigDecimal minPrice,
            @RequestParam BigDecimal maxPrice) {
        List<Product> products = productService.getProductsByPriceRange(minPrice, maxPrice);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/check-availability/{id}")
    public ResponseEntity<AvailabilityResponse> checkProductAvailability(
            @PathVariable UUID id,
            @RequestParam Integer quantity) {
        try {
            boolean available = productService.isProductAvailable(id, quantity);
            return ResponseEntity.ok(new AvailabilityResponse(available, quantity));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats/category/{category}")
    public ResponseEntity<CategoryStats> getCategoryStats(@PathVariable Product.Category category) {
        CategoryStats stats = new CategoryStats(
                category.name(),
                productService.getCategoryProductCount(category)
        );
        return ResponseEntity.ok(stats);
    }

    // DTO classes
    public static class AvailabilityResponse {
        private final boolean available;
        private final Integer requestedQuantity;

        public AvailabilityResponse(boolean available, Integer requestedQuantity) {
            this.available = available;
            this.requestedQuantity = requestedQuantity;
        }

        public boolean isAvailable() { return available; }
        public Integer getRequestedQuantity() { return requestedQuantity; }
    }

    public static class CategoryStats {
        private final String category;
        private final long productCount;

        public CategoryStats(String category, long productCount) {
            this.category = category;
            this.productCount = productCount;
        }

        public String getCategory() { return category; }
        public long getProductCount() { return productCount; }
    }
}