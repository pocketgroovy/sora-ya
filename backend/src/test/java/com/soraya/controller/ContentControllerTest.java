package com.soraya.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.soraya.service.ContentService;
import com.soraya.model.Content;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ContentController.class)
class ContentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ContentService contentService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getContentByKey_ShouldReturnContent() throws Exception {
        // Arrange
        String contentKey = "homepage.hero.title";
        Map<String, String> contentMap = new HashMap<>();
        contentMap.put("en", "Welcome to Sora-ya");
        contentMap.put("ja", "ソラヤへようこそ");
        contentMap.put("nl", "Welkom bij Sora-ya");

        Content mockContent = new Content();
        mockContent.setId(UUID.randomUUID());
        mockContent.setContentKey(contentKey);
        mockContent.setContentType(Content.ContentType.TEXT);
        mockContent.setContent(contentMap);

        when(contentService.getContentByKey(contentKey)).thenReturn(mockContent);

        // Act & Assert
        mockMvc.perform(get("/api/v1/content/{key}", contentKey)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.contentKey").value(contentKey))
                .andExpect(jsonPath("$.contentType").value("TEXT"))
                .andExpect(jsonPath("$.content.en").value("Welcome to Sora-ya"))
                .andExpect(jsonPath("$.content.ja").value("ソラヤへようこそ"))
                .andExpect(jsonPath("$.content.nl").value("Welkom bij Sora-ya"));
    }

    @Test
    void getContentByKey_WithNonExistentKey_ShouldReturnNotFound() throws Exception {
        // Arrange
        String nonExistentKey = "nonexistent.key";
        when(contentService.getContentByKey(nonExistentKey)).thenReturn(null);

        // Act & Assert
        mockMvc.perform(get("/api/v1/content/{key}", nonExistentKey)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void getContentByLanguage_ShouldReturnLocalizedContent() throws Exception {
        // Arrange
        String contentKey = "homepage.hero.title";
        String language = "en";
        String localizedContent = "Welcome to Sora-ya";

        when(contentService.getContentByKeyAndLanguage(contentKey, language))
                .thenReturn(localizedContent);

        // Act & Assert
        mockMvc.perform(get("/api/v1/content/{key}/language/{lang}", contentKey, language)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.content").value(localizedContent));
    }

    @Test
    void getAllContentKeys_ShouldReturnContentKeysList() throws Exception {
        // Act & Assert
        mockMvc.perform(get("/api/v1/content/keys")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void searchContent_ShouldReturnMatchingContent() throws Exception {
        // Arrange
        String searchTerm = "welcome";

        // Act & Assert
        mockMvc.perform(get("/api/v1/content/search")
                .param("q", searchTerm)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }
}