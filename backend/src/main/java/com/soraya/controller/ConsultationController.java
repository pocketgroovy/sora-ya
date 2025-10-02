package com.soraya.controller;

import com.soraya.model.ConsultationRequest;
import com.soraya.service.ConsultationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/consultations")
@CrossOrigin(origins = "*")
@Validated
public class ConsultationController {

    @Autowired
    private ConsultationService consultationService;

    @PostMapping
    public ResponseEntity<ConsultationRequest> createConsultationRequest(
            @Valid @RequestBody ConsultationRequest request) {
        try {
            ConsultationRequest createdRequest = consultationService.createConsultationRequest(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdRequest);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<ConsultationRequest>> getAllConsultationRequests() {
        List<ConsultationRequest> requests = consultationService.getAllConsultationRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConsultationRequest> getConsultationRequestById(@PathVariable UUID id) {
        try {
            ConsultationRequest request = consultationService.getConsultationRequestById(id);
            return ResponseEntity.ok(request);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<ConsultationRequest>> getConsultationRequestsByStatus(
            @PathVariable ConsultationRequest.Status status) {
        List<ConsultationRequest> requests = consultationService.getConsultationRequestsByStatus(status);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/status/{status}/paged")
    public ResponseEntity<Page<ConsultationRequest>> getConsultationRequestsByStatusPaged(
            @PathVariable ConsultationRequest.Status status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<ConsultationRequest> requests = consultationService.getConsultationRequestsByStatus(status, pageRequest);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ConsultationRequest>> getConsultationRequestsByUser(@PathVariable UUID userId) {
        List<ConsultationRequest> requests = consultationService.getConsultationRequestsByUser(userId);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<List<ConsultationRequest>> getConsultationRequestsByEmail(@PathVariable String email) {
        List<ConsultationRequest> requests = consultationService.getConsultationRequestsByEmail(email);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/service-type/{serviceType}/status/{status}")
    public ResponseEntity<List<ConsultationRequest>> getConsultationRequestsByServiceTypeAndStatus(
            @PathVariable ConsultationRequest.ServiceType serviceType,
            @PathVariable ConsultationRequest.Status status) {
        List<ConsultationRequest> requests = consultationService.getConsultationRequestsByServiceType(serviceType, status);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/recent")
    public ResponseEntity<List<ConsultationRequest>> getRecentConsultationRequests(
            @RequestParam(defaultValue = "30") int days) {
        List<ConsultationRequest> requests = consultationService.getRecentConsultationRequests(days);
        return ResponseEntity.ok(requests);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ConsultationRequest> updateConsultationRequestStatus(
            @PathVariable UUID id,
            @RequestBody StatusUpdateRequest statusUpdate) {
        try {
            ConsultationRequest updatedRequest = consultationService.updateConsultationRequestStatus(
                    id, statusUpdate.getStatus());
            return ResponseEntity.ok(updatedRequest);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ConsultationRequest> updateConsultationRequest(
            @PathVariable UUID id,
            @RequestBody ConsultationRequest requestUpdate) {
        try {
            ConsultationRequest updatedRequest = consultationService.updateConsultationRequest(id, requestUpdate);
            return ResponseEntity.ok(updatedRequest);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteConsultationRequest(@PathVariable UUID id) {
        try {
            consultationService.deleteConsultationRequest(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats/service-types")
    public ResponseEntity<Map<ConsultationRequest.ServiceType, Long>> getServiceTypeStatistics(
            @RequestParam(defaultValue = "30") int days) {
        Map<ConsultationRequest.ServiceType, Long> stats = consultationService.getServiceTypeStatistics(days);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/budget-ranges")
    public ResponseEntity<Map<ConsultationRequest.BudgetRange, Long>> getBudgetRangeStatistics(
            @RequestParam(defaultValue = "30") int days) {
        Map<ConsultationRequest.BudgetRange, Long> stats = consultationService.getBudgetRangeStatistics(days);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/counts")
    public ResponseEntity<ConsultationStats> getConsultationStats() {
        ConsultationStats stats = new ConsultationStats(
                consultationService.getRequestCountByStatus(ConsultationRequest.Status.NEW),
                consultationService.getRequestCountByStatus(ConsultationRequest.Status.CONTACTED),
                consultationService.getRequestCountByStatus(ConsultationRequest.Status.IN_PROGRESS),
                consultationService.getRequestCountByStatus(ConsultationRequest.Status.COMPLETED)
        );
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/language/{language}")
    public ResponseEntity<List<ConsultationRequest>> getConsultationRequestsByLanguage(
            @PathVariable ConsultationRequest.Language language) {
        List<ConsultationRequest> requests = consultationService.getConsultationRequestsByLanguage(language);
        return ResponseEntity.ok(requests);
    }

    // DTO classes
    public static class StatusUpdateRequest {
        private ConsultationRequest.Status status;

        public ConsultationRequest.Status getStatus() { return status; }
        public void setStatus(ConsultationRequest.Status status) { this.status = status; }
    }

    public static class ConsultationStats {
        private final long newRequests;
        private final long contactedRequests;
        private final long inProgressRequests;
        private final long completedRequests;

        public ConsultationStats(long newRequests, long contactedRequests, long inProgressRequests, long completedRequests) {
            this.newRequests = newRequests;
            this.contactedRequests = contactedRequests;
            this.inProgressRequests = inProgressRequests;
            this.completedRequests = completedRequests;
        }

        public long getNewRequests() { return newRequests; }
        public long getContactedRequests() { return contactedRequests; }
        public long getInProgressRequests() { return inProgressRequests; }
        public long getCompletedRequests() { return completedRequests; }
    }
}