package com.soraya.repository;

import com.soraya.model.ConsultationRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConsultationRequestRepository extends JpaRepository<ConsultationRequest, UUID> {

    List<ConsultationRequest> findByStatusOrderByCreatedAtDesc(ConsultationRequest.Status status);

    List<ConsultationRequest> findByServiceTypeAndStatusOrderByCreatedAtDesc(
            ConsultationRequest.ServiceType serviceType, ConsultationRequest.Status status);

    Page<ConsultationRequest> findByStatusOrderByCreatedAtDesc(ConsultationRequest.Status status, Pageable pageable);

    List<ConsultationRequest> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<ConsultationRequest> findByEmailOrderByCreatedAtDesc(String email);

    @Query("SELECT cr FROM ConsultationRequest cr WHERE cr.createdAt >= :startDate ORDER BY cr.createdAt DESC")
    List<ConsultationRequest> findRecentRequests(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT cr FROM ConsultationRequest cr WHERE cr.status = :status AND cr.createdAt < :cutoffDate")
    List<ConsultationRequest> findStaleRequests(@Param("status") ConsultationRequest.Status status,
                                               @Param("cutoffDate") LocalDateTime cutoffDate);

    @Query("SELECT COUNT(cr) FROM ConsultationRequest cr WHERE cr.createdAt >= :startDate")
    long countRequestsAfter(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT COUNT(cr) FROM ConsultationRequest cr WHERE cr.status = :status")
    long countByStatus(@Param("status") ConsultationRequest.Status status);

    @Query("SELECT cr.serviceType, COUNT(cr) FROM ConsultationRequest cr WHERE cr.createdAt >= :startDate GROUP BY cr.serviceType")
    List<Object[]> getServiceTypeStatistics(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT cr.budgetRange, COUNT(cr) FROM ConsultationRequest cr WHERE cr.budgetRange IS NOT NULL AND cr.createdAt >= :startDate GROUP BY cr.budgetRange")
    List<Object[]> getBudgetRangeStatistics(@Param("startDate") LocalDateTime startDate);

    List<ConsultationRequest> findByPreferredLanguageOrderByCreatedAtDesc(ConsultationRequest.Language language);
}