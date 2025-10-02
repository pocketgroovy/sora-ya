/**
 * Homepage Component
 * Main landing page for Sora-ya website with hero section,
 * featured services, and call-to-action elements
 */

import apiService from '../utils/api.js';
import { t } from '../utils/i18n.js';

class HomePage {
  constructor() {
    this.services = [];
    this.isLoading = true;
    this.error = null;
  }

  /**
   * Initialize the homepage
   */
  async init() {
    try {
      await this.loadData();
      this.render();
      this.setupEventListeners();
    } catch (error) {
      console.error('Homepage initialization error:', error);
      this.error = error.message;
      this.renderError();
    }
  }

  /**
   * Load data from API
   */
  async loadData() {
    try {
      this.isLoading = true;

      // Load featured services
      const servicesResponse = await apiService.getFeaturedServices();
      this.services = servicesResponse.data || [];

      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      throw error;
    }
  }

  /**
   * Render the homepage
   */
  render() {
    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    appContainer.innerHTML = `
      <div class="homepage">
        <!-- Hero Section -->
        <section class="hero-section">
          <div class="container">
            <div class="hero-content">
              <h1 class="hero-title">
                ${t('home.hero.title')}
              </h1>
              <p class="hero-subtitle">
                ${t('home.hero.subtitle')}
              </p>
              <div class="hero-actions">
                <a href="/consultation" class="btn btn-primary btn-lg" data-nav-link="consultation">
                  <span>${t('home.hero.cta')}</span>
                </a>
                <a href="/services" class="btn btn-secondary btn-lg" data-nav-link="services">
                  <span>${t('home.hero.learnMore')}</span>
                </a>
              </div>
            </div>
            <div class="hero-image">
              <div class="hero-illustration">
                <svg width="500" height="400" viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="500" height="400" rx="20" fill="#f1f5f9"/>
                  <rect x="50" y="50" width="400" height="300" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
                  <circle cx="100" cy="100" r="30" fill="#3b82f6"/>
                  <rect x="150" y="80" width="200" height="20" rx="10" fill="#e2e8f0"/>
                  <rect x="150" y="110" width="150" height="15" rx="7" fill="#cbd5e1"/>
                  <rect x="70" y="160" width="360" height="2" fill="#e2e8f0"/>
                  <rect x="70" y="190" width="100" height="80" rx="10" fill="#f1f5f9"/>
                  <rect x="190" y="190" width="100" height="80" rx="10" fill="#f1f5f9"/>
                  <rect x="310" y="190" width="100" height="80" rx="10" fill="#f1f5f9"/>
                  <rect x="70" y="290" width="360" height="40" rx="20" fill="#3b82f6"/>
                  <text x="250" y="315" text-anchor="middle" fill="white" font-family="Arial" font-size="14">Get Started</text>
                </svg>
              </div>
            </div>
          </div>
        </section>

        <!-- Features Section -->
        <section class="features-section">
          <div class="container">
            <div class="section-header text-center">
              <h2>${t('home.features.title')}</h2>
              <p>${t('company.description')}</p>
            </div>
            <div class="features-grid">
              <div class="feature-card">
                <div class="feature-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <h3 data-i18n="homepage.features.expertise.title">Technical Expertise</h3>
                <p data-i18n="homepage.features.expertise.description">
                  Over 10 years of experience in cutting-edge technologies and industry best practices
                </p>
              </div>
              <div class="feature-card">
                <div class="feature-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <h3 data-i18n="homepage.features.quality.title">Quality Assurance</h3>
                <p data-i18n="homepage.features.quality.description">
                  Rigorous testing and quality control processes ensure reliable and secure solutions
                </p>
              </div>
              <div class="feature-card">
                <div class="feature-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <h3 data-i18n="homepage.features.support.title">Dedicated Support</h3>
                <p data-i18n="homepage.features.support.description">
                  24/7 support and maintenance to keep your systems running smoothly
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Services Preview Section -->
        <section class="services-preview-section">
          <div class="container">
            <div class="section-header text-center">
              <h2 data-i18n="homepage.services.title">Our Services</h2>
              <p data-i18n="homepage.services.subtitle">
                Comprehensive technology solutions tailored to your business needs
              </p>
            </div>
            <div class="services-grid" id="services-grid">
              ${this.renderServicesGrid()}
            </div>
            <div class="text-center">
              <a href="/services" class="btn btn-outline-primary btn-lg" data-nav-link="services">
                <span data-i18n="homepage.services.view_all">View All Services</span>
              </a>
            </div>
          </div>
        </section>

        <!-- CTA Section -->
        <section class="cta-section">
          <div class="container">
            <div class="cta-content">
              <h2 data-i18n="homepage.cta.title">Ready to Start Your Project?</h2>
              <p data-i18n="homepage.cta.description">
                Get in touch with our experts for a free consultation and project estimate
              </p>
              <div class="cta-actions">
                <a href="/consultation" class="btn btn-primary btn-lg" data-nav-link="consultation">
                  <span data-i18n="homepage.cta.button">Get Free Consultation</span>
                </a>
                <div class="contact-info">
                  <span data-i18n="homepage.cta.contact">Or email us at</span>
                  <a href="mailto:info@sora-ya.com" class="contact-link">info@sora-ya.com</a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    // Add homepage-specific styles
    this.addStyles();
  }

  /**
   * Render services grid
   */
  renderServicesGrid() {
    if (this.isLoading) {
      return `
        <div class="loading-grid">
          <div class="service-card-skeleton"></div>
          <div class="service-card-skeleton"></div>
          <div class="service-card-skeleton"></div>
        </div>
      `;
    }

    if (this.services.length === 0) {
      return `
        <div class="no-services text-center">
          <p data-i18n="homepage.services.no_services">No services available at the moment.</p>
        </div>
      `;
    }

    return this.services.slice(0, 3).map(service => `
      <div class="service-card">
        <div class="service-card-header">
          <h3>${this.getLocalizedText(service.name)}</h3>
          ${service.startingPrice ? `<div class="service-price">From $${service.startingPrice}</div>` : ''}
        </div>
        <div class="service-card-body">
          <p>${this.getLocalizedText(service.description)}</p>
          <ul class="service-features">
            ${service.features ? service.features.slice(0, 3).map(feature => `
              <li>${this.getLocalizedText(feature)}</li>
            `).join('') : ''}
          </ul>
        </div>
        <div class="service-card-footer">
          <a href="/services/${service.serviceCode}" class="btn btn-outline-primary" data-nav-link="services">
            <span data-i18n="homepage.services.learn_more">Learn More</span>
          </a>
        </div>
      </div>
    `).join('');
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
        <h1 data-i18n="error.title">Something went wrong</h1>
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
    // Add any specific homepage event listeners here
    // Most navigation is handled by the router
  }

  /**
   * Add homepage-specific styles
   */
  addStyles() {
    if (document.getElementById('homepage-styles')) return;

    const style = document.createElement('style');
    style.id = 'homepage-styles';
    style.textContent = `
      /* Hero Section */
      .hero-section {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 6rem 0;
        position: relative;
        overflow: hidden;
      }

      .hero-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
        align-items: center;
      }

