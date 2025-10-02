package com.soraya.repository;

import com.soraya.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {

    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Page<Order> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    List<Order> findByStatusOrderByCreatedAtDesc(Order.Status status);

    Page<Order> findByStatusOrderByCreatedAtDesc(Order.Status status, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE o.createdAt >= :startDate ORDER BY o.createdAt DESC")
    List<Order> findRecentOrders(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT o FROM Order o WHERE o.status = :status AND o.createdAt < :cutoffDate")
    List<Order> findStaleOrders(@Param("status") Order.Status status,
                               @Param("cutoffDate") LocalDateTime cutoffDate);

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status = 'PAID' AND o.createdAt >= :startDate")
    BigDecimal calculateRevenueAfter(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :startDate")
    long countOrdersAfter(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    long countByStatus(@Param("status") Order.Status status);

    @Query("SELECT o.status, COUNT(o) FROM Order o WHERE o.createdAt >= :startDate GROUP BY o.status")
    List<Object[]> getOrderStatusStatistics(@Param("startDate") LocalDateTime startDate);

    boolean existsByOrderNumber(String orderNumber);
}