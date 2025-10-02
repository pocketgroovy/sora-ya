package com.soraya.service;

import com.soraya.model.ConsultationRequest;
import com.soraya.model.User;
import com.soraya.repository.ConsultationRequestRepository;
import com.soraya.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
public class ConsultationService {

    @Autowired
    private ConsultationRequestRepository consultationRequestRepository;

    @Autowired
    private UserRepository userRepository;

    public ConsultationRequest createConsultationRequest(ConsultationRequest request) {
        // Associate with user if email matches existing user
        if (request.getEmail() != null) {
            userRepository.findByEmail(request.getEmail())
                    .ifPresent(request::setUser);
        }

        // Validate required fields
        validateConsultationRequest(request);

        return consultationRequestRepository.save(request);
    }

    public ConsultationRequest getConsultationRequestById(UUID id) {
        return consultationRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Consultation request not found with id: " + id));
    }

    public List<ConsultationRequest> getAllConsultationRequests() {
        return consultationRequestRepository.findAll();
    }

    public List<ConsultationRequest> getConsultationRequestsByStatus(ConsultationRequest.Status status) {
        return consultationRequestRepository.findByStatusOrderByCreatedAtDesc(status);
    }

    public Page<ConsultationRequest> getConsultationRequestsByStatus(ConsultationRequest.Status status, PageRequest pageRequest) {
        return consultationRequestRepository.findByStatusOrderByCreatedAtDesc(status, pageRequest);
    }

    public List<ConsultationRequest> getConsultationRequestsByUser(UUID userId) {
        return consultationRequestRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<ConsultationRequest> getConsultationRequestsByEmail(String email) {
        return consultationRequestRepository.findByEmailOrderByCreatedAtDesc(email);
    }

    public List<ConsultationRequest> getConsultationRequestsByServiceType(
            ConsultationRequest.ServiceType serviceType, ConsultationRequest.Status status) {
        return consultationRequestRepository.findByServiceTypeAndStatusOrderByCreatedAtDesc(serviceType, status);
    }

    public List<ConsultationRequest> getRecentConsultationRequests(int days) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(days);
        return consultationRequestRepository.findRecentRequests(cutoffDate);
    }

    public ConsultationRequest updateConsultationRequestStatus(UUID id, ConsultationRequest.Status newStatus) {
        ConsultationRequest request = getConsultationRequestById(id);

        // Validate status transition
        validateStatusTransition(request.getStatus(), newStatus);

        request.setStatus(newStatus);
        return consultationRequestRepository.save(request);
    }

    public ConsultationRequest updateConsultationRequest(UUID id, ConsultationRequest requestUpdate) {
        ConsultationRequest existingRequest = getConsultationRequestById(id);

        // Update only non-null fields
        if (requestUpdate.getCompany() != null) {
            existingRequest.setCompany(requestUpdate.getCompany());
        }
        if (requestUpdate.getPhone() != null) {
            existingRequest.setPhone(requestUpdate.getPhone());
        }
        if (requestUpdate.getProjectDescription() != null) {
            existingRequest.setProjectDescription(requestUpdate.getProjectDescription());
        }
        if (requestUpdate.getBudgetRange() != null) {
            existingRequest.setBudgetRange(requestUpdate.getBudgetRange());
        }
        if (requestUpdate.getTimeline() != null) {
            existingRequest.setTimeline(requestUpdate.getTimeline());
        }
        if (requestUpdate.getStatus() != null) {
            validateStatusTransition(existingRequest.getStatus(), requestUpdate.getStatus());
            existingRequest.setStatus(requestUpdate.getStatus());
        }

        return consultationRequestRepository.save(existingRequest);
    }

    public void deleteConsultationRequest(UUID id) {
        ConsultationRequest request = getConsultationRequestById(id);
        consultationRequestRepository.delete(request);
    }

    public List<ConsultationRequest> getStaleRequests(ConsultationRequest.Status status, int days) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(days);
        return consultationRequestRepository.findStaleRequests(status, cutoffDate);
    }

    public long getRequestCountAfterDate(LocalDateTime startDate) {
        return consultationRequestRepository.countRequestsAfter(startDate);
    }

    public long getRequestCountByStatus(ConsultationRequest.Status status) {
        return consultationRequestRepository.countByStatus(status);
    }

    public Map<ConsultationRequest.ServiceType, Long> getServiceTypeStatistics(int days) {
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        List<Object[]> results = consultationRequestRepository.getServiceTypeStatistics(startDate);

        return results.stream()
                .collect(Collectors.toMap(
                        row -> (ConsultationRequest.ServiceType) row[0],
                        row -> (Long) row[1]
                ));
    }

    public Map<ConsultationRequest.BudgetRange, Long> getBudgetRangeStatistics(int days) {
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        List<Object[]> results = consultationRequestRepository.getBudgetRangeStatistics(startDate);

        return results.stream()
                .collect(Collectors.toMap(
                        row -> (ConsultationRequest.BudgetRange) row[0],
                        row -> (Long) row[1]
                ));
    }

    public List<ConsultationRequest> getConsultationRequestsByLanguage(ConsultationRequest.Language language) {
        return consultationRequestRepository.findByPreferredLanguageOrderByCreatedAtDesc(language);
    }

    private void validateConsultationRequest(ConsultationRequest request) {
        if (request.getFirstName() == null || request.getFirstName().trim().isEmpty()) {
            throw new IllegalArgumentException("First name is required");
        }
        if (request.getLastName() == null || request.getLastName().trim().isEmpty()) {
            throw new IllegalArgumentException("Last name is required");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (request.getServiceType() == null) {
            throw new IllegalArgumentException("Service type is required");
        }
        if (request.getProjectDescription() == null || request.getProjectDescription().length() < 50) {
            throw new IllegalArgumentException("Project description must be at least 50 characters");
        }
    }

    private void validateStatusTransition(ConsultationRequest.Status currentStatus, ConsultationRequest.Status newStatus) {
        // Define valid status transitions
        boolean isValidTransition = switch (currentStatus) {
            case NEW -> newStatus == ConsultationRequest.Status.CONTACTED ||
                       newStatus == ConsultationRequest.Status.CLOSED;
            case CONTACTED -> newStatus == ConsultationRequest.Status.IN_PROGRESS ||
                             newStatus == ConsultationRequest.Status.CLOSED;
            case IN_PROGRESS -> newStatus == ConsultationRequest.Status.COMPLETED ||
                               newStatus == ConsultationRequest.Status.CLOSED;
            case COMPLETED -> newStatus == ConsultationRequest.Status.CLOSED;
            case CLOSED -> false; // No transitions from CLOSED
        };

        if (!isValidTransition) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + currentStatus + " to " + newStatus);
        }
    }
}