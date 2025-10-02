package com.soraya.repository;

import com.soraya.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {

    Optional<Product> findBySku(String sku);

    List<Product> findByIsActiveTrueOrderByCreatedAtDesc();

    List<Product> findByCategoryAndIsActiveTrue(Product.Category category);

    Page<Product> findByIsActiveTrue(Pageable pageable);

    Page<Product> findByCategoryAndIsActiveTrue(Product.Category category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.inventoryCount > 0")
    List<Product> findAvailableProducts();

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.inventoryCount <= :threshold")
    List<Product> findLowStockProducts(@Param("threshold") Integer threshold);

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND p.price BETWEEN :minPrice AND :maxPrice")
    List<Product> findByPriceRange(@Param("minPrice") BigDecimal minPrice, @Param("maxPrice") BigDecimal maxPrice);

    @Query(value = "SELECT * FROM product p WHERE p.is_active = true AND " +
           "(LOWER(p.name->>'en') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.name->>'ja') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.name->>'nl') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.description->>'en') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.description->>'ja') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(p.description->>'nl') LIKE LOWER(CONCAT('%', :searchTerm, '%')))",
           nativeQuery = true)
    List<Product> searchProducts(@Param("searchTerm") String searchTerm);

    boolean existsBySku(String sku);

    long countByCategoryAndIsActiveTrue(Product.Category category);
}