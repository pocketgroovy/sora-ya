/**
 * Consultation Form Page Component
 * Handles consultation request submissions with form validation
 * Supports pre-filling from product inquiries
 * Multi-step form with progress indicator
 * Multi-language content support
 */

import { API } from '../utils/api.js';
import { t } from '../utils/i18n.js';

class ConsultationPage {
  constructor() {
    this.currentStep = 1;
    this.totalSteps = 3;
    this.formData = {
      // Personal Information (Step 1)
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      position: '',

      // Consultation Details (Step 2)
      serviceType: '',
      consultationType: 'general',
      budget: '',
      timeline: '',
      description: '',

      // Additional Information (Step 3)
      preferredContact: 'email',
      preferredTime: '',
      attachments: [],
      agreedToTerms: false,
      subscribeNewsletter: false
    };

    this.isSubmitting = false;
    this.errors = {};

    // Pre-fill data from URL params or session storage
    this.loadPreFillData();
  }

  /**
   * Render the consultation page
   */
  async render() {
    const container = document.getElementById('app');
    if (!container) return;

    container.innerHTML = `
      <div class="consultation-page">
        ${this.renderHeader()}
        ${this.renderProgressIndicator()}
        ${this.renderForm()}
        ${this.renderSubmitSection()}
      </div>

      <!-- Success Modal -->
      <div id="success-modal" class="modal" style="display: none;">
        <div class="modal-content">
          <div class="modal-header">
            <h3>${t('consultation.success.title')}</h3>
            <button type="button" class="modal-close" aria-label="${t('common.close')}">&times;</button>
          </div>
          <div class="modal-body">
            <div class="success-icon">
              <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
              </svg>
            </div>
            <p>${t('consultation.success.message')}</p>
            <p class="text-muted">${t('consultation.success.followUp')}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="close-success-modal">
              ${t('common.ok')}
            </button>
          </div>
        </div>
      </div>

      <style>
        .consultation-page {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }

        .consultation-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .consultation-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 1rem;
        }

        .consultation-header p {
          font-size: 1.1rem;
          color: var(--color-text-secondary);
          max-width: 600px;
          margin: 0 auto;
        }

        /* Progress Indicator */
        .progress-indicator {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 3rem;
          position: relative;
        }

        .progress-indicator::before {
          content: '';
          position: absolute;
          top: 20px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-border);
          z-index: 1;
        }

        .progress-indicator .progress-line {
          position: absolute;
          top: 20px;
          left: 0;
          height: 2px;
          background: var(--color-primary);
          transition: width 0.3s ease;
          z-index: 2;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: white;
          z-index: 3;
          position: relative;
        }

        .step-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid var(--color-border);
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          transition: all 0.3s ease;
          margin-bottom: 0.5rem;
        }

        .step.active .step-circle {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: white;
        }

        .step.completed .step-circle {
          background: var(--color-success);
          border-color: var(--color-success);
          color: white;
        }

        .step-label {
          font-size: 0.9rem;
          font-weight: 500;
          text-align: center;
          max-width: 100px;
        }

        .step.active .step-label {
          color: var(--color-primary);
        }

        /* Form Styles */
        .consultation-form {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          margin-bottom: 2rem;
        }

        .form-step {
          display: none;
        }

        .form-step.active {
          display: block;
          animation: fadeIn 0.3s ease;
        }

        .form-step h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid var(--color-border);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .form-group-full {
          grid-column: 1 / -1;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          font-weight: 500;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .form-group .required::after {
          content: ' *';
          color: var(--color-error);
        }

        .form-control {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 2px solid var(--color-border);
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.2s ease;
          background: white;
        }

        .form-control:focus {
          outline: none;
          border-color: var(--color-primary);
        }

        .form-control.error {
          border-color: var(--color-error);
        }

        textarea.form-control {
          min-height: 120px;
          resize: vertical;
        }

        .radio-group {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .radio-option {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          padding: 0.75rem 1rem;
          border: 2px solid var(--color-border);
          border-radius: 8px;
          transition: all 0.2s ease;
          min-width: 120px;
          text-align: center;
        }

        .radio-option:hover {
          border-color: var(--color-primary-light);
        }

        .radio-option input[type="radio"] {
          margin: 0;
        }

        .radio-option input[type="radio"]:checked + label,
        .radio-option.selected {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: white;
        }

        .checkbox-group {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          padding: 1rem;
          border: 2px solid var(--color-border);
          border-radius: 8px;
          transition: border-color 0.2s ease;
        }

        .checkbox-group:hover {
          border-color: var(--color-primary-light);
        }

        .checkbox-group input[type="checkbox"] {
          width: 20px;
          height: 20px;
          margin: 0;
        }

        .error-message {
          color: var(--color-error);
          font-size: 0.875rem;
          margin-top: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .error-message::before {
          content: '⚠';
        }

        /* Navigation Buttons */
        .form-navigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid var(--color-border);
        }

        .btn {
          padding: 0.75rem 2rem;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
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

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none !important;
        }

        .btn.loading::after {
          content: '';
          width: 16px;
          height: 16px;
          border: 2px solid currentColor;
          border-right-color: transparent;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-left: 0.5rem;
        }

        /* Modal Styles */
        .modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          max-width: 500px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 2px solid var(--color-border);
        }

        .modal-header h3 {
          margin: 0;
          color: var(--color-success);
        }

        .modal-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--color-text-secondary);
        }

        .modal-body {
          padding: 2rem 1.5rem;
          text-align: center;
        }

        .success-icon {
          color: var(--color-success);
          margin-bottom: 1rem;
        }

        .modal-footer {
          padding: 1rem 1.5rem;
          border-top: 2px solid var(--color-border);
          text-align: center;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .consultation-page {
            padding: 1rem 0.5rem;
          }

          .consultation-header h1 {
            font-size: 2rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .consultation-form {
            padding: 1.5rem 1rem;
          }

          .progress-indicator {
            margin-bottom: 2rem;
          }

          .step-label {
            font-size: 0.8rem;
            max-width: 80px;
          }

          .radio-group {
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-navigation {
            flex-direction: column;
            gap: 1rem;
          }

          .btn {
            width: 100%;
            justify-content: center;
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;

    this.attachEventListeners();
    this.updateProgressIndicator();
  }

  /**
   * Render page header
   */
  renderHeader() {
    return `
      <div class="consultation-header">
        <h1>${t('consultation.title')}</h1>
        <p>${t('consultation.subtitle')}</p>
      </div>
    `;
  }

  /**
   * Render progress indicator
   */
  renderProgressIndicator() {
    const progressWidth = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;

    return `
      <div class="progress-indicator">
        <div class="progress-line" style="width: ${progressWidth}%"></div>

        <div class="step ${this.currentStep >= 1 ? (this.currentStep > 1 ? 'completed' : 'active') : ''}">
          <div class="step-circle">
            ${this.currentStep > 1 ? '✓' : '1'}
          </div>
          <div class="step-label">${t('consultation.steps.personal')}</div>
        </div>

        <div class="step ${this.currentStep >= 2 ? (this.currentStep > 2 ? 'completed' : 'active') : ''}">
          <div class="step-circle">
            ${this.currentStep > 2 ? '✓' : '2'}
          </div>
          <div class="step-label">${t('consultation.steps.details')}</div>
        </div>

        <div class="step ${this.currentStep >= 3 ? 'active' : ''}">
          <div class="step-circle">3</div>
          <div class="step-label">${t('consultation.steps.additional')}</div>
        </div>
      </div>
    `;
  }

  /**
   * Render consultation form
   */
  renderForm() {
    return `
      <div class="consultation-form">
        <form id="consultation-form" novalidate>
          <!-- Step 1: Personal Information -->
          <div class="form-step ${this.currentStep === 1 ? 'active' : ''}" data-step="1">
            <h2>${t('consultation.steps.personal')}</h2>

            <div class="form-grid">
              <div class="form-group">
                <label for="firstName" class="required">${t('consultation.fields.firstName')}</label>
                <input type="text" id="firstName" name="firstName" class="form-control"
                       value="${this.formData.firstName}" required>
                ${this.renderError('firstName')}
              </div>

              <div class="form-group">
                <label for="lastName" class="required">${t('consultation.fields.lastName')}</label>
                <input type="text" id="lastName" name="lastName" class="form-control"
                       value="${this.formData.lastName}" required>
                ${this.renderError('lastName')}
              </div>

              <div class="form-group">
                <label for="email" class="required">${t('consultation.fields.email')}</label>
                <input type="email" id="email" name="email" class="form-control"
                       value="${this.formData.email}" required>
                ${this.renderError('email')}
              </div>

              <div class="form-group">
                <label for="phone">${t('consultation.fields.phone')}</label>
                <input type="tel" id="phone" name="phone" class="form-control"
                       value="${this.formData.phone}">
                ${this.renderError('phone')}
              </div>

              <div class="form-group">
                <label for="company">${t('consultation.fields.company')}</label>
                <input type="text" id="company" name="company" class="form-control"
                       value="${this.formData.company}">
              </div>

              <div class="form-group">
                <label for="position">${t('consultation.fields.position')}</label>
                <input type="text" id="position" name="position" class="form-control"
                       value="${this.formData.position}">
              </div>
            </div>
          </div>

          <!-- Step 2: Consultation Details -->
          <div class="form-step ${this.currentStep === 2 ? 'active' : ''}" data-step="2">
            <h2>${t('consultation.steps.details')}</h2>

            <div class="form-group form-group-full">
              <label class="required">${t('consultation.fields.serviceType')}</label>
              <div class="radio-group">
                <div class="radio-option ${this.formData.serviceType === 'web-development' ? 'selected' : ''}"
                     data-value="web-development">
                  <input type="radio" name="serviceType" value="web-development"
                         ${this.formData.serviceType === 'web-development' ? 'checked' : ''}>
                  <label>${t('services.webDevelopment')}</label>
                </div>
                <div class="radio-option ${this.formData.serviceType === 'mobile-development' ? 'selected' : ''}"
                     data-value="mobile-development">
                  <input type="radio" name="serviceType" value="mobile-development"
                         ${this.formData.serviceType === 'mobile-development' ? 'checked' : ''}>
                  <label>${t('services.mobileDevelopment')}</label>
                </div>
                <div class="radio-option ${this.formData.serviceType === 'system-integration' ? 'selected' : ''}"
                     data-value="system-integration">
                  <input type="radio" name="serviceType" value="system-integration"
                         ${this.formData.serviceType === 'system-integration' ? 'checked' : ''}>
                  <label>${t('services.systemIntegration')}</label>
                </div>
                <div class="radio-option ${this.formData.serviceType === 'consulting' ? 'selected' : ''}"
                     data-value="consulting">
                  <input type="radio" name="serviceType" value="consulting"
                         ${this.formData.serviceType === 'consulting' ? 'checked' : ''}>
                  <label>${t('services.consulting')}</label>
                </div>
              </div>
              ${this.renderError('serviceType')}
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label for="consultationType">${t('consultation.fields.consultationType')}</label>
                <select id="consultationType" name="consultationType" class="form-control">
                  <option value="general" ${this.formData.consultationType === 'general' ? 'selected' : ''}>
                    ${t('consultation.types.general')}
                  </option>
                  <option value="technical" ${this.formData.consultationType === 'technical' ? 'selected' : ''}>
                    ${t('consultation.types.technical')}
                  </option>
                  <option value="project" ${this.formData.consultationType === 'project' ? 'selected' : ''}>
                    ${t('consultation.types.project')}
                  </option>
                  <option value="maintenance" ${this.formData.consultationType === 'maintenance' ? 'selected' : ''}>
                    ${t('consultation.types.maintenance')}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label for="budget">${t('consultation.fields.budget')}</label>
                <select id="budget" name="budget" class="form-control">
                  <option value="" ${!this.formData.budget ? 'selected' : ''}>
                    ${t('consultation.budget.notSure')}
                  </option>
                  <option value="under-10k" ${this.formData.budget === 'under-10k' ? 'selected' : ''}>
                    ${t('consultation.budget.under10k')}
                  </option>
                  <option value="10k-50k" ${this.formData.budget === '10k-50k' ? 'selected' : ''}>
                    ${t('consultation.budget.10k50k')}
                  </option>
                  <option value="50k-100k" ${this.formData.budget === '50k-100k' ? 'selected' : ''}>
                    ${t('consultation.budget.50k100k')}
                  </option>
                  <option value="over-100k" ${this.formData.budget === 'over-100k' ? 'selected' : ''}>
                    ${t('consultation.budget.over100k')}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label for="timeline">${t('consultation.fields.timeline')}</label>
                <select id="timeline" name="timeline" class="form-control">
                  <option value="" ${!this.formData.timeline ? 'selected' : ''}>
                    ${t('consultation.timeline.notSure')}
                  </option>
                  <option value="asap" ${this.formData.timeline === 'asap' ? 'selected' : ''}>
                    ${t('consultation.timeline.asap')}
                  </option>
                  <option value="1-3months" ${this.formData.timeline === '1-3months' ? 'selected' : ''}>
                    ${t('consultation.timeline.1to3months')}
                  </option>
                  <option value="3-6months" ${this.formData.timeline === '3-6months' ? 'selected' : ''}>
                    ${t('consultation.timeline.3to6months')}
                  </option>
                  <option value="6months+" ${this.formData.timeline === '6months+' ? 'selected' : ''}>
                    ${t('consultation.timeline.6monthsPlus')}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-group form-group-full">
              <label for="description" class="required">${t('consultation.fields.description')}</label>
              <textarea id="description" name="description" class="form-control"
                        placeholder="${t('consultation.placeholders.description')}" required>${this.formData.description}</textarea>
              ${this.renderError('description')}
            </div>
          </div>

          <!-- Step 3: Additional Information -->
          <div class="form-step ${this.currentStep === 3 ? 'active' : ''}" data-step="3">
            <h2>${t('consultation.steps.additional')}</h2>

            <div class="form-group form-group-full">
              <label>${t('consultation.fields.preferredContact')}</label>
              <div class="radio-group">
                <div class="radio-option ${this.formData.preferredContact === 'email' ? 'selected' : ''}"
                     data-value="email">
                  <input type="radio" name="preferredContact" value="email"
                         ${this.formData.preferredContact === 'email' ? 'checked' : ''}>
                  <label>${t('consultation.contact.email')}</label>
                </div>
                <div class="radio-option ${this.formData.preferredContact === 'phone' ? 'selected' : ''}"
                     data-value="phone">
                  <input type="radio" name="preferredContact" value="phone"
                         ${this.formData.preferredContact === 'phone' ? 'checked' : ''}>
                  <label>${t('consultation.contact.phone')}</label>
                </div>
                <div class="radio-option ${this.formData.preferredContact === 'video' ? 'selected' : ''}"
                     data-value="video">
                  <input type="radio" name="preferredContact" value="video"
                         ${this.formData.preferredContact === 'video' ? 'checked' : ''}>
                  <label>${t('consultation.contact.video')}</label>
                </div>
              </div>
            </div>

            <div class="form-group form-group-full">
              <label for="preferredTime">${t('consultation.fields.preferredTime')}</label>
              <select id="preferredTime" name="preferredTime" class="form-control">
                <option value="" ${!this.formData.preferredTime ? 'selected' : ''}>
                  ${t('consultation.time.noPreference')}
                </option>
                <option value="morning" ${this.formData.preferredTime === 'morning' ? 'selected' : ''}>
                  ${t('consultation.time.morning')}
                </option>
                <option value="afternoon" ${this.formData.preferredTime === 'afternoon' ? 'selected' : ''}>
                  ${t('consultation.time.afternoon')}
                </option>
                <option value="evening" ${this.formData.preferredTime === 'evening' ? 'selected' : ''}>
                  ${t('consultation.time.evening')}
                </option>
              </select>
            </div>

            <div class="form-group form-group-full">
              <div class="checkbox-group">
                <input type="checkbox" id="agreedToTerms" name="agreedToTerms"
                       ${this.formData.agreedToTerms ? 'checked' : ''} required>
                <label for="agreedToTerms">
                  ${t('consultation.fields.agreedToTerms')}
                  <a href="/terms" target="_blank">${t('consultation.termsLink')}</a>
                </label>
              </div>
              ${this.renderError('agreedToTerms')}
            </div>

            <div class="form-group form-group-full">
              <div class="checkbox-group">
                <input type="checkbox" id="subscribeNewsletter" name="subscribeNewsletter"
                       ${this.formData.subscribeNewsletter ? 'checked' : ''}>
                <label for="subscribeNewsletter">
                  ${t('consultation.fields.subscribeNewsletter')}
                </label>
              </div>
            </div>
          </div>
        </form>
      </div>
    `;
  }

  /**
   * Render submit section with navigation
   */
  renderSubmitSection() {
    return `
      <div class="form-navigation">
        <button type="button" id="prev-btn" class="btn btn-secondary"
                ${this.currentStep === 1 ? 'style="visibility: hidden;"' : ''}>
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.42-1.41L7.83 13H20v-2z"/>
          </svg>
          ${t('common.previous')}
        </button>

        <button type="button" id="next-btn" class="btn btn-primary"
                ${this.currentStep === this.totalSteps ? 'style="display: none;"' : ''}>
          ${t('common.next')}
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 13h12.17l-5.59 5.59L12 20l8-8-8-8-1.42 1.41L16.17 11H4v2z"/>
          </svg>
        </button>

        <button type="submit" id="submit-btn" class="btn btn-primary"
                ${this.currentStep !== this.totalSteps ? 'style="display: none;"' : ''}
                ${this.isSubmitting ? 'disabled' : ''}>
          ${this.isSubmitting ? t('consultation.submitting') : t('consultation.submit')}
        </button>
      </div>
    `;
  }

  /**
   * Render error message for field
   */
  renderError(fieldName) {
    return this.errors[fieldName] ?
      `<div class="error-message">${this.errors[fieldName]}</div>` : '';
  }

  /**
   * Load pre-fill data from URL params or session storage
   */
  loadPreFillData() {
    // Check URL parameters for pre-fill data
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get('service')) {
      this.formData.serviceType = urlParams.get('service');
    }

    if (urlParams.get('product')) {
      this.formData.description = `${t('consultation.prefill.productInquiry')}: ${urlParams.get('product')}`;
    }

    // Load from session storage if available
    const savedData = sessionStorage.getItem('consultationFormData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        this.formData = { ...this.formData, ...parsed };
      } catch (error) {
        console.warn('Failed to parse saved form data:', error);
      }
    }
  }

  /**
   * Save form data to session storage
   */
  saveFormData() {
    try {
      sessionStorage.setItem('consultationFormData', JSON.stringify(this.formData));
    } catch (error) {
      console.warn('Failed to save form data:', error);
    }
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');
    const form = document.getElementById('consultation-form');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.previousStep());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextStep());
    }

    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    // Form input listeners
    this.attachFormInputListeners();

    // Modal listeners
    this.attachModalListeners();
  }

  /**
   * Attach form input listeners
   */
  attachFormInputListeners() {
    const form = document.getElementById('consultation-form');
    if (!form) return;

    // Text inputs
    form.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('blur', () => {
        this.updateFormData(input);
        this.validateField(input.name);
        this.saveFormData();
      });

      input.addEventListener('input', () => {
        this.updateFormData(input);
        if (this.errors[input.name]) {
          this.validateField(input.name);
        }
      });
    });

    // Radio button groups
    form.querySelectorAll('.radio-option').forEach(option => {
      option.addEventListener('click', () => {
        const input = option.querySelector('input[type="radio"]');
        if (input) {
          input.checked = true;
          this.updateFormData(input);
          this.validateField(input.name);
          this.updateRadioGroupDisplay(input.name);
          this.saveFormData();
        }
      });
    });

    // Checkbox groups
    form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        this.updateFormData(checkbox);
        this.validateField(checkbox.name);
        this.saveFormData();
      });
    });
  }

  /**
   * Attach modal event listeners
   */
  attachModalListeners() {
    const modal = document.getElementById('success-modal');
    const closeBtn = modal.querySelector('.modal-close');
    const okBtn = document.getElementById('close-success-modal');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeSuccessModal());
    }

    if (okBtn) {
      okBtn.addEventListener('click', () => this.closeSuccessModal());
    }

    // Close modal on backdrop click
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeSuccessModal();
        }
      });
    }
  }

  /**
   * Update form data from input
   */
  updateFormData(input) {
    const { name, type, checked, value } = input;

    if (type === 'checkbox') {
      this.formData[name] = checked;
    } else {
      this.formData[name] = value;
    }
  }

  /**
   * Update radio group display
   */
  updateRadioGroupDisplay(groupName) {
    const radioOptions = document.querySelectorAll(`input[name="${groupName}"]`);
    radioOptions.forEach(radio => {
      const option = radio.closest('.radio-option');
      if (option) {
        if (radio.checked) {
          option.classList.add('selected');
        } else {
          option.classList.remove('selected');
        }
      }
    });
  }

  /**
   * Go to next step
   */
  nextStep() {
    if (this.validateCurrentStep()) {
      this.currentStep = Math.min(this.currentStep + 1, this.totalSteps);
      this.updateStepDisplay();
      this.updateProgressIndicator();
      this.scrollToTop();
    }
  }

  /**
   * Go to previous step
   */
  previousStep() {
    this.currentStep = Math.max(this.currentStep - 1, 1);
    this.updateStepDisplay();
    this.updateProgressIndicator();
    this.scrollToTop();
  }

  /**
   * Update step display
   */
  updateStepDisplay() {
    // Update form steps
    document.querySelectorAll('.form-step').forEach((step, index) => {
      step.classList.toggle('active', index + 1 === this.currentStep);
    });

    // Update navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');

    if (prevBtn) {
      prevBtn.style.visibility = this.currentStep === 1 ? 'hidden' : 'visible';
    }

    if (nextBtn) {
      nextBtn.style.display = this.currentStep === this.totalSteps ? 'none' : 'inline-flex';
    }

    if (submitBtn) {
      submitBtn.style.display = this.currentStep === this.totalSteps ? 'inline-flex' : 'none';
    }
  }

  /**
   * Update progress indicator
   */
  updateProgressIndicator() {
    const container = document.querySelector('.progress-indicator');
    if (container) {
      const progressHTML = this.renderProgressIndicator();
      container.outerHTML = progressHTML;
    }
  }

  /**
   * Validate current step
   */
  validateCurrentStep() {
    this.errors = {};
    let isValid = true;

    if (this.currentStep === 1) {
      // Personal information validation
      if (!this.formData.firstName.trim()) {
        this.errors.firstName = t('validation.required');
        isValid = false;
      }

      if (!this.formData.lastName.trim()) {
        this.errors.lastName = t('validation.required');
        isValid = false;
      }

      if (!this.formData.email.trim()) {
        this.errors.email = t('validation.required');
        isValid = false;
      } else if (!this.isValidEmail(this.formData.email)) {
        this.errors.email = t('validation.invalidEmail');
        isValid = false;
      }

    } else if (this.currentStep === 2) {
      // Consultation details validation
      if (!this.formData.serviceType) {
        this.errors.serviceType = t('validation.required');
        isValid = false;
      }

      if (!this.formData.description.trim()) {
        this.errors.description = t('validation.required');
        isValid = false;
      } else if (this.formData.description.trim().length < 20) {
        this.errors.description = t('validation.minLength', { min: 20 });
        isValid = false;
      }

    } else if (this.currentStep === 3) {
      // Additional information validation
      if (!this.formData.agreedToTerms) {
        this.errors.agreedToTerms = t('validation.mustAcceptTerms');
        isValid = false;
      }
    }

    this.displayErrors();
    return isValid;
  }

  /**
   * Validate individual field
   */
  validateField(fieldName) {
    delete this.errors[fieldName];

    switch (fieldName) {
      case 'firstName':
      case 'lastName':
        if (!this.formData[fieldName].trim()) {
          this.errors[fieldName] = t('validation.required');
        }
        break;

      case 'email':
        if (!this.formData.email.trim()) {
          this.errors.email = t('validation.required');
        } else if (!this.isValidEmail(this.formData.email)) {
          this.errors.email = t('validation.invalidEmail');
        }
        break;

      case 'serviceType':
        if (!this.formData.serviceType) {
          this.errors.serviceType = t('validation.required');
        }
        break;

      case 'description':
        if (!this.formData.description.trim()) {
          this.errors.description = t('validation.required');
        } else if (this.formData.description.trim().length < 20) {
          this.errors.description = t('validation.minLength', { min: 20 });
        }
        break;

      case 'agreedToTerms':
        if (!this.formData.agreedToTerms) {
          this.errors.agreedToTerms = t('validation.mustAcceptTerms');
        }
        break;
    }

    this.displayFieldError(fieldName);
  }

  /**
   * Display all errors
   */
  displayErrors() {
    Object.keys(this.errors).forEach(fieldName => {
      this.displayFieldError(fieldName);
    });
  }

  /**
   * Display error for specific field
   */
  displayFieldError(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    const existingError = document.querySelector(`[name="${fieldName}"] + .error-message, [name="${fieldName}"] ~ .error-message`);

    // Remove existing error
    if (existingError) {
      existingError.remove();
    }

    // Add error class and message
    if (field) {
      if (this.errors[fieldName]) {
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = this.errors[fieldName];

        // Insert after the field or its parent group
        const radioGroup = field.closest('.radio-group');
        const checkboxGroup = field.closest('.checkbox-group');

        if (radioGroup) {
          radioGroup.parentNode.insertBefore(errorDiv, radioGroup.nextSibling);
        } else if (checkboxGroup) {
          checkboxGroup.parentNode.insertBefore(errorDiv, checkboxGroup.nextSibling);
        } else {
          field.parentNode.insertBefore(errorDiv, field.nextSibling);
        }
      } else {
        field.classList.remove('error');
      }
    }
  }

  /**
   * Handle form submission
   */
  async handleSubmit(event) {
    event.preventDefault();

    if (!this.validateCurrentStep() || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
      submitBtn.textContent = t('consultation.submitting');
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
    }

    try {
      // Prepare submission data
      const submissionData = {
        ...this.formData,
        submittedAt: new Date().toISOString(),
        language: document.documentElement.lang || 'en'
      };

      // Submit to API
      const response = await API.submitConsultation(submissionData);

      if (response.success) {
        // Clear form data from session storage
        sessionStorage.removeItem('consultationFormData');

        // Show success modal
        this.showSuccessModal();

        // Optional: Track conversion
        if (window.gtag) {
          window.gtag('event', 'consultation_submitted', {
            'event_category': 'form',
            'event_label': submissionData.serviceType
          });
        }
      } else {
        throw new Error(response.message || t('consultation.submitError'));
      }

    } catch (error) {
      console.error('Consultation submission error:', error);
      alert(t('consultation.submitError') + ': ' + error.message);

    } finally {
      this.isSubmitting = false;
      if (submitBtn) {
        submitBtn.textContent = t('consultation.submit');
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    }
  }

  /**
   * Show success modal
   */
  showSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
      modal.style.display = 'flex';

      // Focus management for accessibility
      const closeBtn = modal.querySelector('#close-success-modal');
      if (closeBtn) {
        closeBtn.focus();
      }
    }
  }

  /**
   * Close success modal and redirect
   */
  closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
      modal.style.display = 'none';
    }

    // Redirect to home page
    if (window.router) {
      window.router.navigate('/');
    } else {
      window.location.href = '/';
    }
  }

  /**
   * Scroll to top of page
   */
  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Validate email format
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Destroy component and cleanup
   */
  destroy() {
    // Clear any timeouts or intervals
    // Remove event listeners if needed
    // The DOM cleanup will be handled by the router
  }
}

export default ConsultationPage;