package com.soraya.repository;

import com.soraya.model.Content;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContentRepository extends JpaRepository<Content, UUID> {

    Optional<Content> findByContentKey(String contentKey);

    List<Content> findByIsActiveTrueOrderByContentKeyAsc();

    List<Content> findByContentTypeAndIsActiveTrueOrderByContentKeyAsc(Content.ContentType contentType);

    @Query("SELECT c FROM Content c WHERE c.isActive = true AND c.contentKey LIKE CONCAT(:prefix, '%') ORDER BY c.contentKey ASC")
    List<Content> findByContentKeyPrefix(@Param("prefix") String prefix);

    @Query(value = "SELECT * FROM content c WHERE c.is_active = true AND " +
           "(LOWER(c.content->>'en') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(c.content->>'ja') LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(c.content->>'nl') LIKE LOWER(CONCAT('%', :searchTerm, '%')))",
           nativeQuery = true)
    List<Content> searchContent(@Param("searchTerm") String searchTerm);

    @Query("SELECT c.contentKey FROM Content c WHERE c.isActive = true ORDER BY c.contentKey ASC")
    List<String> findAllActiveContentKeys();

    boolean existsByContentKey(String contentKey);

    long countByIsActiveTrue();

    long countByContentTypeAndIsActiveTrue(Content.ContentType contentType);
}