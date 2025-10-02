package com.soraya.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.soraya.service.ServiceService;
import com.soraya.model.Service;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ServiceController.class)
class ServiceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ServiceService serviceService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAllServices_ShouldReturnServicesList() throws Exception {
        // Arrange
        Map<String, String> serviceName = new HashMap<>();
        serviceName.put("en", "Software Development");
        serviceName.put("ja", "ソフトウェア開発");
        serviceName.put("nl", "Software Ontwikkeling");

        Map<String, String> serviceDescription = new HashMap<>();
        serviceDescription.put("en", "Custom software development services");
        serviceDescription.put("ja", "カスタムソフトウェア開発サービス");
        serviceDescription.put("nl", "Aangepaste softwareontwikkelingsdiensten");

        Service mockService = new Service();
        mockService.setId(UUID.randomUUID());
        mockService.setServiceCode("SW_DEV");
        mockService.setName(serviceName);
        mockService.setDescription(serviceDescription);

        when(serviceService.getAllActiveServices()).thenReturn(Arrays.asList(mockService));

        // Act & Assert
        mockMvc.perform(get("/api/v1/services")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").exists())
                .andExpect(jsonPath("$[0].serviceCode").value("SW_DEV"))
                .andExpect(jsonPath("$[0].name.en").value("Software Development"))
                .andExpect(jsonPath("$[0].name.ja").value("ソフトウェア開発"))
                .andExpect(jsonPath("$[0].name.nl").value("Software Ontwikkeling"))
                .andExpect(jsonPath("$[0].description.en").value("Custom software development services"));
    }

    @Test
    void getServiceByCode_ShouldReturnService() throws Exception {
        // Arrange
        String serviceCode = "SW_DEV";
        Map<String, String> serviceName = new HashMap<>();
        serviceName.put("en", "Software Development");

        Service mockService = new Service();
        mockService.setId(UUID.randomUUID());
        mockService.setServiceCode(serviceCode);
        mockService.setName(serviceName);

        when(serviceService.getServiceByCode(serviceCode)).thenReturn(mockService);

        // Act & Assert
        mockMvc.perform(get("/api/v1/services/{code}", serviceCode)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.serviceCode").value(serviceCode))
                .andExpect(jsonPath("$.name.en").value("Software Development"));
    }

    @Test
    void getFeaturedServices_ShouldReturnFeaturedServicesList() throws Exception {
        // Arrange
        when(serviceService.getFeaturedServices()).thenReturn(Arrays.asList());

        // Act & Assert
        mockMvc.perform(get("/api/v1/services/featured")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }
}