      .hero-title {
        font-size: 3rem;
        font-weight: 700;
        line-height: 1.2;
        margin-bottom: 1.5rem;
        color: white;
      }

      .hero-subtitle {
        font-size: 1.25rem;
        line-height: 1.6;
        margin-bottom: 2rem;
        opacity: 0.9;
      }

      .hero-actions {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .hero-image {
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .hero-illustration svg {
        max-width: 100%;
        height: auto;
        filter: drop-shadow(0 10px 30px rgba(0,0,0,0.1));
      }

      /* Buttons */
      .btn {
        display: inline-block;
        padding: 0.75rem 1.5rem;
        font-size: 1rem;
        font-weight: 600;
        text-align: center;
        text-decoration: none;
        border: 2px solid transparent;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
        line-height: 1.5;
      }

      .btn-lg {
        padding: 1rem 2rem;
        font-size: 1.125rem;
      }

      .btn-primary {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
      }

      .btn-primary:hover {
        background: #2563eb;
        border-color: #2563eb;
        text-decoration: none;
        color: white;
      }

      .btn-secondary {
        background: transparent;
        color: white;
        border-color: white;
      }

      .btn-secondary:hover {
        background: white;
        color: #3b82f6;
        text-decoration: none;
      }

      .btn-outline-primary {
        background: transparent;
        color: #3b82f6;
        border-color: #3b82f6;
      }

      .btn-outline-primary:hover {
        background: #3b82f6;
        color: white;
        text-decoration: none;
      }

      /* Sections */
      .features-section,
      .services-preview-section {
        padding: 4rem 0;
      }

      .cta-section {
        padding: 4rem 0;
        background: #f8fafc;
      }

      .section-header {
        margin-bottom: 3rem;
      }

      .section-header h2 {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }

      .section-header p {
        font-size: 1.125rem;
        color: #64748b;
        max-width: 600px;
        margin: 0 auto;
      }

      /* Features Grid */
      .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
      }

      .feature-card {
        text-align: center;
        padding: 2rem;
        background: white;
        border-radius: 1rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }

      .feature-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      }

