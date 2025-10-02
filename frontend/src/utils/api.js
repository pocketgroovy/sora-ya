/**
 * API Client Utility for Sora-ya Frontend
 * Handles all backend communication with proper error handling,
 * authentication, and request/response processing
 */

class ApiClient {
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    this.requestTimeout = 30000; // 30 seconds
    this.retryAttempts = 3;
    this.retryDelay = 1000; // 1 second

    // Request/response interceptors
    this.requestInterceptors = [];
    this.responseInterceptors = [];
  }

  /**
   * Add request interceptor
   * @param {Function} interceptor - Function that modifies request config
   */
  addRequestInterceptor(interceptor) {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   * @param {Function} interceptor - Function that modifies response
   */
  addResponseInterceptor(interceptor) {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Get full URL for endpoint
   * @param {string} endpoint - API endpoint
   * @returns {string} Full URL
   */
  getUrl(endpoint) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.baseUrl}${cleanEndpoint}`;
  }

  /**
   * Get request headers with defaults and custom headers
   * @param {Object} customHeaders - Custom headers to merge
   * @returns {Object} Combined headers
   */
  getHeaders(customHeaders = {}) {
    const headers = { ...this.defaultHeaders, ...customHeaders };

    // Add authorization header if token exists
    const token = localStorage.getItem('authToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Add language header
    const language = localStorage.getItem('language') || 'en';
    headers['Accept-Language'] = language;

    return headers;
  }

  /**
   * Process request through interceptors
   * @param {Object} config - Request configuration
   * @returns {Object} Processed configuration
   */
  processRequestInterceptors(config) {
    return this.requestInterceptors.reduce((processedConfig, interceptor) => {
      try {
        return interceptor(processedConfig) || processedConfig;
      } catch (error) {
        console.warn('Request interceptor error:', error);
        return processedConfig;
      }
    }, config);
  }

  /**
   * Process response through interceptors
   * @param {Response} response - Fetch response
   * @param {Object} data - Response data
   * @returns {Object} Processed data
   */
  processResponseInterceptors(response, data) {
    return this.responseInterceptors.reduce((processedData, interceptor) => {
      try {
        return interceptor(response, processedData) || processedData;
      } catch (error) {
        console.warn('Response interceptor error:', error);
        return processedData;
      }
    }, data);
  }

  /**
   * Sleep for specified milliseconds
   * @param {number} ms - Milliseconds to sleep
   * @returns {Promise} Promise that resolves after delay
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Make HTTP request with retry logic
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async request(endpoint, options = {}) {
    const config = this.processRequestInterceptors({
      method: 'GET',
      headers: this.getHeaders(options.headers),
      timeout: this.requestTimeout,
      ...options
    });

    const url = this.getUrl(endpoint);
    let lastError;

    // Retry logic
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout);

        const response = await fetch(url, {
          ...config,
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        // Handle non-JSON responses
        let data;
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }

        // Process successful response
        if (response.ok) {
          const processedData = this.processResponseInterceptors(response, data);
          return {
            data: processedData,
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries())
          };
        }

        // Handle HTTP errors
        const error = new Error(data.message || `HTTP Error: ${response.status} ${response.statusText}`);
        error.status = response.status;
        error.statusText = response.statusText;
        error.response = { data, status: response.status, statusText: response.statusText };

        // Don't retry client errors (4xx) except 401, 408, 429
        if (response.status >= 400 && response.status < 500 &&
            ![401, 408, 429].includes(response.status)) {
          throw error;
        }

        throw error;

      } catch (error) {
        lastError = error;

        // Don't retry on certain errors
        if (error.name === 'AbortError') {
          error.message = 'Request timeout';
        }

        // Log retry attempts
        if (attempt < this.retryAttempts) {
          console.warn(`API request failed (attempt ${attempt}/${this.retryAttempts}):`, error.message);
          await this.sleep(this.retryDelay * attempt);
        }
      }
    }

    // All retries failed
    throw lastError;
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} params - Query parameters
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async get(endpoint, params = {}, options = {}) {
    const url = new URL(this.getUrl(endpoint));

    // Add query parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, value);
      }
    });

    return this.request(url.pathname + url.search, {
      method: 'GET',
      ...options
    });
  }

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async post(endpoint, data = {}, options = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options
    });
  }

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async put(endpoint, data = {}, options = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options
    });
  }

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async delete(endpoint, options = {}) {
    return this.request(endpoint, {
      method: 'DELETE',
      ...options
    });
  }

  /**
   * PATCH request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async patch(endpoint, data = {}, options = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options
    });
  }

  /**
   * Upload file
   * @param {string} endpoint - API endpoint
   * @param {FormData} formData - Form data with file
   * @param {Object} options - Request options
   * @returns {Promise} Promise that resolves to response data
   */
  async upload(endpoint, formData, options = {}) {
    const headers = this.getHeaders(options.headers);
    delete headers['Content-Type']; // Let browser set multipart boundary

    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      headers,
      ...options
    });
  }
}

/**
 * Service-specific API methods
 */
class SorayaApiService extends ApiClient {
  constructor() {
    super();

    // Setup common interceptors
    this.setupInterceptors();
  }

  /**
   * Setup request/response interceptors
   */
  setupInterceptors() {
    // Request interceptor for logging
    this.addRequestInterceptor((config) => {
      if (import.meta.env.VITE_DEBUG === 'true') {
        console.log('API Request:', {
          url: config.url,
          method: config.method,
          headers: config.headers
        });
      }
      return config;
    });

    // Response interceptor for error handling
    this.addResponseInterceptor((response, data) => {
      if (import.meta.env.VITE_DEBUG === 'true') {
        console.log('API Response:', {
          status: response.status,
          data: data
        });
      }
      return data;
    });
  }

  // ===== SERVICES API =====

  /**
   * Get all services
   * @param {Object} params - Query parameters
   * @returns {Promise} Promise that resolves to services array
   */
  async getServices(params = {}) {
    return this.get('/services', params);
  }

  /**
   * Get service by code
   * @param {string} code - Service code
   * @returns {Promise} Promise that resolves to service data
   */
  async getService(code) {
    return this.get(`/services/${code}`);
  }

  /**
   * Get featured services
   * @returns {Promise} Promise that resolves to featured services array
   */
  async getFeaturedServices() {
    return this.get('/services/featured');
  }

  // ===== PRODUCTS API =====

  /**
   * Get all products with pagination
   * @param {Object} params - Query parameters (page, size, category)
   * @returns {Promise} Promise that resolves to paginated products
   */
  async getProducts(params = {}) {
    return this.get('/products', params);
  }

  /**
   * Get product by SKU
   * @param {string} sku - Product SKU
   * @returns {Promise} Promise that resolves to product data
   */
  async getProduct(sku) {
    return this.get(`/products/${sku}`);
  }

  /**
   * Search products
   * @param {string} query - Search query
   * @returns {Promise} Promise that resolves to products array
   */
  async searchProducts(query) {
    return this.get('/products/search', { q: query });
  }

  /**
   * Get products by category
   * @param {string} category - Product category
   * @param {Object} params - Additional query parameters
   * @returns {Promise} Promise that resolves to paginated products
   */
  async getProductsByCategory(category, params = {}) {
    return this.get(`/products/category/${category}`, params);
  }

  // ===== CONSULTATIONS API =====

  /**
   * Submit consultation request
   * @param {Object} consultationData - Consultation request data
   * @returns {Promise} Promise that resolves to created consultation
   */
  async submitConsultation(consultationData) {
    return this.post('/consultations', consultationData);
  }

  /**
   * Get consultation by ID
   * @param {string} id - Consultation ID
   * @returns {Promise} Promise that resolves to consultation data
   */
  async getConsultation(id) {
    return this.get(`/consultations/${id}`);
  }

  // ===== CONTENT API =====

  /**
   * Get content by key
   * @param {string} key - Content key
   * @returns {Promise} Promise that resolves to content data
   */
  async getContent(key) {
    return this.get(`/content/${key}`);
  }

  /**
   * Get localized content
   * @param {string} key - Content key
   * @param {string} language - Language code
   * @returns {Promise} Promise that resolves to localized content
   */
  async getLocalizedContent(key, language) {
    return this.get(`/content/${key}/language/${language}`);
  }

  /**
   * Search content
   * @param {string} query - Search query
   * @returns {Promise} Promise that resolves to content array
   */
  async searchContent(query) {
    return this.get('/content/search', { q: query });
  }

  /**
   * Get all content keys
   * @returns {Promise} Promise that resolves to content keys array
   */
  async getContentKeys() {
    return this.get('/content/keys');
  }

  // ===== HEALTH CHECK =====

  /**
   * Check API health
   * @returns {Promise} Promise that resolves to health status
   */
  async checkHealth() {
    return this.get('/health');
  }
}

// Create and export singleton instance
const apiService = new SorayaApiService();

// Export both the service instance and the base client class
export { ApiClient, SorayaApiService };
export { apiService as API }; // Export as API for convenience
export default apiService;