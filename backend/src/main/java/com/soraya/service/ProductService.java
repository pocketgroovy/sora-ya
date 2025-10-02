package com.soraya.service;

import com.soraya.model.Product;
import com.soraya.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Component
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public Page<Product> getAllProducts(PageRequest pageRequest) {
        return productRepository.findByIsActiveTrue(pageRequest);
    }

    public List<Product> getAllActiveProducts() {
        return productRepository.findByIsActiveTrueOrderByCreatedAtDesc();
    }

    public Product getProductById(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
    }

    public Product getProductBySku(String sku) {
        return productRepository.findBySku(sku)
                .orElseThrow(() -> new RuntimeException("Product not found with SKU: " + sku));
    }

    public Page<Product> getProductsByCategory(Product.Category category, PageRequest pageRequest) {
        return productRepository.findByCategoryAndIsActiveTrue(category, pageRequest);
    }

    public List<Product> getProductsByCategory(Product.Category category) {
        return productRepository.findByCategoryAndIsActiveTrue(category);
    }

    public List<Product> searchProducts(String searchTerm) {
        return productRepository.searchProducts(searchTerm);
    }

    public List<Product> getAvailableProducts() {
        return productRepository.findAvailableProducts();
    }

    public List<Product> getLowStockProducts(Integer threshold) {
        return productRepository.findLowStockProducts(threshold != null ? threshold : 10);
    }

    public List<Product> getProductsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return productRepository.findByPriceRange(minPrice, maxPrice);
    }

    public Product createProduct(Product product) {
        if (productRepository.existsBySku(product.getSku())) {
            throw new RuntimeException("Product with SKU " + product.getSku() + " already exists");
        }
        return productRepository.save(product);
    }

    public Product updateProduct(UUID id, Product productUpdate) {
        Product existingProduct = getProductById(id);

        // Update only non-null fields
        if (productUpdate.getName() != null) {
            existingProduct.setName(productUpdate.getName());
        }
        if (productUpdate.getDescription() != null) {
            existingProduct.setDescription(productUpdate.getDescription());
        }
        if (productUpdate.getPrice() != null) {
            existingProduct.setPrice(productUpdate.getPrice());
        }
        if (productUpdate.getCurrency() != null) {
            existingProduct.setCurrency(productUpdate.getCurrency());
        }
        if (productUpdate.getCategory() != null) {
            existingProduct.setCategory(productUpdate.getCategory());
        }
        if (productUpdate.getInventoryCount() != null) {
            existingProduct.setInventoryCount(productUpdate.getInventoryCount());
        }
        if (productUpdate.getIsActive() != null) {
            existingProduct.setIsActive(productUpdate.getIsActive());
        }
        if (productUpdate.getImageUrl() != null) {
            existingProduct.setImageUrl(productUpdate.getImageUrl());
        }

        return productRepository.save(existingProduct);
    }

    public Product updateInventory(UUID id, Integer newInventoryCount) {
        Product product = getProductById(id);
        product.setInventoryCount(newInventoryCount);
        return productRepository.save(product);
    }

    public Product decrementInventory(UUID id, Integer quantity) {
        Product product = getProductById(id);

        if (product.getInventoryCount() < quantity) {
            throw new RuntimeException("Insufficient inventory for product: " + product.getSku());
        }

        product.setInventoryCount(product.getInventoryCount() - quantity);
        return productRepository.save(product);
    }

    public void deleteProduct(UUID id) {
        Product product = getProductById(id);
        product.setIsActive(false); // Soft delete
        productRepository.save(product);
    }

    public long getCategoryProductCount(Product.Category category) {
        return productRepository.countByCategoryAndIsActiveTrue(category);
    }

    public boolean skuExists(String sku) {
        return productRepository.existsBySku(sku);
    }

    public boolean isProductAvailable(UUID id, Integer requestedQuantity) {
        Product product = getProductById(id);
        return product.getIsActive() && product.getInventoryCount() >= requestedQuantity;
    }
}