      .feature-icon {
        display: inline-block;
        padding: 1rem;
        background: #f0f9ff;
        border-radius: 50%;
        color: #3b82f6;
        margin-bottom: 1.5rem;
      }

      .feature-card h3 {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: 1rem;
      }

      .feature-card p {
        color: #64748b;
        line-height: 1.6;
      }

      /* Services Grid */
      .services-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
      }

      .service-card {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        overflow: hidden;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }

      .service-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      }

      .service-card-header {
        padding: 1.5rem;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .service-card-header h3 {
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0;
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

      .service-card-footer {
        padding: 1.5rem;
        border-top: 1px solid #e2e8f0;
        background: #f8fafc;
      }

      /* CTA Section */
      .cta-content {
        text-align: center;
        max-width: 600px;
        margin: 0 auto;
      }

      .cta-content h2 {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }

      .cta-content p {
        font-size: 1.125rem;
        color: #64748b;
        margin-bottom: 2rem;
      }

      .cta-actions {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }

      .contact-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #64748b;
        font-size: 0.875rem;
      }

      .contact-link {
        color: #3b82f6;
        font-weight: 600;
      }

      /* Loading States */
      .loading-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
        gap: 2rem;
      }

      .service-card-skeleton {
        height: 300px;
        background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s infinite;
        border-radius: 1rem;
      }

      @keyframes skeleton-loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* Responsive Design */
      @media (max-width: 768px) {
        .hero-content {
          grid-template-columns: 1fr;
          text-align: center;
          gap: 2rem;
        }

        .hero-title {
          font-size: 2rem;
        }

        .hero-actions {
          justify-content: center;
        }

        .features-grid,
        .services-grid {
          grid-template-columns: 1fr;
        }

        .section-header h2 {
          font-size: 2rem;
        }

        .cta-content h2 {
          font-size: 2rem;
        }
      }

      @media (max-width: 480px) {
        .hero-section {
          padding: 3rem 0;
        }

        .hero-title {
          font-size: 1.75rem;
        }

        .hero-actions {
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
   * Refresh data and re-render
   */
  async refresh() {
    await this.loadData();
    const servicesGrid = document.getElementById('services-grid');
    if (servicesGrid) {
      servicesGrid.innerHTML = this.renderServicesGrid();
    }
  }

  /**
   * Cleanup when leaving the page
   */
  destroy() {
    const style = document.getElementById('homepage-styles');
    if (style) {
      style.remove();
    }
  }
}

export default HomePage;