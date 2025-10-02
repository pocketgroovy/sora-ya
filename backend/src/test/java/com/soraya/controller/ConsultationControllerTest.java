package com.soraya.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.soraya.service.ConsultationService;
import com.soraya.model.ConsultationRequest;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ConsultationController.class)
class ConsultationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ConsultationService consultationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void createConsultationRequest_ShouldReturnCreatedRequest() throws Exception {
        // Arrange
        ConsultationRequest mockRequest = new ConsultationRequest();
        mockRequest.setId(UUID.randomUUID());
        mockRequest.setFirstName("John");
        mockRequest.setLastName("Doe");
        mockRequest.setEmail("john.doe@example.com");
        mockRequest.setCompany("Test Company");
        mockRequest.setServiceType(ConsultationRequest.ServiceType.SOFTWARE_DEVELOPMENT);
        mockRequest.setProjectDescription("Need a custom e-commerce platform for our business operations and customer management");
        mockRequest.setBudgetRange(ConsultationRequest.BudgetRange.FIFTY_K_100K);
        mockRequest.setStatus(ConsultationRequest.Status.NEW);

        when(consultationService.createConsultationRequest(any(ConsultationRequest.class)))
                .thenReturn(mockRequest);

        String requestJson = """
                {
                    "firstName": "John",
                    "lastName": "Doe",
                    "email": "john.doe@example.com",
                    "company": "Test Company",
                    "serviceType": "SOFTWARE_DEVELOPMENT",
                    "projectDescription": "Need a custom e-commerce platform for our business operations and customer management",
                    "budgetRange": "FIFTY_K_100K",
                    "timeline": "3-6 months",
                    "preferredLanguage": "EN"
                }
                """;

        // Act & Assert
        mockMvc.perform(post("/api/v1/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.lastName").value("Doe"))
                .andExpect(jsonPath("$.email").value("john.doe@example.com"))
                .andExpect(jsonPath("$.serviceType").value("SOFTWARE_DEVELOPMENT"))
                .andExpect(jsonPath("$.status").value("NEW"));
    }

    @Test
    void createConsultationRequest_WithInvalidData_ShouldReturnBadRequest() throws Exception {
        // Arrange
        String invalidRequestJson = """
                {
                    "firstName": "",
                    "lastName": "Doe",
                    "email": "invalid-email",
                    "projectDescription": "Too short"
                }
                """;

        // Act & Assert
        mockMvc.perform(post("/api/v1/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidRequestJson)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getConsultationRequestById_ShouldReturnRequest() throws Exception {
        // Arrange
        UUID requestId = UUID.randomUUID();
        ConsultationRequest mockRequest = new ConsultationRequest();
        mockRequest.setId(requestId);
        mockRequest.setFirstName("John");
        mockRequest.setLastName("Doe");
        mockRequest.setEmail("john.doe@example.com");

        when(consultationService.getConsultationRequestById(requestId)).thenReturn(mockRequest);

        // Act & Assert
        mockMvc.perform(get("/api/v1/consultations/{id}", requestId)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(requestId.toString()))
                .andExpect(jsonPath("$.firstName").value("John"));
    }

    @Test
    void getAllConsultationRequests_ShouldReturnRequestsList() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/api/v1/consultations")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }
}