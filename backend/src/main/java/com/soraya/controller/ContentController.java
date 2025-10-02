package com.soraya.controller;

import com.soraya.model.Content;
import com.soraya.service.ContentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/content")
@CrossOrigin(origins = "*")
public class ContentController {

    @Autowired
    private ContentService contentService;

    @GetMapping("/{key}")
    public ResponseEntity<Content> getContentByKey(@PathVariable String key) {
        try {
            Content content = contentService.getContentByKey(key);
            return ResponseEntity.ok(content);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{key}/language/{lang}")
    public ResponseEntity<ContentResponse> getContentByKeyAndLanguage(
            @PathVariable String key,
            @PathVariable String lang) {
        try {
            String content = contentService.getContentByKeyAndLanguage(key, lang);
            return ResponseEntity.ok(new ContentResponse(content));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/language/{lang}")
    public ResponseEntity<Map<String, String>> getAllContentForLanguage(@PathVariable String lang) {
        Map<String, String> content = contentService.getAllContentForLanguage(lang);
        return ResponseEntity.ok(content);
    }

    @GetMapping
    public ResponseEntity<List<Content>> getAllContent() {
        List<Content> content = contentService.getAllActiveContent();
        return ResponseEntity.ok(content);
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<Content>> getContentByType(@PathVariable Content.ContentType type) {
        List<Content> content = contentService.getContentByType(type);
        return ResponseEntity.ok(content);
    }

    @GetMapping("/prefix/{prefix}")
    public ResponseEntity<List<Content>> getContentByKeyPrefix(@PathVariable String prefix) {
        List<Content> content = contentService.getContentByKeyPrefix(prefix);
        return ResponseEntity.ok(content);
    }

    @GetMapping("/search")
    public ResponseEntity<List<Content>> searchContent(@RequestParam("q") String searchTerm) {
        List<Content> content = contentService.searchContent(searchTerm);
        return ResponseEntity.ok(content);
    }

    @GetMapping("/keys")
    public ResponseEntity<List<String>> getAllContentKeys() {
        List<String> keys = contentService.getAllContentKeys();
        return ResponseEntity.ok(keys);
    }

    @PostMapping("/batch")
    public ResponseEntity<Map<String, Map<String, String>>> getContentBatch(
            @RequestBody BatchContentRequest request) {
        Map<String, Map<String, String>> content = contentService.getContentBatch(
                request.getContentKeys(), request.getLanguage());
        return ResponseEntity.ok(content);
    }

    @GetMapping("/{key}/check-language/{lang}")
    public ResponseEntity<LanguageCheckResponse> checkContentForLanguage(
            @PathVariable String key,
            @PathVariable String lang) {
        boolean hasContent = contentService.hasContentForLanguage(key, lang);
        return ResponseEntity.ok(new LanguageCheckResponse(hasContent));
    }

    @GetMapping("/{key}/missing-languages")
    public ResponseEntity<List<String>> getMissingLanguages(@PathVariable String key) {
        try {
            List<String> missingLanguages = contentService.getMissingLanguages(key);
            return ResponseEntity.ok(missingLanguages);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<ContentStats> getContentStats() {
        ContentStats stats = new ContentStats(
                contentService.getActiveContentCount(),
                contentService.getContentCountByType(Content.ContentType.TEXT),
                contentService.getContentCountByType(Content.ContentType.HTML),
                contentService.getContentCountByType(Content.ContentType.MARKDOWN)
        );
        return ResponseEntity.ok(stats);
    }

    // DTO classes
    public static class ContentResponse {
        private final String content;

        public ContentResponse(String content) {
            this.content = content;
        }

        public String getContent() { return content; }
    }

    public static class BatchContentRequest {
        private List<String> contentKeys;
        private String language;

        public List<String> getContentKeys() { return contentKeys; }
        public void setContentKeys(List<String> contentKeys) { this.contentKeys = contentKeys; }

        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
    }

    public static class LanguageCheckResponse {
        private final boolean hasContent;

        public LanguageCheckResponse(boolean hasContent) {
            this.hasContent = hasContent;
        }

        public boolean isHasContent() { return hasContent; }
    }

    public static class ContentStats {
        private final long totalContent;
        private final long textContent;
        private final long htmlContent;
        private final long markdownContent;

        public ContentStats(long totalContent, long textContent, long htmlContent, long markdownContent) {
            this.totalContent = totalContent;
            this.textContent = textContent;
            this.htmlContent = htmlContent;
            this.markdownContent = markdownContent;
        }

        public long getTotalContent() { return totalContent; }
        public long getTextContent() { return textContent; }
        public long getHtmlContent() { return htmlContent; }
        public long getMarkdownContent() { return markdownContent; }
    }
}