/**
 * Main Application Entry Point
 * Initializes the SPA with routing, language support, and page components
 */

// Early debug output
console.log('MAIN.JS: Starting to load...');
console.log('MAIN.JS: Window object exists:', typeof window !== 'undefined');
console.log('MAIN.JS: Document exists:', typeof document !== 'undefined');

import router from './utils/router.js';
import { initI18n, t, setLanguage } from './utils/i18n.js';

console.log('MAIN.JS: Imports completed');

// Import page components
import HomePage from './pages/HomePage.js';
import ServicesPage from './pages/ServicesPage.js';
import ProductsPage from './pages/ProductsPage.js';
import ConsultationPage from './pages/ConsultationPage.js';

class App {
  constructor() {
    this.currentPage = null;
    this.isInitialized = false;
  }

  /**
   * Initialize the application
   */
  async init() {
    if (this.isInitialized) return;

    try {
      console.log('Sora-ya Frontend starting...');

      // Initialize internationalization
      await this.initializeI18n();
      console.log('I18n initialized');

      // Setup router and routes
      this.setupRoutes();
      console.log('Routes setup completed');

      // Setup language switching
      this.setupLanguageSwitching();
      console.log('Language switching setup completed');

      // Setup global event handlers
      this.setupGlobalHandlers();
      console.log('Global handlers setup completed');

      this.isInitialized = true;
      console.log('Sora-ya Frontend initialized successfully');

      // Initialize router to handle current route
      console.log('Current URL:', window.location.pathname);
      console.log('Starting router...');

      // Initialize router now that everything is set up
      router.init();

      // Initialize navigation links and language switcher
      setTimeout(() => {
        const currentLang = this.getCurrentLanguageFromURL();
        this.updateNavigationLinks(currentLang);
        this.updateLanguageSwitcherDisplay(currentLang);

        const toggleBtn = document.getElementById('language-toggle');
        const switcher = document.getElementById('language-switcher');
        console.log('Language toggle button found:', !!toggleBtn);
        console.log('Language switcher found:', !!switcher);
        console.log('Initial language set to:', currentLang);
      }, 100);

    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.showError('Failed to initialize application. Please refresh the page.');
    }
  }

  /**
   * Initialize internationalization system
   */
  async initializeI18n() {
    // Extract language from URL or use default
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);
    const initialLanguage = (match && ['en', 'ja'].includes(match[1])) ? match[1] : 'en';

    // Initialize i18n system
    await initI18n(initialLanguage);

    // Set document language
    document.documentElement.lang = initialLanguage;

