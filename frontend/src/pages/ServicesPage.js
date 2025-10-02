/**
 * Services Page Component
 * Displays all services with filtering, search, and detailed information
 * Supports viewing individual service details and requesting consultations
 */

import apiService from '../utils/api.js';
import router from '../utils/router.js';
import { t } from '../utils/i18n.js';

class ServicesPage {
  constructor() {
    this.services = [];
    this.filteredServices = [];
    this.searchQuery = '';
    this.selectedService = null;
    this.isLoading = true;
    this.error = null;
    this.currentView = 'list'; // 'list' or 'detail'
  }

  /**
   * Initialize the services page
   * @param {Object} params - Route parameters
   */
  async init(params = {}) {
    try {
      // Check if we're viewing a specific service
      if (params.serviceCode) {
        this.currentView = 'detail';
        await this.loadServiceDetail(params.serviceCode);
      } else {
        this.currentView = 'list';
        await this.loadServices();
      }

      this.render();
      this.setupEventListeners();
    } catch (error) {
      console.error('Services page initialization error:', error);
      this.error = error.message;
      this.renderError();
    }
  }

  /**
   * Load all services
   */
  async loadServices() {
    try {
      this.isLoading = true;

      const response = await apiService.getServices();
      this.services = response.data || [];
      this.filteredServices = [...this.services];

      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      throw error;
    }
  }

  /**
   * Load specific service details
   */
  async loadServiceDetail(serviceCode) {
    try {
      this.isLoading = true;

      const response = await apiService.getService(serviceCode);
      this.selectedService = response.data;

      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      throw error;
    }
  }

  /**
   * Render the services page
   */
  render() {
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    if (this.currentView === 'detail' && this.selectedService) {
      this.renderServiceDetail();
    } else {
      this.renderServicesList();
    }

    this.addStyles();
  }

  /**
   * Render services list view
   */
  renderServicesList() {
    const appContainer = document.getElementById('app');

    appContainer.innerHTML = `
      <div class="services-page">
        <!-- Page Header -->
        <section class="page-header">
          <div class="container">
            <div class="page-header-content">
              <h1>${t('services.title')}</h1>
              <p>${t('services.subtitle')}</p>
            </div>
          </div>
        </section>

        <!-- Search and Filter -->
        <section class="services-controls">
          <div class="container">
            <div class="controls-wrapper">
              <div class="search-box">
                <input
                  type="text"
                  id="services-search"
                  placeholder="Search services..."
                  data-i18n-placeholder="services.search.placeholder"
                  value="${this.searchQuery}"
                >
                <button class="search-btn" id="search-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </button>
              </div>
              <div class="view-toggle">
                <button class="view-btn active" data-view="grid" id="grid-view-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                  </svg>
                </button>
                <button class="view-btn" data-view="list" id="list-view-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="8" y1="6" x2="21" y2="6"/>
                    <line x1="8" y1="12" x2="21" y2="12"/>
                    <line x1="8" y1="18" x2="21" y2="18"/>
                    <line x1="3" y1="6" x2="3.01" y2="6"/>
                    <line x1="3" y1="12" x2="3.01" y2="12"/>
                    <line x1="3" y1="18" x2="3.01" y2="18"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Services Grid -->
        <section class="services-content">
          <div class="container">
            <div class="services-grid grid-view" id="services-grid">
              ${this.renderServicesGrid()}
            </div>
            ${this.filteredServices.length === 0 && !this.isLoading ? this.renderNoResults() : ''}
          </div>
        </section>
      </div>
    `;
  }

