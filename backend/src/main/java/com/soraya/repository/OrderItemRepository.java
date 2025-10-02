package com.soraya.repository;

import com.soraya.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {

    List<OrderItem> findByOrderId(UUID orderId);

    List<OrderItem> findByProductId(UUID productId);

    @Query("SELECT oi FROM OrderItem oi JOIN oi.order o WHERE o.user.id = :userId ORDER BY o.createdAt DESC")
    List<OrderItem> findByUserId(@Param("userId") UUID userId);

    @Query("SELECT oi FROM OrderItem oi JOIN oi.order o WHERE o.createdAt >= :startDate")
    List<OrderItem> findRecentOrderItems(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT oi.product.id, SUM(oi.quantity) FROM OrderItem oi JOIN oi.order o WHERE o.status = 'PAID' AND o.createdAt >= :startDate GROUP BY oi.product.id ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> findTopSellingProducts(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT SUM(oi.quantity) FROM OrderItem oi JOIN oi.order o WHERE oi.product.id = :productId AND o.status = 'PAID'")
    Long getTotalSoldQuantity(@Param("productId") UUID productId);

    @Query("SELECT COUNT(DISTINCT oi.product.id) FROM OrderItem oi JOIN oi.order o WHERE o.user.id = :userId")
    long countDistinctProductsByUser(@Param("userId") UUID userId);
}