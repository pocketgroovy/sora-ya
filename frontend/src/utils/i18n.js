/**
 * Internationalization (i18n) Utility
 * Handles multi-language support for the Sora-ya frontend
 * Supports English (en) and Japanese (ja) languages
 * Provides translation functions and language switching
 */

class I18n {
  constructor() {
    this.currentLanguage = 'en';
    this.supportedLanguages = ['en', 'ja'];
    this.translations = new Map();
    this.isInitialized = false;
    this.fallbackLanguage = 'en';
  }

  /**
   * Initialize i18n system with default language
   * @param {string} language - Initial language code
   */
  async init(language = 'en') {
    if (this.isInitialized) return;

    try {
      // Validate language
      if (!this.supportedLanguages.includes(language)) {
        console.warn(`Unsupported language: ${language}, falling back to ${this.fallbackLanguage}`);
        language = this.fallbackLanguage;
      }

      this.currentLanguage = language;

      // Load translations for all supported languages
      await this.loadAllTranslations();

      this.isInitialized = true;
      console.log('I18n initialized with language:', language);

    } catch (error) {
      console.error('Failed to initialize i18n:', error);
      throw error;
    }
  }

  /**
   * Load translations for all supported languages
   */
  async loadAllTranslations() {
    const loadPromises = this.supportedLanguages.map(async (lang) => {
      try {
        const translations = await this.loadTranslations(lang);
        this.translations.set(lang, translations);
        console.log(`Translations loaded for ${lang}:`, Object.keys(translations).length, 'keys');
      } catch (error) {
        console.error(`Failed to load translations for ${lang}:`, error);
        // Set empty translations as fallback
        this.translations.set(lang, {});
      }
    });

    await Promise.all(loadPromises);
  }

