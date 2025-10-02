/**
 * Language Switcher Component
 * Handles language switching functionality for the Sora-ya application
 * Supports English (en) and Japanese (ja) languages
 */

class LanguageSwitcher {
  constructor() {
    this.currentLanguage = localStorage.getItem('language') || 'en';
    this.supportedLanguages = {
      en: 'English',
      ja: '日本語'
    };
    this.languageChangeCallbacks = [];
    this.isInitialized = false;

    this.init();
  }

  /**
   * Initialize the language switcher
   */
  init() {
    if (this.isInitialized) return;

    console.log('Language switcher initializing...');

    // Ensure DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.init());
      return;
    }

    this.setupEventListeners();
    this.updateLanguageDisplay();
    this.updateDocumentLanguage();
    this.isInitialized = true;

    console.log('Language switcher initialized');

    // Set initial language state
    this.setLanguage(this.currentLanguage, false);
  }

  /**
   * Setup event listeners for language switcher interactions
   */
  setupEventListeners() {
    const languageToggle = document.getElementById('language-toggle');
    const languageSwitcher = document.getElementById('language-switcher');
    const languageOptions = document.querySelectorAll('.language-option');

    if (!languageToggle || !languageSwitcher) {
      console.warn('Language switcher elements not found in DOM');
      return;
    }

    console.log('Setting up language switcher event listeners');

    // Toggle dropdown menu
    languageToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('Language toggle clicked');
      this.toggleDropdown();
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!languageSwitcher.contains(e.target)) {
        this.closeDropdown();
      }
    });

    // Handle language option clicks
    languageOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const language = option.dataset.language;
        console.log('Language option clicked:', language);
        if (language && language !== this.currentLanguage) {
          this.setLanguage(language);
        }
        this.closeDropdown();
      });
    });

    // Handle keyboard navigation
    languageToggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleDropdown();
      } else if (e.key === 'Escape') {
        this.closeDropdown();
      }
    });

    // Handle keyboard navigation in dropdown
    languageOptions.forEach((option, index) => {
      option.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const language = option.dataset.language;
          if (language && language !== this.currentLanguage) {
            this.setLanguage(language);
          }
          this.closeDropdown();
        } else if (e.key === 'Escape') {
          this.closeDropdown();
          languageToggle.focus();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const nextOption = languageOptions[index + 1];
          if (nextOption) nextOption.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prevOption = languageOptions[index - 1];
          if (prevOption) {
            prevOption.focus();
          } else {
            languageToggle.focus();
          }
        }
      });
    });
  }

  /**
   * Toggle the language dropdown menu
   */
  toggleDropdown() {
    const languageSwitcher = document.getElementById('language-switcher');
    if (!languageSwitcher) {
      console.warn('Language switcher element not found');
      return;
    }

    const isOpen = languageSwitcher.classList.contains('open');
    console.log('Toggling dropdown, currently open:', isOpen);

    if (isOpen) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  /**
   * Open the language dropdown menu
   */
  openDropdown() {
    const languageSwitcher = document.getElementById('language-switcher');
    const languageToggle = document.getElementById('language-toggle');

    if (!languageSwitcher || !languageToggle) {
      console.warn('Language switcher elements not found for opening');
      return;
    }

    console.log('Opening language dropdown');
    languageSwitcher.classList.add('open');
    languageToggle.setAttribute('aria-expanded', 'true');

    // Focus first language option
    const firstOption = languageSwitcher.querySelector('.language-option');
    if (firstOption) {
      setTimeout(() => firstOption.focus(), 100);
    }
  }

  /**
   * Close the language dropdown menu
   */
  closeDropdown() {
    const languageSwitcher = document.getElementById('language-switcher');
    const languageToggle = document.getElementById('language-toggle');

    if (!languageSwitcher || !languageToggle) return;

    languageSwitcher.classList.remove('open');
    languageToggle.setAttribute('aria-expanded', 'false');
  }

  /**
   * Set the current language
   * @param {string} language - Language code (en, ja)
   * @param {boolean} persistAndReload - Whether to persist and reload the page
   */
  setLanguage(language, persistAndReload = true) {
    if (!this.supportedLanguages[language]) {
      console.warn(`Unsupported language: ${language}`);
      return;
    }

    const previousLanguage = this.currentLanguage;
    this.currentLanguage = language;

    // Update display
    this.updateLanguageDisplay();
    this.updateDocumentLanguage();

    // Persist to localStorage
    if (persistAndReload) {
      localStorage.setItem('language', language);
    }

    // Notify callbacks
    this.languageChangeCallbacks.forEach(callback => {
      try {
        callback(language, previousLanguage);
      } catch (error) {
        console.error('Error in language change callback:', error);
      }
    });

    // Update URL to include language prefix
    if (persistAndReload) {
      this.updateUrlWithLanguage(language);
    }
  }

  /**
   * Update the visual display of the language switcher
   */
  updateLanguageDisplay() {
    const currentLanguageElement = document.querySelector('.current-language');
    const languageOptions = document.querySelectorAll('.language-option');

    if (currentLanguageElement) {
      currentLanguageElement.textContent = this.currentLanguage.toUpperCase();
    }

    // Update active state of language options
    languageOptions.forEach(option => {
      const optionLanguage = option.dataset.language;
      option.classList.toggle('active', optionLanguage === this.currentLanguage);

      // Update ARIA attributes
      option.setAttribute('aria-pressed', optionLanguage === this.currentLanguage);
    });
  }

  /**
   * Update document language attributes
   */
  updateDocumentLanguage() {
    const htmlElement = document.documentElement;
    if (htmlElement) {
      htmlElement.setAttribute('lang', this.currentLanguage);
      htmlElement.setAttribute('data-lang', this.currentLanguage);
    }
  }

  /**
   * Update URL to include language prefix
   * @param {string} language - Language code
   */
  updateUrlWithLanguage(language) {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;

    // Remove existing language prefix if present
    const pathWithoutLang = currentPath.replace(/^\/[a-z]{2}\//, '/');

    // Add new language prefix (except for default language 'en')
    let newPath = pathWithoutLang;
    if (language !== 'en') {
      newPath = `/${language}${pathWithoutLang === '/' ? '' : pathWithoutLang}`;
    }

    // Update URL without page reload
    const newUrl = `${newPath}${currentSearch}`;
    if (newUrl !== window.location.pathname + window.location.search) {
      window.history.pushState({ language }, '', newUrl);
    }
  }

  /**
   * Get current language
   * @returns {string} Current language code
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  /**
   * Get supported languages
   * @returns {Object} Object with language codes as keys and names as values
   */
  getSupportedLanguages() {
    return { ...this.supportedLanguages };
  }

  /**
   * Check if a language is supported
   * @param {string} language - Language code to check
   * @returns {boolean} True if supported
   */
  isLanguageSupported(language) {
    return language in this.supportedLanguages;
  }

  /**
   * Add a callback for language changes
   * @param {Function} callback - Function to call when language changes
   */
  onLanguageChange(callback) {
    if (typeof callback === 'function') {
      this.languageChangeCallbacks.push(callback);
    }
  }

  /**
   * Remove a language change callback
   * @param {Function} callback - Function to remove
   */
  offLanguageChange(callback) {
    const index = this.languageChangeCallbacks.indexOf(callback);
    if (index > -1) {
      this.languageChangeCallbacks.splice(index, 1);
    }
  }

  /**
   * Detect language from URL path
   * @returns {string} Detected language code or default 'en'
   */
  detectLanguageFromUrl() {
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2})\//);

    if (match && this.isLanguageSupported(match[1])) {
      return match[1];
    }

    return 'en'; // Default language
  }

  /**
   * Initialize language from URL or localStorage
   */
  initializeLanguageFromUrl() {
    const urlLanguage = this.detectLanguageFromUrl();
    const storedLanguage = localStorage.getItem('language');

    // Priority: URL > localStorage > default
    let initialLanguage = 'en';

    if (urlLanguage && this.isLanguageSupported(urlLanguage)) {
      initialLanguage = urlLanguage;
    } else if (storedLanguage && this.isLanguageSupported(storedLanguage)) {
      initialLanguage = storedLanguage;
    }

    this.setLanguage(initialLanguage, false);
  }

  /**
   * Destroy the language switcher (cleanup)
   */
  destroy() {
    this.languageChangeCallbacks = [];
    this.isInitialized = false;

    // Remove event listeners would go here if we stored references
    // For now, we rely on DOM cleanup
  }
}

// Create and export a singleton instance
const languageSwitcher = new LanguageSwitcher();

export default languageSwitcher;