package com.soraya.service;

import com.soraya.model.Content;
import com.soraya.repository.ContentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class ContentService {

    @Autowired
    private ContentRepository contentRepository;

    private static final String DEFAULT_LANGUAGE = "en";
    private static final List<String> SUPPORTED_LANGUAGES = List.of("en", "ja", "nl");

    public Content getContentByKey(String contentKey) {
        return contentRepository.findByContentKey(contentKey)
                .orElseThrow(() -> new RuntimeException("Content not found with key: " + contentKey));
    }

    public String getContentByKeyAndLanguage(String contentKey, String language) {
        Content content = getContentByKey(contentKey);
        Map<String, String> contentMap = content.getContent();

        // Try requested language first
        if (contentMap.containsKey(language) && contentMap.get(language) != null) {
            return contentMap.get(language);
        }

        // Fallback to default language
        if (contentMap.containsKey(DEFAULT_LANGUAGE) && contentMap.get(DEFAULT_LANGUAGE) != null) {
            return contentMap.get(DEFAULT_LANGUAGE);
        }

        // Fallback to any available language
        return contentMap.values().stream()
                .filter(value -> value != null && !value.trim().isEmpty())
                .findFirst()
                .orElse("Content not available");
    }

    public Map<String, String> getAllContentForLanguage(String language) {
        List<Content> allContent = contentRepository.findByIsActiveTrueOrderByContentKeyAsc();
        Map<String, String> languageContent = new HashMap<>();

        for (Content content : allContent) {
            String value = getContentByKeyAndLanguage(content.getContentKey(), language);
            languageContent.put(content.getContentKey(), value);
        }

        return languageContent;
    }

    public List<Content> getAllActiveContent() {
        return contentRepository.findByIsActiveTrueOrderByContentKeyAsc();
    }

    public List<Content> getContentByType(Content.ContentType contentType) {
        return contentRepository.findByContentTypeAndIsActiveTrueOrderByContentKeyAsc(contentType);
    }

    public List<Content> getContentByKeyPrefix(String prefix) {
        return contentRepository.findByContentKeyPrefix(prefix);
    }

    public List<Content> searchContent(String searchTerm) {
        return contentRepository.searchContent(searchTerm);
    }

    public List<String> getAllContentKeys() {
        return contentRepository.findAllActiveContentKeys();
    }

    public Content createContent(Content content) {
        if (contentRepository.existsByContentKey(content.getContentKey())) {
            throw new RuntimeException("Content with key " + content.getContentKey() + " already exists");
        }

        // Validate multi-language content
        validateMultiLanguageContent(content.getContent());

        return contentRepository.save(content);
    }

    public Content updateContent(UUID id, Content contentUpdate) {
        Content existingContent = contentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Content not found with id: " + id));

        // Update only non-null fields
        if (contentUpdate.getContentType() != null) {
            existingContent.setContentType(contentUpdate.getContentType());
        }
        if (contentUpdate.getContent() != null) {
            validateMultiLanguageContent(contentUpdate.getContent());
            existingContent.setContent(contentUpdate.getContent());
        }
        if (contentUpdate.getIsActive() != null) {
            existingContent.setIsActive(contentUpdate.getIsActive());
        }

        return contentRepository.save(existingContent);
    }

    public Content updateContentByKey(String contentKey, Map<String, String> newContent) {
        Content content = getContentByKey(contentKey);
        validateMultiLanguageContent(newContent);
        content.setContent(newContent);
        return contentRepository.save(content);
    }

    public Content updateContentForLanguage(String contentKey, String language, String value) {
        Content content = getContentByKey(contentKey);
        Map<String, String> contentMap = new HashMap<>(content.getContent());
        contentMap.put(language, value);
        content.setContent(contentMap);
        return contentRepository.save(content);
    }

    public void deleteContent(UUID id) {
        Content content = contentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Content not found with id: " + id));
        content.setIsActive(false); // Soft delete
        contentRepository.save(content);
    }

    public void deleteContentByKey(String contentKey) {
        Content content = getContentByKey(contentKey);
        content.setIsActive(false); // Soft delete
        contentRepository.save(content);
    }

    public long getActiveContentCount() {
        return contentRepository.countByIsActiveTrue();
    }

    public long getContentCountByType(Content.ContentType contentType) {
        return contentRepository.countByContentTypeAndIsActiveTrue(contentType);
    }

    public boolean contentKeyExists(String contentKey) {
        return contentRepository.existsByContentKey(contentKey);
    }

    public Map<String, Map<String, String>> getContentBatch(List<String> contentKeys, String language) {
        Map<String, Map<String, String>> result = new HashMap<>();

        for (String contentKey : contentKeys) {
            try {
                Content content = getContentByKey(contentKey);
                Map<String, String> languageMap = new HashMap<>();
                languageMap.put(language, getContentByKeyAndLanguage(contentKey, language));
                result.put(contentKey, languageMap);
            } catch (Exception e) {
                // Skip missing content keys
                continue;
            }
        }

        return result;
    }

    public boolean hasContentForLanguage(String contentKey, String language) {
        try {
            Content content = getContentByKey(contentKey);
            Map<String, String> contentMap = content.getContent();
            return contentMap.containsKey(language) &&
                   contentMap.get(language) != null &&
                   !contentMap.get(language).trim().isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    public List<String> getMissingLanguages(String contentKey) {
        Content content = getContentByKey(contentKey);
        Map<String, String> contentMap = content.getContent();

        return SUPPORTED_LANGUAGES.stream()
                .filter(lang -> !contentMap.containsKey(lang) ||
                               contentMap.get(lang) == null ||
                               contentMap.get(lang).trim().isEmpty())
                .toList();
    }

    private void validateMultiLanguageContent(Map<String, String> content) {
        if (content == null || content.isEmpty()) {
            throw new IllegalArgumentException("Content cannot be empty");
        }

        // Ensure at least the default language is present
        if (!content.containsKey(DEFAULT_LANGUAGE) ||
            content.get(DEFAULT_LANGUAGE) == null ||
            content.get(DEFAULT_LANGUAGE).trim().isEmpty()) {
            throw new IllegalArgumentException("Content must include " + DEFAULT_LANGUAGE + " translation");
        }

        // Validate supported languages
        for (String language : content.keySet()) {
            if (!SUPPORTED_LANGUAGES.contains(language)) {
                throw new IllegalArgumentException("Unsupported language: " + language);
            }
        }
    }
}