  /**
   * Load translations for a specific language
   * @param {string} language - Language code
   * @returns {Object} Translation object
   */
  async loadTranslations(language) {
    try {
      // Try to load from locale files
      console.log(`Loading translations from JSON file for language: ${language}`);
      const response = await fetch(`/src/locales/${language}.json`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const translations = await response.json();
      console.log(`Successfully loaded JSON translations for ${language}:`, Object.keys(translations).length, 'top-level keys');
      return translations;
    } catch (error) {
      console.warn(`Could not load translations from file for ${language}:`, error.message);
      console.log(`Falling back to hardcoded translations for ${language}`);

      // Return hardcoded translations as fallback
      return this.getHardcodedTranslations(language);
    }
  }

  /**
   * Get hardcoded translations as fallback
   * @param {string} language - Language code
   * @returns {Object} Translation object
   */
  getHardcodedTranslations(language) {
    const translations = {
      en: {
        // Common
        'common.loading': 'Loading...',
        'common.error': 'Error',
        'common.success': 'Success',
        'common.cancel': 'Cancel',
        'common.ok': 'OK',
        'common.yes': 'Yes',
        'common.no': 'No',
        'common.save': 'Save',
        'common.edit': 'Edit',
        'common.delete': 'Delete',
        'common.search': 'Search',
        'common.filter': 'Filter',
        'common.sort': 'Sort',
        'common.next': 'Next',
        'common.previous': 'Previous',
        'common.submit': 'Submit',
        'common.close': 'Close',
        'common.back': 'Back',
        'common.goHome': 'Go Home',
        'common.goBack': 'Go Back',
        'common.readMore': 'Read More',
        'common.learnMore': 'Learn More',
        'common.getStarted': 'Get Started',
        'common.contactUs': 'Contact Us',
        'common.offlineNotice': 'You are currently offline',

        // Company
        'company.name': 'Sora-ya',
        'company.tagline': 'Software Development & IT Consulting',
        'company.description': 'We provide comprehensive software development and IT consulting services to help your business thrive in the digital age.',

        // Navigation
        'nav.home': 'Home',
        'nav.services': 'Services',
        'nav.products': 'Products',
        'nav.consultation': 'Consultation',
        'nav.about': 'About',
        'nav.contact': 'Contact',

        // Pages
        'pages.home': 'Home',
        'pages.services': 'Services',
        'pages.products': 'Products',
        'pages.consultation': 'Consultation',
        'pages.about': 'About',
        'pages.contact': 'Contact',
        'pages.page not found': 'Page Not Found',

        // Meta
        'meta.description': 'Sora-ya provides professional software development and IT consulting services. Expert web development, mobile apps, and system integration solutions.',

        // Home Page
        'home.hero.title': 'Transform Your Business with Expert Software Solutions',
        'home.hero.subtitle': 'We deliver cutting-edge software development and IT consulting services that drive growth and innovation.',
        'home.hero.cta': 'Start Your Project',
        'home.hero.learnMore': 'Learn More',

        'home.features.title': 'Why Choose Sora-ya',
        'home.features.expertise.title': 'Expert Team',
        'home.features.expertise.description': 'Our experienced developers and consultants bring years of industry knowledge.',
        'home.features.quality.title': 'Quality Driven',
        'home.features.quality.description': 'We maintain the highest standards in code quality and project delivery.',
        'home.features.support.title': '24/7 Support',
        'home.features.support.description': 'Comprehensive support and maintenance for all our solutions.',
        'home.features.innovation.title': 'Innovation First',
        'home.features.innovation.description': 'We leverage the latest technologies to create future-ready solutions.',

        'home.services.title': 'Our Services',
        'home.services.subtitle': 'Comprehensive solutions for your digital transformation',

        'home.cta.title': 'Ready to Get Started?',
        'home.cta.subtitle': 'Let\'s discuss how we can help transform your business with our expert solutions.',
        'home.cta.button': 'Schedule Consultation',

        // Services
        'services.title': 'Our Services',
        'services.subtitle': 'Comprehensive software development and IT consulting solutions',
        'services.webDevelopment': 'Web Development',
        'services.mobileDevelopment': 'Mobile Development',
        'services.systemIntegration': 'System Integration',
        'services.consulting': 'IT Consulting',
        'services.search': 'Search services...',
        'services.allCategories': 'All Categories',
        'services.inquire': 'Inquire About This Service',
        'services.moreInfo': 'More Information',

        // Products
        'products.title': 'Our Products',
        'products.subtitle': 'Ready-to-use software solutions for your business',
        'products.search': 'Search products...',
        'products.allCategories': 'All Categories',
        'products.sortBy': 'Sort by',
        'products.sortBy.name': 'Name',
        'products.sortBy.price': 'Price',
        'products.sortBy.popularity': 'Popularity',
        'products.sortBy.newest': 'Newest',
        'products.priceRange': 'Price Range',
        'products.inStock': 'In Stock',
        'products.outOfStock': 'Out of Stock',
        'products.inquire': 'Inquire About This Product',
        'products.moreDetails': 'More Details',
        'products.noResults': 'No products found matching your criteria.',

        // Consultation
        'consultation.title': 'Schedule a Consultation',
        'consultation.subtitle': 'Let\'s discuss your project requirements and how we can help you succeed.',
        'consultation.submit': 'Submit Request',
        'consultation.submitting': 'Submitting...',
        'consultation.success.title': 'Thank You!',
        'consultation.success.message': 'Your consultation request has been submitted successfully.',
        'consultation.success.followUp': 'We\'ll get back to you within 24 hours to schedule your consultation.',
        'consultation.submitError': 'Failed to submit consultation request. Please try again.',
        'consultation.termsLink': 'Terms of Service',
        'consultation.prefill.productInquiry': 'Product inquiry',

        'consultation.steps.personal': 'Personal Info',
        'consultation.steps.details': 'Project Details',
        'consultation.steps.additional': 'Additional Info',

        'consultation.fields.firstName': 'First Name',
        'consultation.fields.lastName': 'Last Name',
        'consultation.fields.email': 'Email',
        'consultation.fields.phone': 'Phone',
        'consultation.fields.company': 'Company',
        'consultation.fields.position': 'Position',
        'consultation.fields.serviceType': 'Service Type',
        'consultation.fields.consultationType': 'Consultation Type',
        'consultation.fields.budget': 'Budget Range',
        'consultation.fields.timeline': 'Timeline',
        'consultation.fields.description': 'Project Description',
        'consultation.fields.preferredContact': 'Preferred Contact Method',
        'consultation.fields.preferredTime': 'Preferred Time',
        'consultation.fields.agreedToTerms': 'I agree to the Terms of Service',
        'consultation.fields.subscribeNewsletter': 'Subscribe to our newsletter for updates',

        'consultation.types.general': 'General Consultation',
        'consultation.types.technical': 'Technical Review',
        'consultation.types.project': 'Project Planning',
        'consultation.types.maintenance': 'Maintenance & Support',

        'consultation.budget.notSure': 'Not sure yet',
        'consultation.budget.under10k': 'Under $10,000',
        'consultation.budget.10k50k': '$10,000 - $50,000',
        'consultation.budget.50k100k': '$50,000 - $100,000',
        'consultation.budget.over100k': 'Over $100,000',

        'consultation.timeline.notSure': 'Not sure yet',
        'consultation.timeline.asap': 'ASAP',
        'consultation.timeline.1to3months': '1-3 months',
        'consultation.timeline.3to6months': '3-6 months',
        'consultation.timeline.6monthsPlus': '6+ months',

        'consultation.contact.email': 'Email',
        'consultation.contact.phone': 'Phone',
        'consultation.contact.video': 'Video Call',

        'consultation.time.noPreference': 'No preference',
        'consultation.time.morning': 'Morning (9AM-12PM)',
        'consultation.time.afternoon': 'Afternoon (12PM-5PM)',
        'consultation.time.evening': 'Evening (5PM-8PM)',

        'consultation.placeholders.description': 'Please describe your project requirements, goals, and any specific challenges you\'re facing...',

        // Validation
        'validation.required': 'This field is required',
        'validation.invalidEmail': 'Please enter a valid email address',
        'validation.minLength': 'Must be at least {min} characters long',
        'validation.mustAcceptTerms': 'You must accept the terms of service to continue',

        // Errors
        'errors.pageNotFound': 'Page Not Found',
        'errors.pageNotFoundMessage': 'The page you\'re looking for doesn\'t exist or has been moved.',
        'errors.networkError': 'Network error. Please check your connection.',
        'errors.serverError': 'Server error. Please try again later.',
        'errors.languageChangeError': 'Failed to change language. Please try again.',

        // Footer
        'footer.company': 'Company',
        'footer.services': 'Services',
        'footer.contact': 'Contact',
        'footer.followUs': 'Follow Us',
        'footer.allRightsReserved': 'All rights reserved.',
        'footer.privacyPolicy': 'Privacy Policy',
        'footer.termsOfService': 'Terms of Service'
      },

      ja: {
        // Common
        'common.loading': '読み込み中...',
        'common.error': 'エラー',
        'common.success': '成功',
        'common.cancel': 'キャンセル',
        'common.ok': 'OK',
        'common.yes': 'はい',
        'common.no': 'いいえ',
        'common.save': '保存',
        'common.edit': '編集',
        'common.delete': '削除',
        'common.search': '検索',
        'common.filter': 'フィルター',
        'common.sort': '並び替え',
        'common.next': '次へ',
        'common.previous': '前へ',
        'common.submit': '送信',
        'common.close': '閉じる',
        'common.back': '戻る',
        'common.goHome': 'ホームへ',
        'common.goBack': '戻る',
        'common.readMore': '続きを読む',
        'common.learnMore': '詳細を見る',
        'common.getStarted': '開始する',
        'common.contactUs': 'お問い合わせ',
        'common.offlineNotice': '現在オフラインです',

        // Company
        'company.name': 'Sora-ya（そらや）',
        'company.tagline': 'ソフトウェア開発・ITコンサルティング',
        'company.description': 'デジタル時代でビジネスを成功させるための包括的なソフトウェア開発とITコンサルティングサービスを提供しています。',

        // Navigation
        'nav.home': 'ホーム',
        'nav.services': 'サービス',
        'nav.products': '製品',
        'nav.consultation': '相談',
        'nav.about': '会社概要',
        'nav.contact': 'お問い合わせ',

        // Pages
        'pages.home': 'ホーム',
        'pages.services': 'サービス',
        'pages.products': '製品',
        'pages.consultation': '相談',
        'pages.about': '会社概要',
        'pages.contact': 'お問い合わせ',
        'pages.page not found': 'ページが見つかりません',

        // Meta
        'meta.description': 'Sora-yaは、プロフェッショナルなソフトウェア開発とITコンサルティングサービスを提供しています。ウェブ開発、モバイルアプリ、システム統合ソリューションの専門家です。',

        // Home Page
        'home.hero.title': '専門的なソフトウェアソリューションでビジネスを変革',
        'home.hero.subtitle': '成長とイノベーションを推進する最先端のソフトウェア開発とITコンサルティングサービスを提供します。',
        'home.hero.cta': 'プロジェクトを開始',
        'home.hero.learnMore': '詳細を見る',

        'home.features.title': 'Sora-yaを選ぶ理由',
        'home.features.expertise.title': '専門チーム',
        'home.features.expertise.description': '経験豊富な開発者とコンサルタントが豊富な業界知識をもたらします。',
        'home.features.quality.title': '品質重視',
        'home.features.quality.description': 'コード品質とプロジェクト提供において最高水準を維持しています。',
        'home.features.support.title': '24時間サポート',
        'home.features.support.description': '全てのソリューションに対する包括的なサポートとメンテナンス。',
        'home.features.innovation.title': 'イノベーション第一',
        'home.features.innovation.description': '未来に対応したソリューションを作るために最新技術を活用します。',

        'home.services.title': '私たちのサービス',
        'home.services.subtitle': 'デジタル変革のための包括的ソリューション',

        'home.cta.title': '始める準備はできましたか？',
        'home.cta.subtitle': '私たちの専門的なソリューションでビジネスを変革する方法について話し合いましょう。',
        'home.cta.button': '相談予約',

        // Services
        'services.title': '私たちのサービス',
        'services.subtitle': '包括的なソフトウェア開発とITコンサルティングソリューション',
        'services.webDevelopment': 'ウェブ開発',
        'services.mobileDevelopment': 'モバイル開発',
        'services.systemIntegration': 'システム統合',
        'services.consulting': 'ITコンサルティング',
        'services.search': 'サービスを検索...',
        'services.allCategories': '全カテゴリー',
        'services.inquire': 'このサービスについて問い合わせ',
        'services.moreInfo': '詳細情報',

        // Products
        'products.title': '私たちの製品',
        'products.subtitle': 'ビジネス向けの即利用可能なソフトウェアソリューション',
        'products.search': '製品を検索...',
        'products.allCategories': '全カテゴリー',
        'products.sortBy': '並び替え',
        'products.sortBy.name': '名前',
        'products.sortBy.price': '価格',
        'products.sortBy.popularity': '人気',
        'products.sortBy.newest': '最新',
        'products.priceRange': '価格帯',
        'products.inStock': '在庫あり',
        'products.outOfStock': '在庫なし',
        'products.inquire': 'この製品について問い合わせ',
        'products.moreDetails': '詳細',
        'products.noResults': '条件に一致する製品が見つかりませんでした。',

        // Consultation
        'consultation.title': '相談予約',
        'consultation.subtitle': 'プロジェクト要件と私たちがどのようにお手伝いできるかについて話し合いましょう。',
        'consultation.submit': 'リクエスト送信',
        'consultation.submitting': '送信中...',
        'consultation.success.title': 'ありがとうございます！',
        'consultation.success.message': '相談リクエストが正常に送信されました。',
        'consultation.success.followUp': '24時間以内に相談スケジュールについてご連絡いたします。',
        'consultation.submitError': '相談リクエストの送信に失敗しました。もう一度お試しください。',
        'consultation.termsLink': '利用規約',
        'consultation.prefill.productInquiry': '製品に関するお問い合わせ',

        'consultation.steps.personal': '個人情報',
        'consultation.steps.details': 'プロジェクト詳細',
        'consultation.steps.additional': '追加情報',

        'consultation.fields.firstName': '名',
        'consultation.fields.lastName': '姓',
        'consultation.fields.email': 'メールアドレス',
        'consultation.fields.phone': '電話番号',
        'consultation.fields.company': '会社名',
        'consultation.fields.position': '役職',
        'consultation.fields.serviceType': 'サービス種類',
        'consultation.fields.consultationType': '相談種類',
        'consultation.fields.budget': '予算範囲',
        'consultation.fields.timeline': 'タイムライン',
        'consultation.fields.description': 'プロジェクト説明',
        'consultation.fields.preferredContact': '希望連絡方法',
        'consultation.fields.preferredTime': '希望時間',
        'consultation.fields.agreedToTerms': '利用規約に同意します',
        'consultation.fields.subscribeNewsletter': '更新情報のニュースレターを購読する',

        'consultation.types.general': '一般相談',
        'consultation.types.technical': '技術レビュー',
        'consultation.types.project': 'プロジェクト計画',
        'consultation.types.maintenance': 'メンテナンス・サポート',

        'consultation.budget.notSure': 'まだ未定',
        'consultation.budget.under10k': '10,000ドル未満',
        'consultation.budget.10k50k': '10,000 - 50,000ドル',
        'consultation.budget.50k100k': '50,000 - 100,000ドル',
        'consultation.budget.over100k': '100,000ドル以上',

        'consultation.timeline.notSure': 'まだ未定',
        'consultation.timeline.asap': '可能な限り早く',
        'consultation.timeline.1to3months': '1-3ヶ月',
        'consultation.timeline.3to6months': '3-6ヶ月',
        'consultation.timeline.6monthsPlus': '6ヶ月以上',

        'consultation.contact.email': 'メール',
        'consultation.contact.phone': '電話',
        'consultation.contact.video': 'ビデオ通話',

        'consultation.time.noPreference': '特に希望なし',
        'consultation.time.morning': '午前（9時-12時）',
        'consultation.time.afternoon': '午後（12時-17時）',
        'consultation.time.evening': '夕方（17時-20時）',

        'consultation.placeholders.description': 'プロジェクトの要件、目標、直面している具体的な課題について説明してください...',

        // Validation
        'validation.required': 'この項目は必須です',
        'validation.invalidEmail': '有効なメールアドレスを入力してください',
        'validation.minLength': '最低{min}文字入力してください',
        'validation.mustAcceptTerms': '続行するには利用規約に同意する必要があります',

        // Errors
        'errors.pageNotFound': 'ページが見つかりません',
        'errors.pageNotFoundMessage': 'お探しのページは存在しないか、移動されました。',
        'errors.networkError': 'ネットワークエラー。接続を確認してください。',
        'errors.serverError': 'サーバーエラー。しばらくしてからもう一度お試しください。',
        'errors.languageChangeError': '言語の変更に失敗しました。もう一度お試しください。',

        // Footer
        'footer.company': '会社',
        'footer.services': 'サービス',
        'footer.contact': 'お問い合わせ',
        'footer.followUs': 'フォロー',
        'footer.allRightsReserved': '全著作権所有。',
        'footer.privacyPolicy': 'プライバシーポリシー',
        'footer.termsOfService': '利用規約'
      }
    };

    return translations[language] || translations[this.fallbackLanguage];
  }

  /**
   * Set the current language
   * @param {string} language - Language code
   */
  async setLanguage(language) {
    if (!this.supportedLanguages.includes(language)) {
      console.warn(`Unsupported language: ${language}`);
      return;
    }

    if (!this.isInitialized) {
      await this.init(language);
      return;
    }

    // If translations for this language aren't loaded, load them
    if (!this.translations.has(language)) {
      try {
        const translations = await this.loadTranslations(language);
        this.translations.set(language, translations);
      } catch (error) {
        console.error(`Failed to load translations for ${language}:`, error);
      }
    }

    this.currentLanguage = language;
    console.log('Language changed to:', language);
  }

  /**
   * Get translation for a key
   * @param {string} key - Translation key (e.g., 'common.loading')
   * @param {Object} params - Parameters for interpolation
   * @returns {string} Translated text
   */
  translate(key, params = {}) {
    if (!this.isInitialized) {
      console.warn('I18n not initialized, returning key:', key);
      return key;
    }

    // Get translations for current language
    let translations = this.translations.get(this.currentLanguage);

    // Fallback to default language if not found
    if (!translations) {
      console.warn(`No translations found for language: ${this.currentLanguage}`);
      translations = this.translations.get(this.fallbackLanguage) || {};
    }

    // Get translation
    let translation = translations[key];

    // Fallback to key if translation not found
    if (!translation) {
      console.warn(`Translation not found for key: ${key} in language: ${this.currentLanguage}`);

      // Try fallback language
      const fallbackTranslations = this.translations.get(this.fallbackLanguage);
      if (fallbackTranslations && fallbackTranslations[key]) {
        translation = fallbackTranslations[key];
      } else {
        // Return key as final fallback
        translation = key;
      }
    }

    // Interpolate parameters
    if (params && typeof translation === 'string') {
      translation = translation.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param] !== undefined ? params[param] : match;
      });
    }

    return translation;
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
   * @returns {Array} Array of supported language codes
   */
  getSupportedLanguages() {
    return [...this.supportedLanguages];
  }

  /**
   * Check if language is supported
   * @param {string} language - Language code to check
   * @returns {boolean} Whether language is supported
   */
  isLanguageSupported(language) {
    return this.supportedLanguages.includes(language);
  }

  /**
   * Get all translations for current language (for debugging)
   * @returns {Object} Translation object
   */
  getAllTranslations() {
    return this.translations.get(this.currentLanguage) || {};
  }
}

// Create singleton instance
const i18n = new I18n();

/**
 * Initialize i18n system
 * @param {string} language - Initial language
 */
export const initI18n = async (language = 'en') => {
  await i18n.init(language);
};

/**
 * Set current language
 * @param {string} language - Language code
 */
export const setLanguage = async (language) => {
  await i18n.setLanguage(language);
};

/**
 * Translate function (shorthand)
 * @param {string} key - Translation key
 * @param {Object} params - Parameters for interpolation
 * @returns {string} Translated text
 */
export const t = (key, params = {}) => {
  return i18n.translate(key, params);
};

/**
 * Get current language
 * @returns {string} Current language code
 */
export const getCurrentLanguage = () => {
  return i18n.getCurrentLanguage();
};

/**
 * Get supported languages
 * @returns {Array} Array of supported language codes
 */
export const getSupportedLanguages = () => {
  return i18n.getSupportedLanguages();
};

/**
 * Check if language is supported
 * @param {string} language - Language code
 * @returns {boolean} Whether language is supported
 */
export const isLanguageSupported = (language) => {
  return i18n.isLanguageSupported(language);
};

// Export singleton for direct access if needed
export default i18n;