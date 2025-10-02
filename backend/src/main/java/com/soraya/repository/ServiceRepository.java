package com.soraya.repository;

import com.soraya.model.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ServiceRepository extends JpaRepository<Service, UUID> {

    Optional<Service> findByServiceCode(String serviceCode);

    List<Service> findByIsActiveTrueOrderByDisplayOrderAscCreatedAtDesc();

    List<Service> findByIsFeaturedTrueAndIsActiveTrueOrderByDisplayOrderAsc();

    @Query(value = "SELECT * FROM service s WHERE s.is_active = true AND " +
           "(LOWER(s.name->>'en') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.name->>'ja') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.name->>'nl') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.description->>'en') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.description->>'ja') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.description->>'nl') LIKE LOWER(CONCAT('%', :searchTerm, '%')))",
           nativeQuery = true)
    List<Service> searchServices(@Param("searchTerm") String searchTerm);

    @Query("SELECT s FROM Service s WHERE s.isActive = true AND s.startingPrice IS NOT NULL ORDER BY s.startingPrice ASC")
    List<Service> findServicesWithPricingOrderByPrice();

    boolean existsByServiceCode(String serviceCode);

    long countByIsActiveTrue();

    long countByIsFeaturedTrueAndIsActiveTrue();
}