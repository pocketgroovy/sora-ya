/**
 * SPA Router Utility for Sora-ya Frontend
 * Handles client-side routing with support for:
 * - Multi-language URLs (/en/, /ja/)
 * - Navigation history
 * - Route parameters
 * - Route guards
 * - Page transitions
 */

class Router {
  constructor() {
    this.routes = new Map();
    this.middlewares = [];
    this.currentRoute = null;
    this.currentLanguage = 'en';
    this.supportedLanguages = ['en', 'ja'];
    this.isInitialized = false;

    // Route change callbacks
    this.beforeRouteChangeCallbacks = [];
    this.afterRouteChangeCallbacks = [];

    // Don't auto-initialize in constructor
  }

  /**
   * Initialize the router
   */
  init() {
    if (this.isInitialized) return;

    console.log('Router initializing...');
    this.setupEventListeners();
    this.extractLanguageFromUrl();
    this.isInitialized = true;
    console.log('Router initialized, current language:', this.currentLanguage);

    // Handle initial route
    console.log('Handling initial route...');
    this.handleRoute();
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Handle browser back/forward buttons
    window.addEventListener('popstate', (e) => {
      this.handleRoute();
    });

    // Handle navigation clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-nav-link]');
      if (link) {
        e.preventDefault();
        const href = link.getAttribute('href');
        if (href) {
          this.navigate(href);
        }
      }
    });

    // Handle mobile menu toggle
    const navbarToggle = document.getElementById('navbar-toggle');
    const navbarMenu = document.getElementById('navbar-menu');

    if (navbarToggle && navbarMenu) {
      navbarToggle.addEventListener('click', () => {
        navbarMenu.classList.toggle('open');
        const isOpen = navbarMenu.classList.contains('open');
        navbarToggle.setAttribute('aria-expanded', isOpen);
      });
    }
  }

  /**
   * Extract language from current URL
   */
  extractLanguageFromUrl() {
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);

    if (match && this.supportedLanguages.includes(match[1])) {
      this.currentLanguage = match[1];
    } else {
      this.currentLanguage = 'en';
    }
  }

  /**
   * Register a route
   * @param {string} path - Route path pattern (e.g., '/users/:id')
   * @param {Function|Object} handler - Route handler function or component
   * @param {Object} options - Route options
   */
  register(path, handler, options = {}) {
    const route = {
      path: path,
      handler: handler,
      name: options.name || path,
      meta: options.meta || {},
      beforeEnter: options.beforeEnter,
      pattern: this.pathToRegExp(path)
    };

    this.routes.set(path, route);
    return this;
  }

  /**
   * Convert path pattern to RegExp with parameter extraction
   * @param {string} path - Path pattern
   * @returns {Object} RegExp and parameter names
   */
  pathToRegExp(path) {
    const paramNames = [];

    // Handle wildcard route
    if (path === '*') {
      return {
        regexp: new RegExp('.*'), // Match anything
        paramNames
      };
    }

    const regexpSource = path
      .replace(/\//g, '\\/') // Escape slashes
      .replace(/:\w+/g, (match) => {
        const paramName = match.slice(1);
        paramNames.push(paramName);
        return '([^/]+)';
      });

    return {
      regexp: new RegExp(`^${regexpSource}$`),
      paramNames
    };
  }

  /**
   * Add middleware
   * @param {Function} middleware - Middleware function
   */
  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  /**
   * Navigate to a route
   * @param {string} path - Target path
   * @param {Object} options - Navigation options
   */
  async navigate(path, options = {}) {
    const { replace = false, state = {} } = options;

    try {
      // Add language prefix if needed
      const fullPath = this.addLanguagePrefix(path);

      // Trigger before route change callbacks
      const canProceed = await this.runBeforeRouteChangeCallbacks(fullPath);
      if (!canProceed) return;

      // Update URL
      if (replace) {
        window.history.replaceState(state, '', fullPath);
      } else {
        window.history.pushState(state, '', fullPath);
      }

      // Handle the route
      await this.handleRoute();

    } catch (error) {
      console.error('Navigation error:', error);
      this.handleRouteError(error);
    }
  }

  /**
   * Add language prefix to path if needed
   * @param {string} path - Original path
   * @returns {string} Path with language prefix
   */
  addLanguagePrefix(path) {
    // Remove existing language prefix
    const cleanPath = path.replace(/^\/[a-z]{2}\//, '/');

    // Add current language prefix (except for default 'en')
    if (this.currentLanguage !== 'en') {
      return `/${this.currentLanguage}${cleanPath === '/' ? '' : cleanPath}`;
    }

    return cleanPath;
  }

  /**
   * Remove language prefix from path
   * @param {string} path - Path with potential language prefix
   * @returns {string} Clean path without language prefix
   */
  removeLanguagePrefix(path) {
    return path.replace(/^\/[a-z]{2}\//, '/');
  }

  /**
   * Handle current route
   */
  async handleRoute() {
    const fullPath = window.location.pathname;
    const cleanPath = this.removeLanguagePrefix(fullPath);

    console.log('Handling route - full path:', fullPath, 'clean path:', cleanPath);

    // Find matching route
    const matchedRoute = this.findMatchingRoute(cleanPath);

    console.log('Matched route:', matchedRoute ? matchedRoute.path : 'none');

    if (!matchedRoute) {
      console.log('No route matched, handling 404');
      this.handleNotFound(cleanPath);
      return;
    }

    try {
      // Update current route
      this.currentRoute = matchedRoute;

      // Run middlewares
      await this.runMiddlewares(matchedRoute);

      // Run route guard if exists
      if (matchedRoute.route.beforeEnter) {
        const canEnter = await matchedRoute.route.beforeEnter(matchedRoute);
        if (!canEnter) return;
      }

      // Execute route handler
      await this.executeRouteHandler(matchedRoute);

      // Update navigation active states
      this.updateNavigationActiveStates();

      // Trigger after route change callbacks
      await this.runAfterRouteChangeCallbacks(matchedRoute);

    } catch (error) {
      console.error('Route handling error:', error);
      this.handleRouteError(error);
    }
  }

  /**
   * Find matching route for given path
   * @param {string} path - Clean path to match
   * @returns {Object|null} Matched route with parameters
   */
  findMatchingRoute(path) {
    for (const [routePath, route] of this.routes) {
      const match = path.match(route.pattern.regexp);

      if (match) {
        // Extract parameters
        const params = {};
        route.pattern.paramNames.forEach((name, index) => {
          params[name] = match[index + 1];
        });

        return {
          route,
          params,
          path: routePath,
          fullPath: window.location.pathname,
          query: this.parseQueryString(window.location.search)
        };
      }
    }

    return null;
  }

  /**
   * Parse query string into object
   * @param {string} queryString - Query string
   * @returns {Object} Parsed query parameters
   */
  parseQueryString(queryString) {
    const params = {};
    const searchParams = new URLSearchParams(queryString);

    for (const [key, value] of searchParams) {
      params[key] = value;
    }

    return params;
  }

  /**
   * Execute route handler
   * @param {Object} matchedRoute - Matched route object
   */
  async executeRouteHandler(matchedRoute) {
    const { route, params, query } = matchedRoute;

    if (typeof route.handler === 'function') {
      await route.handler({ params, query, route: matchedRoute });
    } else if (route.handler && typeof route.handler.render === 'function') {
      // Component-like handler
      await route.handler.render({ params, query, route: matchedRoute });
    }
  }

  /**
   * Run middlewares
   * @param {Object} matchedRoute - Matched route object
   */
  async runMiddlewares(matchedRoute) {
    for (const middleware of this.middlewares) {
      try {
        const result = await middleware(matchedRoute);
        if (result === false) {
          throw new Error('Middleware blocked navigation');
        }
      } catch (error) {
        console.error('Middleware error:', error);
        throw error;
      }
    }
  }

  /**
   * Run before route change callbacks
   * @param {string} path - Target path
   * @returns {boolean} Whether navigation can proceed
   */
  async runBeforeRouteChangeCallbacks(path) {
    for (const callback of this.beforeRouteChangeCallbacks) {
      try {
        const result = await callback(path, this.currentRoute);
        if (result === false) {
          return false;
        }
      } catch (error) {
        console.error('Before route change callback error:', error);
        return false;
      }
    }
    return true;
  }

  /**
   * Run after route change callbacks
   * @param {Object} matchedRoute - Matched route object
   */
  async runAfterRouteChangeCallbacks(matchedRoute) {
    for (const callback of this.afterRouteChangeCallbacks) {
      try {
        await callback(matchedRoute);
      } catch (error) {
        console.error('After route change callback error:', error);
      }
    }
  }

  /**
   * Update navigation active states
   */
  updateNavigationActiveStates() {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    const currentPath = this.removeLanguagePrefix(window.location.pathname);

    navLinks.forEach(link => {
      const linkPath = link.getAttribute('href');
      const cleanLinkPath = this.removeLanguagePrefix(linkPath);

      if (cleanLinkPath === currentPath ||
          (currentPath !== '/' && cleanLinkPath !== '/' && currentPath.startsWith(cleanLinkPath))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /**
   * Handle 404 not found
   * @param {string} path - Unmatched path
   */
  handleNotFound(path) {
    console.warn('Route not found:', path);

    // Try to find and execute 404 handler
    const notFoundRoute = this.routes.get('*') || this.routes.get('/404');

    if (notFoundRoute) {
      this.executeRouteHandler({
        route: notFoundRoute,
        params: { path },
        query: this.parseQueryString(window.location.search)
      });
    } else {
      // Default 404 handling
      this.renderDefaultNotFound(path);
    }
  }

  /**
   * Render default 404 page
   * @param {string} path - Unmatched path
   */
  renderDefaultNotFound(path) {
    const appContainer = document.getElementById('app');
    if (appContainer) {
      appContainer.innerHTML = `
        <div class="container text-center" style="padding: 4rem 0;">
          <h1>404 - Page Not Found</h1>
          <p>The page "${path}" could not be found.</p>
          <a href="/" data-nav-link="home" class="nav-link">Return to Home</a>
        </div>
      `;
    }
  }

  /**
   * Handle route errors
   * @param {Error} error - Route error
   */
  handleRouteError(error) {
    console.error('Route error:', error);

    const appContainer = document.getElementById('app');
    if (appContainer) {
      appContainer.innerHTML = `
        <div class="container text-center" style="padding: 4rem 0;">
          <h1>Error</h1>
          <p>An error occurred while loading the page.</p>
          <p><small>${error.message}</small></p>
          <a href="/" data-nav-link="home" class="nav-link">Return to Home</a>
        </div>
      `;
    }
  }

  /**
   * Add before route change callback
   * @param {Function} callback - Callback function
   */
  beforeEach(callback) {
    this.beforeRouteChangeCallbacks.push(callback);
  }

  /**
   * Add after route change callback
   * @param {Function} callback - Callback function
   */
  afterEach(callback) {
    this.afterRouteChangeCallbacks.push(callback);
  }

  /**
   * Go back in history
   */
  back() {
    window.history.back();
  }

  /**
   * Go forward in history
   */
  forward() {
    window.history.forward();
  }

  /**
   * Replace current route
   * @param {string} path - Target path
   * @param {Object} state - State object
   */
  replace(path, state = {}) {
    this.navigate(path, { replace: true, state });
  }

  /**
   * Get current route information
   * @returns {Object} Current route information
   */
  getCurrentRoute() {
    return {
      ...this.currentRoute,
      language: this.currentLanguage,
      fullPath: window.location.pathname,
      query: this.parseQueryString(window.location.search)
    };
  }

  /**
   * Set current language
   * @param {string} language - Language code
   */
  setLanguage(language) {
    if (this.supportedLanguages.includes(language)) {
      this.currentLanguage = language;
    }
  }

  /**
   * Get supported languages
   * @returns {Array} Supported language codes
   */
  getSupportedLanguages() {
    return [...this.supportedLanguages];
  }

  /**
   * Destroy the router (cleanup)
   */
  destroy() {
    this.routes.clear();
    this.middlewares = [];
    this.beforeRouteChangeCallbacks = [];
    this.afterRouteChangeCallbacks = [];
    this.isInitialized = false;

    // Remove event listeners would go here if we stored references
    // For now, we rely on DOM cleanup
  }
}

// Create and export singleton instance
const router = new Router();

// Don't auto-initialize, let main.js control initialization
export default router;