  /**
   * Render service detail view
   */
  renderServiceDetail() {
    const appContainer = document.getElementById('app');
    const service = this.selectedService;

    appContainer.innerHTML = `
      <div class="service-detail-page">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
          <div class="container">
            <a href="/services" data-nav-link="services" data-i18n="services.breadcrumb.services">Services</a>
            <span class="breadcrumb-separator">/</span>
            <span class="breadcrumb-current">${this.getLocalizedText(service.name)}</span>
          </div>
        </nav>

        <!-- Service Header -->
        <section class="service-header">
          <div class="container">
            <div class="service-header-content">
              <div class="service-info">
                <h1>${this.getLocalizedText(service.name)}</h1>
                <p class="service-summary">${this.getLocalizedText(service.description)}</p>
                ${service.startingPrice ? `
                  <div class="service-pricing">
                    <span class="price-label" data-i18n="services.detail.starting_from">Starting from</span>
                    <span class="price-value">$${service.startingPrice}</span>
                  </div>
                ` : ''}
                <div class="service-actions">
                  <a href="/consultation?service=${service.serviceCode}" class="btn btn-primary btn-lg" data-nav-link="consultation">
                    <span data-i18n="services.detail.request_consultation">Request Consultation</span>
                  </a>
                  <button class="btn btn-outline-secondary btn-lg" id="contact-btn">
                    <span data-i18n="services.detail.contact_us">Contact Us</span>
                  </button>
                </div>
              </div>
              <div class="service-visual">
                <div class="service-illustration">
                  <svg width="400" height="300" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="400" height="300" rx="15" fill="#f1f5f9"/>
                    <rect x="50" y="50" width="300" height="200" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
                    <circle cx="100" cy="100" r="20" fill="#3b82f6"/>
                    <rect x="140" y="85" width="150" height="15" rx="7" fill="#e2e8f0"/>
                    <rect x="140" y="105" width="100" height="10" rx="5" fill="#cbd5e1"/>
                    <rect x="70" y="140" width="260" height="1" fill="#e2e8f0"/>
                    <rect x="70" y="160" width="80" height="60" rx="8" fill="#f8fafc"/>
                    <rect x="160" y="160" width="80" height="60" rx="8" fill="#f8fafc"/>
                    <rect x="250" y="160" width="80" height="60" rx="8" fill="#f8fafc"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Service Details -->
        <section class="service-details">
          <div class="container">
            <div class="details-grid">
              <!-- Features -->
              ${service.features && service.features.length > 0 ? `
                <div class="detail-section">
                  <h3 data-i18n="services.detail.features">Key Features</h3>
                  <ul class="features-list">
                    ${service.features.map(feature => `
                      <li>${this.getLocalizedText(feature)}</li>
                    `).join('')}
                  </ul>
                </div>
              ` : ''}

              <!-- Technologies -->
              ${service.technologies && service.technologies.length > 0 ? `
                <div class="detail-section">
                  <h3 data-i18n="services.detail.technologies">Technologies</h3>
                  <div class="technologies-list">
                    ${service.technologies.map(tech => `
                      <span class="tech-tag">${tech}</span>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Process -->
              ${service.process && service.process.length > 0 ? `
                <div class="detail-section full-width">
                  <h3 data-i18n="services.detail.process">Our Process</h3>
                  <div class="process-steps">
                    ${service.process.map((step, index) => `
                      <div class="process-step">
                        <div class="step-number">${index + 1}</div>
                        <div class="step-content">
                          <h4>${this.getLocalizedText(step.title)}</h4>
                          <p>${this.getLocalizedText(step.description)}</p>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        </section>

        <!-- Related Services -->
        <section class="related-services">
          <div class="container">
            <h3 data-i18n="services.detail.related_services">Related Services</h3>
            <div class="related-services-grid">
              <!-- This would be populated with other services -->
              <div class="text-center">
                <a href="/services" class="btn btn-outline-primary" data-nav-link="services">
                  <span data-i18n="services.detail.view_all_services">View All Services</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /**
   * Render services grid
   */
  renderServicesGrid() {
    if (this.isLoading) {
      return Array.from({ length: 6 }, () => `
        <div class="service-card-skeleton"></div>
      `).join('');
    }

    if (this.filteredServices.length === 0) {
      return '';
    }

    return this.filteredServices.map(service => `
      <div class="service-card" data-service-code="${service.serviceCode}">
        <div class="service-card-header">
          <h3>${this.getLocalizedText(service.name)}</h3>
          ${service.startingPrice ? `
            <div class="service-price">From $${service.startingPrice}</div>
          ` : ''}
          ${service.isFeatured ? `
            <div class="featured-badge" data-i18n="services.card.featured">Featured</div>
          ` : ''}
        </div>
        <div class="service-card-body">
          <p>${this.getLocalizedText(service.description)}</p>
          ${service.features ? `
            <ul class="service-features">
              ${service.features.slice(0, 4).map(feature => `
                <li>${this.getLocalizedText(feature)}</li>
              `).join('')}
            </ul>
          ` : ''}
          ${service.technologies ? `
            <div class="service-technologies">
              ${service.technologies.slice(0, 5).map(tech => `
                <span class="tech-pill">${tech}</span>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="service-card-footer">
          <a href="/services/${service.serviceCode}" class="btn btn-primary" data-nav-link="services">
            <span data-i18n="services.card.learn_more">Learn More</span>
          </a>
          <a href="/consultation?service=${service.serviceCode}" class="btn btn-outline-primary" data-nav-link="consultation">
            <span data-i18n="services.card.get_quote">Get Quote</span>
          </a>
        </div>
      </div>
    `).join('');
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
        <h3 data-i18n="services.no_results.title">No services found</h3>
        <p data-i18n="services.no_results.message">
          Try adjusting your search terms or browse all our services.
        </p>
        <button class="btn btn-primary" id="clear-search-btn">
          <span data-i18n="services.no_results.clear_search">Clear Search</span>
        </button>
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
   * Render error state
   */
  renderError() {
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    appContainer.innerHTML = `
      <div class="container text-center" style="padding: 4rem 0;">
        <h1 data-i18n="error.title">Unable to load services</h1>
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
    const searchInput = document.getElementById('services-search');
    const searchBtn = document.getElementById('search-btn');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.filterServices();
      });

      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.filterServices();
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        this.filterServices();
      });
    }

    // View toggle
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    const servicesGrid = document.getElementById('services-grid');

    if (gridViewBtn) {
      gridViewBtn.addEventListener('click', () => {
        this.setView('grid', gridViewBtn, listViewBtn, servicesGrid);
      });
    }

    if (listViewBtn) {
      listViewBtn.addEventListener('click', () => {
        this.setView('list', listViewBtn, gridViewBtn, servicesGrid);
      });
    }

    // Clear search
    const clearSearchBtn = document.getElementById('clear-search-btn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        this.searchQuery = '';
        const searchInput = document.getElementById('services-search');
        if (searchInput) searchInput.value = '';
        this.filterServices();
      });
    }

    // Contact button (service detail)
    const contactBtn = document.getElementById('contact-btn');
    if (contactBtn) {
      contactBtn.addEventListener('click', () => {
        window.location.href = 'mailto:info@sora-ya.com?subject=Service Inquiry';
      });
    }
  }

  /**
   * Filter services based on search query
   */
  filterServices() {
    const query = this.searchQuery.toLowerCase().trim();

    if (!query) {
      this.filteredServices = [...this.services];
    } else {
      this.filteredServices = this.services.filter(service => {
        const name = this.getLocalizedText(service.name).toLowerCase();
        const description = this.getLocalizedText(service.description).toLowerCase();
        const features = service.features ?
          service.features.map(f => this.getLocalizedText(f).toLowerCase()).join(' ') : '';
        const technologies = service.technologies ?
          service.technologies.join(' ').toLowerCase() : '';

        return name.includes(query) ||
               description.includes(query) ||
               features.includes(query) ||
               technologies.includes(query);
      });
    }

    // Update the services grid
    const servicesGrid = document.getElementById('services-grid');
    if (servicesGrid) {
      servicesGrid.innerHTML = this.renderServicesGrid();
    }
  }

  /**
   * Set view mode (grid or list)
   */
  setView(viewType, activeBtn, inactiveBtn, gridElement) {
    // Update button states
    activeBtn.classList.add('active');
    inactiveBtn.classList.remove('active');

    // Update grid class
    if (gridElement) {
      gridElement.className = `services-grid ${viewType}-view`;
    }
  }

  /**
   * Add services page specific styles
   */
  addStyles() {
    if (document.getElementById('services-page-styles')) return;

    const style = document.createElement('style');
    style.id = 'services-page-styles';
    style.textContent = `
      /* Page Header */
      .page-header {
        background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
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
      .services-controls {
        padding: 2rem 0;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
      }

      .controls-wrapper {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 2rem;
      }

      .search-box {
        display: flex;
        flex: 1;
        max-width: 400px;
        position: relative;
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
        border-color: #3b82f6;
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
        color: #3b82f6;
      }

      .view-toggle {
        display: flex;
        gap: 0.5rem;
      }

      .view-btn {
        padding: 0.5rem;
        background: none;
        border: 2px solid #e2e8f0;
        border-radius: 0.25rem;
        color: #64748b;
        cursor: pointer;
        transition: all 0.3s ease;
      }

      .view-btn:hover,
      .view-btn.active {
        border-color: #3b82f6;
        color: #3b82f6;
      }

      /* Services Content */
      .services-content {
        padding: 3rem 0;
      }

      .services-grid {
        display: grid;
        gap: 2rem;
      }

      .services-grid.grid-view {
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      }

      .services-grid.list-view {
        grid-template-columns: 1fr;
      }

      .services-grid.list-view .service-card {
        display: flex;
        flex-direction: row;
      }

      .services-grid.list-view .service-card-header,
      .services-grid.list-view .service-card-body,
      .services-grid.list-view .service-card-footer {
        flex: 1;
      }

      /* Service Cards */
      .service-card {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        overflow: hidden;
        transition: all 0.3s ease;
        position: relative;
      }

      .service-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      }

      .featured-badge {
        position: absolute;
        top: 1rem;
        right: 1rem;
        background: #f59e0b;
        color: white;
        font-size: 0.75rem;
        font-weight: 600;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        text-transform: uppercase;
      }

      .service-card-header {
        padding: 1.5rem;
        border-bottom: 1px solid #e2e8f0;
      }

      .service-card-header h3 {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
      }

      .service-price {
        color: #3b82f6;
        font-weight: 600;
        font-size: 0.875rem;
      }

      .service-card-body {
        padding: 1.5rem;
      }

      .service-card-body p {
        color: #64748b;
        margin-bottom: 1rem;
        line-height: 1.6;
      }

      .service-features {
        list-style: none;
        padding: 0;
        margin: 0 0 1rem 0;
      }

      .service-features li {
        padding: 0.25rem 0;
        color: #64748b;
        font-size: 0.875rem;
      }

      .service-features li::before {
        content: "✓";
        color: #10b981;
        font-weight: bold;
        margin-right: 0.5rem;
      }

      .service-technologies {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }

      .tech-pill {
        background: #f1f5f9;
        color: #475569;
        font-size: 0.75rem;
        font-weight: 500;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
      }

      .service-card-footer {
        padding: 1.5rem;
        border-top: 1px solid #e2e8f0;
        background: #f8fafc;
        display: flex;
        gap: 1rem;
      }

      .service-card-footer .btn {
        flex: 1;
      }

      /* Service Detail */
      .breadcrumb {
        padding: 1rem 0;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
      }

      .breadcrumb a {
        color: #3b82f6;
        text-decoration: none;
      }

      .breadcrumb-separator {
        margin: 0 0.5rem;
        color: #64748b;
      }

      .breadcrumb-current {
        color: #64748b;
      }

      .service-header {
        padding: 4rem 0;
        background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      }

      .service-header-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
        align-items: center;
      }

      .service-info h1 {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }

      .service-summary {
        font-size: 1.125rem;
        color: #64748b;
        margin-bottom: 2rem;
        line-height: 1.6;
      }

      .service-pricing {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 2rem;
      }

      .price-label {
        color: #64748b;
        font-size: 0.875rem;
      }

      .price-value {
        color: #3b82f6;
        font-size: 1.5rem;
        font-weight: 700;
      }

      .service-actions {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .service-visual {
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .service-illustration svg {
        max-width: 100%;
        height: auto;
        filter: drop-shadow(0 10px 30px rgba(0,0,0,0.1));
      }

      .service-details {
        padding: 4rem 0;
      }

      .details-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 3rem;
      }

      .detail-section.full-width {
        grid-column: 1 / -1;
      }

      .detail-section h3 {
        font-size: 1.5rem;
        font-weight: 600;
        margin-bottom: 1.5rem;
      }

      .features-list {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .features-list li {
        padding: 0.5rem 0;
        color: #64748b;
        border-bottom: 1px solid #f1f5f9;
      }

      .features-list li::before {
        content: "✓";
        color: #10b981;
        font-weight: bold;
        margin-right: 0.75rem;
      }

      .technologies-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .tech-tag {
        background: #3b82f6;
        color: white;
        font-size: 0.875rem;
        font-weight: 500;
        padding: 0.5rem 1rem;
        border-radius: 0.5rem;
      }

      .process-steps {
        display: flex;
        flex-direction: column;
        gap: 2rem;
      }

      .process-step {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
      }

      .step-number {
        flex-shrink: 0;
        width: 3rem;
        height: 3rem;
        background: #3b82f6;
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.125rem;
      }

      .step-content h4 {
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
      }

      .step-content p {
        color: #64748b;
        line-height: 1.6;
      }

      .related-services {
        padding: 4rem 0;
        background: #f8fafc;
      }

      .related-services h3 {
        text-align: center;
        font-size: 2rem;
        font-weight: 700;
        margin-bottom: 2rem;
      }

      /* Loading States */
      .service-card-skeleton {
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

      /* Responsive Design */
      @media (max-width: 768px) {
        .controls-wrapper {
          flex-direction: column;
          align-items: stretch;
          gap: 1rem;
        }

        .search-box {
          max-width: none;
        }

        .view-toggle {
          justify-content: center;
        }

        .services-grid.grid-view {
          grid-template-columns: 1fr;
        }

        .services-grid.list-view .service-card {
          flex-direction: column;
        }

        .service-header-content {
          grid-template-columns: 1fr;
          text-align: center;
          gap: 2rem;
        }

        .service-info h1 {
          font-size: 2rem;
        }

        .service-actions {
          justify-content: center;
        }

        .details-grid {
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        .process-steps {
          gap: 1.5rem;
        }

        .process-step {
          flex-direction: column;
          text-align: center;
        }

        .page-header-content h1 {
          font-size: 2rem;
        }
      }

      @media (max-width: 480px) {
        .service-card-footer {
          flex-direction: column;
        }

        .service-actions {
          flex-direction: column;
          align-items: center;
        }

        .btn {
          width: 100%;
          max-width: 280px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Cleanup when leaving the page
   */
  destroy() {
    const style = document.getElementById('services-page-styles');
    if (style) {
      style.remove();
    }
  }
}

export default ServicesPage;