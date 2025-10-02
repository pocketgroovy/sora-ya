/**
 * Products Page Component
 * Displays products with filtering, search, and pagination
 * Supports category filtering and product detail views
 */

import apiService from '../utils/api.js';
import { t } from '../utils/i18n.js';

class ProductsPage {
  constructor() {
    this.products = [];
    this.filteredProducts = [];
    this.categories = [];
    this.selectedCategory = '';
    this.searchQuery = '';
    this.currentPage = 1;
    this.itemsPerPage = 12;
    this.totalItems = 0;
    this.isLoading = true;
    this.error = null;
    this.sortBy = 'name'; // 'name', 'price', 'category'
    this.sortOrder = 'asc'; // 'asc', 'desc'
  }

  /**
   * Initialize the products page
   * @param {Object} params - Route parameters
   */
  async init(params = {}) {
    try {
      // Extract query parameters
      this.extractUrlParams();

      await this.loadProducts();
      this.render();
      this.setupEventListeners();
    } catch (error) {
      console.error('Products page initialization error:', error);
      this.error = error.message;
      this.renderError();
    }
  }

  /**
   * Extract parameters from URL
   */
  extractUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);

    this.currentPage = parseInt(urlParams.get('page')) || 1;
    this.selectedCategory = urlParams.get('category') || '';
    this.searchQuery = urlParams.get('q') || '';
    this.sortBy = urlParams.get('sort') || 'name';
    this.sortOrder = urlParams.get('order') || 'asc';
  }

  /**
   * Load products from API
   */
  async loadProducts() {
    try {
      this.isLoading = true;

      const params = {
        page: this.currentPage - 1, // API uses 0-based pagination
        size: this.itemsPerPage
      };

      if (this.selectedCategory) {
        params.category = this.selectedCategory;
      }

      let response;
      if (this.searchQuery) {
        response = await apiService.searchProducts(this.searchQuery);
        // For search results, we get an array directly
        this.products = response.data || [];
        this.totalItems = this.products.length;
      } else if (this.selectedCategory) {
        response = await apiService.getProductsByCategory(this.selectedCategory, params);
        this.products = response.data?.content || [];
        this.totalItems = response.data?.totalElements || 0;
      } else {
        response = await apiService.getProducts(params);
        this.products = response.data?.content || [];
        this.totalItems = response.data?.totalElements || 0;
      }

      // Extract unique categories
      this.extractCategories();

      // Apply local sorting if needed
      this.sortProducts();

      this.filteredProducts = [...this.products];
      this.isLoading = false;

    } catch (error) {
      this.isLoading = false;
      throw error;
    }
  }

  /**
   * Extract unique categories from products
   */
  extractCategories() {
    const categorySet = new Set();
    this.products.forEach(product => {
      if (product.category) {
        categorySet.add(product.category);
      }
    });
    this.categories = Array.from(categorySet).sort();
  }

  /**
   * Sort products
   */
  sortProducts() {
    this.products.sort((a, b) => {
      let aValue, bValue;

      switch (this.sortBy) {
        case 'price':
          aValue = parseFloat(a.price) || 0;
          bValue = parseFloat(b.price) || 0;
          break;
        case 'category':
          aValue = a.category || '';
          bValue = b.category || '';
          break;
        case 'name':
        default:
          aValue = this.getLocalizedText(a.name).toLowerCase();
          bValue = this.getLocalizedText(b.name).toLowerCase();
          break;
      }

      if (this.sortOrder === 'desc') {
        return aValue < bValue ? 1 : (aValue > bValue ? -1 : 0);
      } else {
        return aValue > bValue ? 1 : (aValue < bValue ? -1 : 0);
      }
    });
  }

  /**
   * Render the products page
   */
  render() {
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    appContainer.innerHTML = `
      <div class="products-page">
        <!-- Page Header -->
        <section class="page-header">
          <div class="container">
            <div class="page-header-content">
              <h1>${t('products.title')}</h1>
              <p>${t('products.subtitle')}</p>
            </div>
          </div>
        </section>

        <!-- Filters and Controls -->
        <section class="products-controls">
          <div class="container">
            <div class="controls-wrapper">
              <!-- Search -->
              <div class="search-box">
                <input
                  type="text"
                  id="products-search"
                  placeholder="Search products..."
                  data-i18n-placeholder="products.search.placeholder"
                  value="${this.searchQuery}"
                >
                <button class="search-btn" id="search-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </button>
              </div>

              <!-- Category Filter -->
              <div class="filter-dropdown">
                <select id="category-filter">
                  <option value="" data-i18n="products.filter.all_categories">All Categories</option>
                  ${this.categories.map(category => `
                    <option value="${category}" ${category === this.selectedCategory ? 'selected' : ''}>
                      ${this.formatCategoryName(category)}
                    </option>
                  `).join('')}
                </select>
              </div>

              <!-- Sort Options -->
              <div class="sort-controls">
                <select id="sort-select">
                  <option value="name" ${this.sortBy === 'name' ? 'selected' : ''} data-i18n="products.sort.name">Name</option>
                  <option value="price" ${this.sortBy === 'price' ? 'selected' : ''} data-i18n="products.sort.price">Price</option>
                  <option value="category" ${this.sortBy === 'category' ? 'selected' : ''} data-i18n="products.sort.category">Category</option>
                </select>
                <button class="sort-order-btn ${this.sortOrder}" id="sort-order-btn" title="Toggle sort order">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18M7 12h10M12 18h4"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- Results Info -->
            <div class="results-info">
              <span data-i18n="products.results.showing">Showing</span>
              <strong>${this.isLoading ? '...' : this.filteredProducts.length}</strong>
              <span data-i18n="products.results.of">of</span>
              <strong>${this.isLoading ? '...' : this.totalItems}</strong>
              <span data-i18n="products.results.products">products</span>
              ${this.selectedCategory ? `<span class="filter-tag">
                ${this.formatCategoryName(this.selectedCategory)}
                <button class="remove-filter" id="remove-category-filter">×</button>
              </span>` : ''}
            </div>
          </div>
        </section>

        <!-- Products Grid -->
        <section class="products-content">
          <div class="container">
            <div class="products-grid" id="products-grid">
              ${this.renderProductsGrid()}
            </div>

            ${this.filteredProducts.length === 0 && !this.isLoading ? this.renderNoResults() : ''}

            <!-- Pagination -->
            ${this.renderPagination()}
          </div>
        </section>
      </div>
    `;

    this.addStyles();
  }

  /**
   * Render products grid
   */
  renderProductsGrid() {
    if (this.isLoading) {
      return Array.from({ length: 8 }, () => `
        <div class="product-card-skeleton"></div>
      `).join('');
    }

    if (this.filteredProducts.length === 0) {
      return '';
    }

    return this.filteredProducts.map(product => `
      <div class="product-card" data-product-sku="${product.sku}">
        <div class="product-image">
          ${product.images && product.images.length > 0 ? `
            <img src="${product.images[0]}" alt="${this.getLocalizedText(product.name)}" loading="lazy">
          ` : `
            <div class="product-image-placeholder">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21,15 16,10 5,21"/>
              </svg>
            </div>
          `}
          ${product.inventoryCount <= 0 ? `
            <div class="out-of-stock-badge" data-i18n="products.card.out_of_stock">Out of Stock</div>
          ` : product.inventoryCount <= 5 ? `
            <div class="low-stock-badge" data-i18n="products.card.low_stock">Low Stock</div>
          ` : ''}
        </div>

        <div class="product-info">
          <div class="product-category">
            ${this.formatCategoryName(product.category)}
          </div>

          <h3 class="product-name">
            ${this.getLocalizedText(product.name)}
          </h3>

          <p class="product-description">
            ${this.truncateText(this.getLocalizedText(product.description), 100)}
          </p>

          <div class="product-details">
            <div class="product-price">
              $${parseFloat(product.price).toFixed(2)}
            </div>

            ${product.inventoryCount > 0 ? `
              <div class="product-stock">
                <span data-i18n="products.card.in_stock">In Stock</span>
                ${product.inventoryCount <= 5 ? ` (${product.inventoryCount})` : ''}
              </div>
            ` : ''}
          </div>

          <div class="product-actions">
            <button class="btn btn-primary ${product.inventoryCount <= 0 ? 'disabled' : ''}"
                    ${product.inventoryCount <= 0 ? 'disabled' : ''}
                    data-product-sku="${product.sku}">
              <span data-i18n="products.card.view_details">View Details</span>
            </button>

            ${product.inventoryCount > 0 ? `
              <button class="btn btn-outline-primary" data-product-sku="${product.sku}" data-action="inquiry">
                <span data-i18n="products.card.inquire">Inquire</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `).join('');
  }

  /**
   * Render pagination
   */
  renderPagination() {
    if (this.isLoading || this.totalItems <= this.itemsPerPage) {
      return '';
    }

    const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    const currentPage = this.currentPage;

    let paginationHtml = '<div class="pagination">';

    // Previous button
    if (currentPage > 1) {
      paginationHtml += `
        <button class="pagination-btn" data-page="${currentPage - 1}">
          <span data-i18n="pagination.previous">Previous</span>
        </button>
      `;
    }

    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      paginationHtml += `<button class="pagination-btn" data-page="1">1</button>`;
      if (startPage > 2) {
        paginationHtml += `<span class="pagination-dots">...</span>`;
      }
    }

    for (let page = startPage; page <= endPage; page++) {
      paginationHtml += `
        <button class="pagination-btn ${page === currentPage ? 'active' : ''}" data-page="${page}">
          ${page}
        </button>
      `;
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        paginationHtml += `<span class="pagination-dots">...</span>`;
      }
      paginationHtml += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
    }

    // Next button
    if (currentPage < totalPages) {
      paginationHtml += `
        <button class="pagination-btn" data-page="${currentPage + 1}">
          <span data-i18n="pagination.next">Next</span>
        </button>
      `;
    }

    paginationHtml += '</div>';

    return paginationHtml;
  }

  /**
   * Render no results message
   */
  renderNoResults() {
    return `
      <div class="no-results text-center">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
        </svg>
        <h3 data-i18n="products.no_results.title">No products found</h3>
        <p data-i18n="products.no_results.message">
          Try adjusting your search terms or filters.
        </p>
        <div class="no-results-actions">
          <button class="btn btn-primary" id="clear-filters-btn">
            <span data-i18n="products.no_results.clear_filters">Clear All Filters</span>
          </button>
          <a href="/services" class="btn btn-outline-primary" data-nav-link="services">
            <span data-i18n="products.no_results.view_services">View Our Services</span>
          </a>
        </div>
      </div>
    `;
  }

  /**
   * Get localized text from multilingual object
   */
  getLocalizedText(textObject) {
    if (typeof textObject === 'string') return textObject;
    if (!textObject || typeof textObject !== 'object') return '';

    const language = localStorage.getItem('language') || 'en';
    return textObject[language] || textObject.en || Object.values(textObject)[0] || '';
  }

  /**
   * Format category name for display
   */
  formatCategoryName(category) {
    if (!category) return '';
    return category.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  /**
   * Truncate text to specified length
   */
  truncateText(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  /**
   * Render error state
   */
  renderError() {
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    appContainer.innerHTML = `
      <div class="container text-center" style="padding: 4rem 0;">
        <h1 data-i18n="error.title">Unable to load products</h1>
        <p data-i18n="error.message">${this.error || 'An unexpected error occurred.'}</p>
        <button class="btn btn-primary" onclick="location.reload()">
          <span data-i18n="error.retry">Try Again</span>
        </button>
      </div>
    `;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('products-search');
    const searchBtn = document.getElementById('search-btn');

    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(() => {
        this.searchQuery = searchInput.value;
        this.updateUrlAndReload();
      }, 500));

      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.searchQuery = searchInput.value;
          this.updateUrlAndReload();
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        this.searchQuery = searchInput.value;
        this.updateUrlAndReload();
      });
    }

    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', (e) => {
        this.selectedCategory = e.target.value;
        this.currentPage = 1; // Reset to first page
        this.updateUrlAndReload();
      });
    }

    // Sort controls
    const sortSelect = document.getElementById('sort-select');
    const sortOrderBtn = document.getElementById('sort-order-btn');

    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.sortBy = e.target.value;
        this.updateUrlAndReload();
      });
    }

    if (sortOrderBtn) {
      sortOrderBtn.addEventListener('click', () => {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        this.updateUrlAndReload();
      });
    }

    // Remove category filter
    const removeCategoryFilter = document.getElementById('remove-category-filter');
    if (removeCategoryFilter) {
      removeCategoryFilter.addEventListener('click', () => {
        this.selectedCategory = '';
        this.currentPage = 1;
        this.updateUrlAndReload();
      });
    }

    // Clear all filters
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', () => {
        this.selectedCategory = '';
        this.searchQuery = '';
        this.currentPage = 1;
        this.sortBy = 'name';
        this.sortOrder = 'asc';
        this.updateUrlAndReload();
      });
    }

    // Pagination
    const paginationBtns = document.querySelectorAll('.pagination-btn');
    paginationBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const page = parseInt(e.target.closest('.pagination-btn').dataset.page);
        if (page && page !== this.currentPage) {
          this.currentPage = page;
          this.updateUrlAndReload();
        }
      });
    });

    // Product actions
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
      const buttons = card.querySelectorAll('.btn');
      buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const sku = e.target.closest('.btn').dataset.productSku;
          const action = e.target.closest('.btn').dataset.action;

          if (action === 'inquiry') {
            this.handleProductInquiry(sku);
          } else {
            this.handleProductDetails(sku);
          }
        });
      });
    });
  }

  /**
   * Handle product details view
   */
  handleProductDetails(sku) {
    // Navigate to product detail page or show modal
    // For now, we'll show an alert - in a real app, this would navigate to a detail page
    const product = this.products.find(p => p.sku === sku);
    if (product) {
      alert(`Product Details: ${this.getLocalizedText(product.name)}\n\nThis would navigate to a detailed product page.`);
    }
  }

  /**
   * Handle product inquiry
   */
  handleProductInquiry(sku) {
    // Navigate to consultation page with product pre-selected
    const product = this.products.find(p => p.sku === sku);
    if (product) {
      const productName = this.getLocalizedText(product.name);
      window.location.href = `/consultation?product=${sku}&message=${encodeURIComponent(`I'm interested in ${productName}.`)}`;
    }
  }

  /**
   * Update URL with current parameters and reload
   */
  updateUrlAndReload() {
    const params = new URLSearchParams();

    if (this.currentPage > 1) params.set('page', this.currentPage.toString());
    if (this.selectedCategory) params.set('category', this.selectedCategory);
    if (this.searchQuery) params.set('q', this.searchQuery);
    if (this.sortBy !== 'name') params.set('sort', this.sortBy);
    if (this.sortOrder !== 'asc') params.set('order', this.sortOrder);

    const newUrl = `/products${params.toString() ? `?${params.toString()}` : ''}`;

    // Update URL without page reload
    window.history.pushState({}, '', newUrl);

    // Reload data
    this.loadProducts().then(() => {
      const productsGrid = document.getElementById('products-grid');
      if (productsGrid) {
        productsGrid.innerHTML = this.renderProductsGrid();
      }

      // Update results info and pagination
      this.updateResultsInfo();
    });
  }

  /**
   * Update results info display
   */
  updateResultsInfo() {
    const resultsInfo = document.querySelector('.results-info');
    if (resultsInfo) {
      const newContent = `
        <span data-i18n="products.results.showing">Showing</span>
        <strong>${this.filteredProducts.length}</strong>
        <span data-i18n="products.results.of">of</span>
        <strong>${this.totalItems}</strong>
        <span data-i18n="products.results.products">products</span>
        ${this.selectedCategory ? `<span class="filter-tag">
          ${this.formatCategoryName(this.selectedCategory)}
          <button class="remove-filter" id="remove-category-filter">×</button>
        </span>` : ''}
      `;
      resultsInfo.innerHTML = newContent;
    }
  }

  /**
   * Debounce function to limit API calls
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Add products page specific styles
   */
  addStyles() {
    if (document.getElementById('products-page-styles')) return;

    const style = document.createElement('style');
    style.id = 'products-page-styles';
    style.textContent = `
      /* Page Header */
      .page-header {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 3rem 0;
      }

      .page-header-content h1 {
        font-size: 3rem;
        font-weight: 700;
        margin-bottom: 1rem;
        color: white;
      }

      .page-header-content p {
        font-size: 1.25rem;
        opacity: 0.9;
        max-width: 600px;
      }

      /* Controls */
      .products-controls {
        padding: 2rem 0;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
      }

      .controls-wrapper {
        display: grid;
        grid-template-columns: 1fr auto auto;
        gap: 2rem;
        align-items: center;
        margin-bottom: 1rem;
      }

      .search-box {
        display: flex;
        position: relative;
        max-width: 400px;
      }

      .search-box input {
        flex: 1;
        padding: 0.75rem 1rem;
        border: 2px solid #e2e8f0;
        border-radius: 0.5rem;
        font-size: 1rem;
        transition: border-color 0.3s ease;
      }

      .search-box input:focus {
        outline: none;
        border-color: #10b981;
      }

      .search-btn {
        position: absolute;
        right: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: #64748b;
        cursor: pointer;
        padding: 0.5rem;
      }

      .search-btn:hover {
        color: #10b981;
      }

      .filter-dropdown select,
      .sort-controls select {
        padding: 0.75rem 1rem;
        border: 2px solid #e2e8f0;
        border-radius: 0.5rem;
        font-size: 1rem;
        background: white;
        cursor: pointer;
      }

      .sort-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .sort-order-btn {
        padding: 0.75rem;
        background: white;
        border: 2px solid #e2e8f0;
        border-radius: 0.5rem;
        cursor: pointer;
        color: #64748b;
        transition: all 0.3s ease;
      }

      .sort-order-btn:hover,
      .sort-order-btn.desc {
        border-color: #10b981;
        color: #10b981;
      }

      .sort-order-btn.desc svg {
        transform: rotate(180deg);
      }

      .results-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #64748b;
        font-size: 0.875rem;
      }

      .filter-tag {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: #10b981;
        color: white;
        font-size: 0.75rem;
        font-weight: 500;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        margin-left: 1rem;
      }

      .remove-filter {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
      }

      /* Products Content */
      .products-content {
        padding: 3rem 0;
      }

      .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
      }

      /* Product Cards */
      .product-card {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        overflow: hidden;
        transition: all 0.3s ease;
        position: relative;
      }

      .product-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      }

      .product-image {
        position: relative;
        height: 200px;
        overflow: hidden;
        background: #f8fafc;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .product-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .product-image-placeholder {
        color: #cbd5e1;
      }

      .out-of-stock-badge,
      .low-stock-badge {
        position: absolute;
        top: 0.75rem;
        right: 0.75rem;
        font-size: 0.75rem;
        font-weight: 600;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        text-transform: uppercase;
      }

      .out-of-stock-badge {
        background: #ef4444;
        color: white;
      }

      .low-stock-badge {
        background: #f59e0b;
        color: white;
      }

      .product-info {
        padding: 1.5rem;
      }

      .product-category {
        color: #10b981;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        margin-bottom: 0.5rem;
      }

      .product-name {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 0.75rem;
        line-height: 1.3;
      }

      .product-description {
        color: #64748b;
        font-size: 0.875rem;
        line-height: 1.5;
        margin-bottom: 1rem;
      }

      .product-details {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .product-price {
        font-size: 1.25rem;
        font-weight: 700;
        color: #10b981;
      }

      .product-stock {
        font-size: 0.75rem;
        color: #10b981;
        font-weight: 500;
      }

      .product-actions {
        display: flex;
        gap: 0.75rem;
      }

      .product-actions .btn {
        flex: 1;
        font-size: 0.875rem;
        padding: 0.75rem 1rem;
      }

      .btn.disabled {
        background: #f1f5f9;
        color: #cbd5e1;
        border-color: #e2e8f0;
        cursor: not-allowed;
      }

      /* Pagination */
      .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 0.5rem;
        margin-top: 2rem;
      }

      .pagination-btn {
        padding: 0.75rem 1rem;
        border: 1px solid #e2e8f0;
        background: white;
        color: #64748b;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.875rem;
      }

      .pagination-btn:hover {
        border-color: #10b981;
        color: #10b981;
      }

      .pagination-btn.active {
        background: #10b981;
        border-color: #10b981;
        color: white;
      }

      .pagination-dots {
        color: #cbd5e1;
        padding: 0.75rem 0.5rem;
      }

      /* Loading States */
      .product-card-skeleton {
        height: 400px;
        background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s infinite;
        border-radius: 1rem;
      }

      @keyframes skeleton-loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* No Results */
      .no-results {
        padding: 4rem 2rem;
      }

      .no-results svg {
        margin-bottom: 2rem;
        color: #cbd5e1;
      }

      .no-results h3 {
        font-size: 1.5rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: #64748b;
      }

      .no-results p {
        color: #94a3b8;
        margin-bottom: 2rem;
      }

      .no-results-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
      }

      /* Responsive Design */
      @media (max-width: 768px) {
        .controls-wrapper {
          grid-template-columns: 1fr;
          gap: 1rem;
        }

        .search-box {
          max-width: none;
        }

        .results-info {
          flex-wrap: wrap;
        }

        .products-grid {
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .product-actions {
          flex-direction: column;
        }

        .pagination {
          flex-wrap: wrap;
        }

        .page-header-content h1 {
          font-size: 2rem;
        }

        .no-results-actions {
          flex-direction: column;
          align-items: center;
        }
      }

      @media (max-width: 480px) {
        .products-grid {
          grid-template-columns: 1fr;
          gap: 1rem;
        }

        .product-card {
          margin: 0 1rem;
        }

        .btn {
          width: 100%;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Cleanup when leaving the page
   */
  destroy() {
    const style = document.getElementById('products-page-styles');
    if (style) {
      style.remove();
    }
  }
}

export default ProductsPage;