    console.log('Internationalization initialized with language:', initialLanguage);
  }

  /**
   * Setup application routes
   */
  setupRoutes() {
    // Homepage
    router.register('/', {
      render: async () => {
        await this.renderPage(HomePage);
      }
    }, {
      name: 'home',
      meta: { title: 'Home' }
    });

    // Services page
    router.register('/services', {
      render: async () => {
        await this.renderPage(ServicesPage);
      }
    }, {
      name: 'services',
      meta: { title: 'Services' }
    });

    // Products page
    router.register('/products', {
      render: async () => {
        await this.renderPage(ProductsPage);
      }
    }, {
      name: 'products',
      meta: { title: 'Products' }
    });

    // Consultation page
    router.register('/consultation', {
      render: async () => {
        await this.renderPage(ConsultationPage);
      }
    }, {
      name: 'consultation',
      meta: { title: 'Consultation' }
    });

    // 404 Not Found
    router.register('*', {
      render: async () => {
        await this.render404();
      }
    }, {
      name: 'not-found',
      meta: { title: 'Page Not Found' }
    });

    console.log('Routes registered successfully');
  }

  /**
   * Setup language switching functionality
   */
  setupLanguageSwitching() {
    console.log('Setting up language switching...');

    // Listen for language change events
    router.afterEach((route) => {
      this.updatePageLanguage();
      this.updatePageTitle(route);
    });

    // Simple language toggle functionality
    document.addEventListener('click', async (e) => {
      console.log('Click detected on:', e.target);

      // Handle language toggle button
      const languageToggle = e.target.closest('#language-toggle');
      if (languageToggle) {
        e.preventDefault();
        e.stopPropagation();
        console.log('Language toggle clicked');
        this.toggleLanguageDropdown();
        return;
      }

      // Handle language option clicks
      const languageOption = e.target.closest('.language-option');
      if (languageOption) {
        e.preventDefault();
        e.stopPropagation();
        const newLanguage = languageOption.getAttribute('data-language');
        console.log('Language option clicked:', newLanguage);
        if (newLanguage) {
          await this.changeLanguage(newLanguage);
          this.closeLanguageDropdown();
        }
        return;
      }

      // Close dropdown if clicking outside
      const languageSwitcher = document.getElementById('language-switcher');
      if (languageSwitcher && !languageSwitcher.contains(e.target)) {
        this.closeLanguageDropdown();
      }
    });

    console.log('Language switching setup complete');
  }

  /**
   * Toggle language dropdown
   */
  toggleLanguageDropdown() {
    const languageSwitcher = document.getElementById('language-switcher');
    if (!languageSwitcher) {
      console.warn('Language switcher not found');
      return;
    }

    const isOpen = languageSwitcher.classList.contains('open');
    console.log('Toggling dropdown, currently open:', isOpen);

    if (isOpen) {
      this.closeLanguageDropdown();
    } else {
      this.openLanguageDropdown();
    }
  }

  /**
   * Open language dropdown
   */
  openLanguageDropdown() {
    console.log('Opening language dropdown');
    const languageSwitcher = document.getElementById('language-switcher');
    const languageToggle = document.getElementById('language-toggle');

    if (languageSwitcher) {
      languageSwitcher.classList.add('open');
    }
    if (languageToggle) {
      languageToggle.setAttribute('aria-expanded', 'true');
    }
  }

  /**
   * Close language dropdown
   */
  closeLanguageDropdown() {
    console.log('Closing language dropdown');
    const languageSwitcher = document.getElementById('language-switcher');
    const languageToggle = document.getElementById('language-toggle');

    if (languageSwitcher) {
      languageSwitcher.classList.remove('open');
    }
    if (languageToggle) {
      languageToggle.setAttribute('aria-expanded', 'false');
    }
  }

  /**
   * Setup global event handlers
   */
  setupGlobalHandlers() {
    // Global error handler
    window.addEventListener('error', (e) => {
      console.error('Global error:', e.error);
      this.showError('An unexpected error occurred.');
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (e) => {
      console.error('Unhandled promise rejection:', e.reason);
      this.showError('An unexpected error occurred.');
      e.preventDefault();
    });

    // Handle back/forward navigation
    window.addEventListener('popstate', () => {
      this.updatePageLanguage();
    });

    // Handle online/offline status
    window.addEventListener('online', () => {
      this.hideOfflineNotice();
    });

    window.addEventListener('offline', () => {
      this.showOfflineNotice();
    });

    console.log('Global event handlers setup complete');
  }

  /**
   * Render a page component
   */
  async renderPage(PageComponent) {
    try {
      // Cleanup previous page
      if (this.currentPage && typeof this.currentPage.destroy === 'function') {
        this.currentPage.destroy();
      }

      // Show loading state
      this.showLoading();

      // Create and render new page
      this.currentPage = new PageComponent();
      await this.currentPage.render();

      // Hide loading state
      this.hideLoading();

      // Update meta tags
      this.updateMetaTags();

      // Scroll to top for new page
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
      console.error('Error rendering page:', error);
      this.hideLoading();
      this.showError('Failed to load page. Please try again.');
    }
  }

  /**
   * Render 404 page
   */
  async render404() {
    const container = document.getElementById('app');
    if (container) {
      container.innerHTML = `
        <div class="error-page">
          <div class="container text-center" style="padding: 4rem 1rem;">
            <div class="error-icon" style="font-size: 4rem; color: var(--color-primary); margin-bottom: 2rem;">
              🔍
            </div>
            <h1 style="font-size: 3rem; font-weight: 700; color: var(--color-primary); margin-bottom: 1rem;">
              404
            </h1>
            <h2 style="font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem;">
              ${t('errors.pageNotFound')}
            </h2>
            <p style="font-size: 1.1rem; color: var(--color-text-secondary); margin-bottom: 2rem; max-width: 500px; margin-left: auto; margin-right: auto;">
              ${t('errors.pageNotFoundMessage')}
            </p>
            <div class="error-actions" style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
              <a href="/" data-nav-link class="btn btn-primary">
                ${t('common.goHome')}
              </a>
              <button type="button" onclick="history.back()" class="btn btn-secondary">
                ${t('common.goBack')}
              </button>
            </div>
          </div>
        </div>

        <style>
          .error-page {
            min-height: 70vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .btn {
            padding: 0.75rem 2rem;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 500;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            transition: all 0.2s ease;
            cursor: pointer;
          }

          .btn-primary {
            background: var(--color-primary);
            color: white;
          }

          .btn-primary:hover {
            background: var(--color-primary-dark);
            transform: translateY(-1px);
          }

          .btn-secondary {
            background: transparent;
            color: var(--color-text-secondary);
            border: 2px solid var(--color-border);
          }

          .btn-secondary:hover {
            border-color: var(--color-primary);
            color: var(--color-primary);
          }

          @media (max-width: 768px) {
            .error-actions {
              flex-direction: column;
              align-items: center;
            }

            .btn {
              width: 200px;
              justify-content: center;
            }
          }
        </style>
      `;
    }
  }

  /**
   * Change application language
   */
  async changeLanguage(newLanguage) {
    if (!['en', 'ja'].includes(newLanguage)) {
      console.warn('Unsupported language:', newLanguage);
      return;
    }

    try {
      console.log('Changing language to:', newLanguage);

      // Set new language in i18n system
      await setLanguage(newLanguage);

      // Update document language
      document.documentElement.lang = newLanguage;

      // Update router language
      router.setLanguage(newLanguage);

      // Re-render the current page to update content
      if (this.currentPage && typeof this.currentPage.render === 'function') {
        await this.currentPage.render();
      }

      // Update page language elements
      this.updatePageLanguage();

      // Update language switcher display
      this.updateLanguageSwitcherDisplay(newLanguage);

      // Update navigation links with language prefix
      this.updateNavigationLinks(newLanguage);

      console.log('Language changed to:', newLanguage);

    } catch (error) {
      console.error('Failed to change language:', error);
      this.showError('Failed to change language. Please try again.');
    }
  }

  /**
   * Update language switcher display
   */
  updateLanguageSwitcherDisplay(language) {
    const currentLanguageElement = document.querySelector('.current-language');
    const languageOptions = document.querySelectorAll('.language-option');

    if (currentLanguageElement) {
      currentLanguageElement.textContent = language.toUpperCase();
    }

    // Update active state of language options
    languageOptions.forEach(option => {
      const optionLanguage = option.dataset.language;
      if (optionLanguage) {
        option.classList.toggle('active', optionLanguage === language);
        option.setAttribute('aria-pressed', optionLanguage === language);
      }
    });
  }

  /**
   * Update navigation links (router handles language prefixes automatically)
   */
  updateNavigationLinks(language) {
    const navLinks = document.querySelectorAll('[data-nav-link]');

    navLinks.forEach(link => {
      const navTarget = link.getAttribute('data-nav-link');
      let newHref = '/';

      // Map nav targets to base paths (no language prefix, router will handle that)
      switch (navTarget) {
        case 'home':
          newHref = '/';
          break;
        case 'services':
          newHref = '/services';
          break;
        case 'products':
          newHref = '/products';
          break;
        case 'consultation':
          newHref = '/consultation';
          break;
        default:
          newHref = `/${navTarget}`;
      }

      // Don't add language prefix - let the router handle it
      link.setAttribute('href', newHref);
    });
  }

  /**
   * Get current language from URL
   */
  getCurrentLanguageFromURL() {
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);
    return (match && ['en', 'ja'].includes(match[1])) ? match[1] : 'en';
  }

  /**
   * Update page language-specific elements
   */
  updatePageLanguage() {
    // Extract current language from URL
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);
    const currentLanguage = (match && ['en', 'ja'].includes(match[1])) ? match[1] : 'en';

    // Update language switcher active states
    document.querySelectorAll('[data-language]').forEach(link => {
      const linkLanguage = link.getAttribute('data-language');
      if (linkLanguage === currentLanguage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    // Update HTML lang attribute
    document.documentElement.lang = currentLanguage;
  }

  /**
   * Update page title based on route
   */
  updatePageTitle(route) {
    if (route && route.route && route.route.meta && route.route.meta.title) {
      const titleKey = `pages.${route.route.meta.title.toLowerCase()}`;
      const pageTitle = t(titleKey);
      const companyName = t('company.name');
      document.title = `${pageTitle} | ${companyName}`;
    }
  }

  /**
   * Update meta tags
   */
  updateMetaTags() {
    // Update description
    const description = t('meta.description');
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    } else {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      metaDesc.content = description;
      document.head.appendChild(metaDesc);
    }

    // Update og:description
    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', description);
    } else {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      ogDesc.content = description;
      document.head.appendChild(ogDesc);
    }

    // Update og:title
    const title = document.title;
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    } else {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      ogTitle.content = title;
      document.head.appendChild(ogTitle);
    }
  }

  /**
   * Show loading state
   */
  showLoading() {
    const existingLoader = document.getElementById('app-loader');
    if (existingLoader) return;

    const loader = document.createElement('div');
    loader.id = 'app-loader';
    loader.innerHTML = `
      <div class="loader-overlay">
        <div class="loader-spinner">
          <div class="spinner"></div>
          <p>${t('common.loading')}</p>
        </div>
      </div>

      <style>
        .loader-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }

        .loader-spinner {
          text-align: center;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--color-border);
          border-top-color: var(--color-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        .loader-spinner p {
          color: var(--color-text-secondary);
          font-size: 0.9rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;

    document.body.appendChild(loader);
  }

  /**
   * Hide loading state
   */
  hideLoading() {
    const loader = document.getElementById('app-loader');
    if (loader) {
      loader.remove();
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    const existingError = document.getElementById('app-error');
    if (existingError) {
      existingError.remove();
    }

    const error = document.createElement('div');
    error.id = 'app-error';
    error.innerHTML = `
      <div class="error-banner">
        <div class="error-content">
          <span class="error-icon">⚠</span>
          <span class="error-message">${message}</span>
          <button type="button" class="error-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
      </div>

      <style>
        .error-banner {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--color-error);
          color: white;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 10000;
          max-width: 90%;
          animation: slideDown 0.3s ease;
        }

        .error-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .error-icon {
          font-size: 1.2rem;
        }

        .error-message {
          flex: 1;
        }

        .error-close {
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0;
          line-height: 1;
        }

        @keyframes slideDown {
          from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }
      </style>
    `;

    document.body.appendChild(error);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (error.parentNode) {
        error.remove();
      }
    }, 5000);
  }

  /**
   * Show offline notice
   */
  showOfflineNotice() {
    const existingNotice = document.getElementById('offline-notice');
    if (existingNotice) return;

    const notice = document.createElement('div');
    notice.id = 'offline-notice';
    notice.innerHTML = `
      <div class="offline-banner">
        <div class="offline-content">
          <span class="offline-icon">📡</span>
          <span class="offline-message">${t('common.offlineNotice')}</span>
        </div>
      </div>

      <style>
        .offline-banner {
          position: fixed;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--color-warning);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 10000;
          max-width: 90%;
          animation: slideUp 0.3s ease;
        }

        .offline-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .offline-icon {
          font-size: 1.2rem;
        }

        @keyframes slideUp {
          from {
            transform: translateX(-50%) translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }
      </style>
    `;

    document.body.appendChild(notice);
  }

  /**
   * Hide offline notice
   */
  hideOfflineNotice() {
    const notice = document.getElementById('offline-notice');
    if (notice) {
      notice.remove();
    }
  }
}

// Create and initialize the application
console.log('Creating App instance...');

// Add a visible indicator that JavaScript is running
document.addEventListener('DOMContentLoaded', () => {
  document.title = 'Sora-ya - JS Loaded';
  const appDiv = document.getElementById('app');
  if (appDiv && !appDiv.innerHTML.trim()) {
    appDiv.innerHTML = '<div style="padding: 2rem; text-align: center;">JavaScript is loading...</div>';
  }
});

const app = new App();

// Initialize when DOM is ready
console.log('Document ready state:', document.readyState);

if (document.readyState === 'loading') {
  console.log('Waiting for DOM to load...');
  document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    app.init();
  });
} else {
  console.log('DOM already loaded, initializing app immediately...');
  app.init();
}

// Export for global access
window.app = app;
console.log('App attached to window');

export default app;