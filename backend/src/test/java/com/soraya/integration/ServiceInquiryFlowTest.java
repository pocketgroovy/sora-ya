package com.soraya.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureWebMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.soraya.service.ServiceService;
import com.soraya.service.ConsultationService;
import com.soraya.service.ContentService;
import com.soraya.model.Service;
import com.soraya.model.ConsultationRequest;
import com.soraya.model.Content;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureWebMvc
@ActiveProfiles("test")
@Transactional
class ServiceInquiryFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ServiceService serviceService;

    @MockBean
    private ConsultationService consultationService;

    @MockBean
    private ContentService contentService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void completeServiceInquiryFlow_ShouldWorkEndToEnd() throws Exception {
        // Step 1: Browse services (GET /api/v1/services)
        setupMockServices();

        mockMvc.perform(get("/api/v1/services")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].serviceCode").value("SW_DEV"));

        // Step 2: Get service details (GET /api/v1/services/{code})
        mockMvc.perform(get("/api/v1/services/SW_DEV")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceCode").value("SW_DEV"));

        // Step 3: Get content for consultation form (GET /api/v1/content/{key})
        setupMockContent();

        mockMvc.perform(get("/api/v1/content/consultation.form.title")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.en").value("Request Consultation"));

        // Step 4: Submit consultation request (POST /api/v1/consultations)
        setupMockConsultationRequest();

        String consultationRequestJson = """
                {
                    "firstName": "Test",
                    "lastName": "User",
                    "email": "test@example.com",
                    "company": "Test Company",
                    "serviceType": "SOFTWARE_DEVELOPMENT",
                    "projectDescription": "Need a custom e-commerce platform for our business operations and customer management",
                    "budgetRange": "FIFTY_K_100K",
                    "timeline": "3-6 months",
                    "preferredLanguage": "EN"
                }
                """;

        mockMvc.perform(post("/api/v1/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(consultationRequestJson)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("NEW"));

        // Step 5: Verify consultation request was created (GET /api/v1/consultations/{id})
        UUID consultationId = UUID.randomUUID();
        mockMvc.perform(get("/api/v1/consultations/{id}", consultationId)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Test"));
    }

    @Test
    void serviceInquiryFlow_WithLanguageSwitching_ShouldWorkCorrectly() throws Exception {
        // Step 1: Get services in English
        setupMockServices();

        mockMvc.perform(get("/api/v1/services")
                .header("Accept-Language", "en")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name.en").value("Software Development"));

        // Step 2: Get same services in Japanese
        mockMvc.perform(get("/api/v1/services")
                .header("Accept-Language", "ja")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name.ja").value("ソフトウェア開発"));

        // Step 3: Get content in Japanese
        setupMockContent();

        mockMvc.perform(get("/api/v1/content/consultation.form.title/language/ja")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("相談依頼"));

        // Step 4: Submit consultation in Japanese
        String japaneseConsultationRequestJson = """
                {
                    "firstName": "テスト",
                    "lastName": "ユーザー",
                    "email": "test@example.com",
                    "serviceType": "SOFTWARE_DEVELOPMENT",
                    "projectDescription": "当社のビジネス運営と顧客管理のためのカスタムeコマースプラットフォームが必要です",
                    "budgetRange": "FIFTY_K_100K",
                    "preferredLanguage": "JA"
                }
                """;

        mockMvc.perform(post("/api/v1/consultations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(japaneseConsultationRequestJson)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.preferredLanguage").value("JA"));
    }

    private void setupMockServices() {
        Map<String, String> serviceName = new HashMap<>();
        serviceName.put("en", "Software Development");
        serviceName.put("ja", "ソフトウェア開発");
        serviceName.put("nl", "Software Ontwikkeling");

        Service mockService = new Service();
        mockService.setId(UUID.randomUUID());
        mockService.setServiceCode("SW_DEV");
        mockService.setName(serviceName);

        when(serviceService.getAllActiveServices()).thenReturn(Arrays.asList(mockService));
        when(serviceService.getServiceByCode("SW_DEV")).thenReturn(mockService);
    }

    private void setupMockContent() {
        Map<String, String> contentMap = new HashMap<>();
        contentMap.put("en", "Request Consultation");
        contentMap.put("ja", "相談依頼");
        contentMap.put("nl", "Consultatie Aanvragen");

        Content mockContent = new Content();
        mockContent.setContentKey("consultation.form.title");
        mockContent.setContent(contentMap);

        when(contentService.getContentByKey("consultation.form.title")).thenReturn(mockContent);
        when(contentService.getContentByKeyAndLanguage("consultation.form.title", "ja")).thenReturn("相談依頼");
    }

    private void setupMockConsultationRequest() {
        ConsultationRequest mockRequest = new ConsultationRequest();
        mockRequest.setId(UUID.randomUUID());
        mockRequest.setFirstName("Test");
        mockRequest.setLastName("User");
        mockRequest.setEmail("test@example.com");
        mockRequest.setStatus(ConsultationRequest.Status.NEW);

        when(consultationService.createConsultationRequest(any(ConsultationRequest.class)))
                .thenReturn(mockRequest);
        when(consultationService.getConsultationRequestById(any(UUID.class)))
                .thenReturn(mockRequest);
    }
}