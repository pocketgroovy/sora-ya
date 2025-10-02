package com.soraya.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.soraya.service.ProductService;
import com.soraya.model.Product;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAllProducts_ShouldReturnProductsList() throws Exception {
        // Arrange
        Map<String, String> productName = new HashMap<>();
        productName.put("en", "API Development Tool");
        productName.put("ja", "API開発ツール");
        productName.put("nl", "API Ontwikkelingstool");

        Map<String, String> productDescription = new HashMap<>();
        productDescription.put("en", "Professional API development and testing tool");
        productDescription.put("ja", "プロフェッショナルAPI開発・テストツール");
        productDescription.put("nl", "Professionele API-ontwikkeling en testtool");

        Product mockProduct = new Product();
        mockProduct.setId(UUID.randomUUID());
        mockProduct.setSku("API_TOOL_001");
        mockProduct.setName(productName);
        mockProduct.setDescription(productDescription);
        mockProduct.setPrice(new BigDecimal("99.99"));
        mockProduct.setCategory(Product.Category.SOFTWARE_TOOLS);
        mockProduct.setInventoryCount(50);

        Page<Product> productPage = new PageImpl<>(Arrays.asList(mockProduct));
        when(productService.getAllProducts(any(PageRequest.class))).thenReturn(productPage);

        // Act & Assert
        mockMvc.perform(get("/api/v1/products")
                .param("page", "0")
                .param("size", "10")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[0].id").exists())
                .andExpect(jsonPath("$.content[0].sku").value("API_TOOL_001"))
                .andExpect(jsonPath("$.content[0].name.en").value("API Development Tool"))
                .andExpect(jsonPath("$.content[0].price").value(99.99))
                .andExpect(jsonPath("$.content[0].category").value("SOFTWARE_TOOLS"))
                .andExpect(jsonPath("$.content[0].inventoryCount").value(50));
    }

    @Test
    void getProductBySku_ShouldReturnProduct() throws Exception {
        // Arrange
        String sku = "API_TOOL_001";
        Product mockProduct = new Product();
        mockProduct.setId(UUID.randomUUID());
        mockProduct.setSku(sku);
        mockProduct.setPrice(new BigDecimal("99.99"));

        when(productService.getProductBySku(sku)).thenReturn(mockProduct);

        // Act & Assert
        mockMvc.perform(get("/api/v1/products/{sku}", sku)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.sku").value(sku))
                .andExpect(jsonPath("$.price").value(99.99));
    }

    @Test
    void getProductsByCategory_ShouldReturnFilteredProducts() throws Exception {
        // Arrange
        Product.Category category = Product.Category.SOFTWARE_TOOLS;
        Page<Product> productPage = new PageImpl<>(Arrays.asList());
        when(productService.getProductsByCategory(any(Product.Category.class), any(PageRequest.class)))
                .thenReturn(productPage);

        // Act & Assert
        mockMvc.perform(get("/api/v1/products/category/{category}", category)
                .param("page", "0")
                .param("size", "10")
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.content").isArray());
    }

    @Test
    void searchProducts_ShouldReturnMatchingProducts() throws Exception {
        // Arrange
        String searchTerm = "API";
        when(productService.searchProducts(searchTerm)).thenReturn(Arrays.asList());

        // Act & Assert
        mockMvc.perform(get("/api/v1/products/search")
                .param("q", searchTerm)
                .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }
}