# Tasks: Sora-ya Corporate Website MVP

**Input**: Design documents from `/Users/yoshiloop/workspace/sora-ya/specs/001-build-a-web/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/, quickstart.md
**Context**: Create an MVP version that can be tested locally with core functionality

## MVP Scope
Focus on essential features for local testing:
- Corporate website with services showcase
- Basic product catalog (no payments in MVP)
- Consultation request form
- Multi-language support (English + Japanese)
- Local development setup with database

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- File paths are absolute from repository root

## Phase 3.1: Project Setup

- [X] T001 Create backend project structure at `backend/` with Spring Boot 3.x and Java 21
- [X] T002 Create frontend project structure at `frontend/` with Vite 5.x and vanilla JavaScript
- [X] T003 [P] Configure backend Maven dependencies (Spring Boot Starter Web, Data JPA, PostgreSQL, Validation)
- [X] T004 [P] Configure frontend package.json with Vite, ESLint, and minimal dependencies
- [X] T005 [P] Setup PostgreSQL database schema and connection configuration
- [X] T006 [P] Configure backend application.yml for development environment
- [X] T007 [P] Configure frontend .env.development with API base URL and language settings

## Phase 3.2: Database & Models (TDD Setup)

- [X] T008 [P] Create PostgreSQL database tables based on data-model.md in `backend/src/main/resources/db/migration/`
- [X] T009 [P] Create User entity model in `backend/src/main/java/com/soraya/model/User.java`
- [X] T010 [P] Create Product entity model in `backend/src/main/java/com/soraya/model/Product.java`
- [X] T011 [P] Create Service entity model in `backend/src/main/java/com/soraya/model/Service.java`
- [X] T012 [P] Create ConsultationRequest entity model in `backend/src/main/java/com/soraya/model/ConsultationRequest.java`
- [X] T013 [P] Create Content entity model for multi-language support in `backend/src/main/java/com/soraya/model/Content.java`

## Phase 3.3: Repository Layer

- [X] T014 [P] Create UserRepository interface in `backend/src/main/java/com/soraya/repository/UserRepository.java`
- [X] T015 [P] Create ProductRepository interface in `backend/src/main/java/com/soraya/repository/ProductRepository.java`
- [X] T016 [P] Create ServiceRepository interface in `backend/src/main/java/com/soraya/repository/ServiceRepository.java`
- [X] T017 [P] Create ConsultationRequestRepository interface in `backend/src/main/java/com/soraya/repository/ConsultationRequestRepository.java`
- [X] T018 [P] Create ContentRepository interface in `backend/src/main/java/com/soraya/repository/ContentRepository.java`

## Phase 3.4: Contract Tests (MUST COMPLETE BEFORE 3.5)
**CRITICAL: These tests MUST be written and MUST FAIL before ANY service implementation**

- [X] T019 [P] Contract test GET /api/v1/services in `backend/src/test/java/com/soraya/controller/ServiceControllerTest.java`
- [X] T020 [P] Contract test GET /api/v1/products in `backend/src/test/java/com/soraya/controller/ProductControllerTest.java`
- [X] T021 [P] Contract test POST /api/v1/consultations in `backend/src/test/java/com/soraya/controller/ConsultationControllerTest.java`
- [X] T022 [P] Contract test GET /api/v1/content/{key} in `backend/src/test/java/com/soraya/controller/ContentControllerTest.java`
- [X] T023 [P] Integration test service inquiry flow in `backend/src/test/java/com/soraya/integration/ServiceInquiryFlowTest.java`

## Phase 3.5: Backend Services (ONLY after tests are failing)

- [X] T024 [P] ServiceService class with CRUD operations in `backend/src/main/java/com/soraya/service/ServiceService.java`
- [X] T025 [P] ProductService class with catalog operations in `backend/src/main/java/com/soraya/service/ProductService.java`
- [X] T026 [P] ConsultationService class with form handling in `backend/src/main/java/com/soraya/service/ConsultationService.java`
- [X] T027 [P] ContentService class with multi-language support in `backend/src/main/java/com/soraya/service/ContentService.java`

## Phase 3.6: REST Controllers

- [X] T028 ServiceController with GET /api/v1/services endpoint in `backend/src/main/java/com/soraya/controller/ServiceController.java`
- [X] T029 ProductController with GET /api/v1/products endpoint in `backend/src/main/java/com/soraya/controller/ProductController.java`
- [X] T030 ConsultationController with POST /api/v1/consultations endpoint in `backend/src/main/java/com/soraya/controller/ConsultationController.java`
- [X] T031 ContentController with GET /api/v1/content/{key} endpoint in `backend/src/main/java/com/soraya/controller/ContentController.java`
- [X] T032 Add CORS configuration for frontend in `backend/src/main/java/com/soraya/controller/WebConfig.java`

## Phase 3.7: Frontend Core Components

- [X] T033 [P] Create base HTML structure with navigation in `frontend/src/index.html`
- [X] T034 [P] Create CSS framework with responsive design in `frontend/src/styles/main.css`
- [X] T035 [P] Create language switcher component in `frontend/src/components/LanguageSwitcher.js`
- [X] T036 [P] Create API client utility for backend communication in `frontend/src/utils/api.js`
- [X] T037 [P] Create router utility for SPA navigation in `frontend/src/utils/router.js`

## Phase 3.8: Frontend Pages

- [X] T038 [P] Create homepage component in `frontend/src/pages/HomePage.js`
- [X] T039 [P] Create services page component in `frontend/src/pages/ServicesPage.js`
- [X] T040 [P] Create products page component in `frontend/src/pages/ProductsPage.js`
- [X] T041 [P] Create consultation form component in `frontend/src/pages/ConsultationPage.js`
- [X] T042 Integrate language switching with content loading in `frontend/src/main.js`

## Phase 3.9: Multi-language Support

- [X] T043 [P] Create English content JSON files in `frontend/src/locales/en.json`
- [X] T044 [P] Create Japanese content JSON files in `frontend/src/locales/ja.json`
- [X] T045 [P] Create localization utility functions in `frontend/src/utils/i18n.js`
- [X] T046 Implement dynamic content loading based on language selection

## Phase 3.10: Data Population & Testing

- [ ] T047 [P] Create database seed script with sample services in `backend/src/main/resources/data.sql`
- [ ] T048 [P] Create database seed script with sample products in `backend/src/main/resources/data.sql`
- [ ] T049 [P] Create sample multi-language content entries in database
- [ ] T050 [P] Create development startup script in `scripts/start-dev.sh`

## Phase 3.11: Integration & Validation

- [ ] T051 Test complete service inquiry user journey from quickstart.md
- [ ] T052 Test multi-language switching functionality
- [ ] T053 Test product catalog browsing
- [ ] T054 Verify responsive design on mobile devices
- [ ] T055 Test form validation and error handling
- [ ] T056 [P] Create README.md with local development setup instructions
- [ ] T057 [P] Verify all tests pass and coverage >90%

## Dependencies

**Critical Dependencies**:
- T008 (database tables) blocks T009-T013 (entity models)
- T009-T013 (entity models) blocks T014-T018 (repositories)
- T014-T018 (repositories) blocks T024-T027 (services)
- T019-T023 (contract tests) MUST complete before T024-T031 (implementation)
- T024-T027 (services) blocks T028-T031 (controllers)
- T032 (CORS) blocks frontend-backend integration
- T036 (API client) blocks T038-T041 (pages)
- T043-T045 (i18n setup) blocks T046 (dynamic content)

**Setup Dependencies**:
- T001-T007 (project setup) before everything else
- T005 (database setup) blocks T008 (tables)
- T006-T007 (config) blocks T047-T049 (data seeding)

## Parallel Execution Examples

### Phase 3.2 - Models (after database tables)
```bash
# Launch T009-T013 together:
Task: "Create User entity model in backend/src/main/java/com/soraya/model/User.java"
Task: "Create Product entity model in backend/src/main/java/com/soraya/model/Product.java"
Task: "Create Service entity model in backend/src/main/java/com/soraya/model/Service.java"
Task: "Create ConsultationRequest entity model in backend/src/main/java/com/soraya/model/ConsultationRequest.java"
Task: "Create Content entity model in backend/src/main/java/com/soraya/model/Content.java"
```

### Phase 3.4 - Contract Tests
```bash
# Launch T019-T023 together:
Task: "Contract test GET /api/v1/services in backend/src/test/java/com/soraya/controller/ServiceControllerTest.java"
Task: "Contract test GET /api/v1/products in backend/src/test/java/com/soraya/controller/ProductControllerTest.java"
Task: "Contract test POST /api/v1/consultations in backend/src/test/java/com/soraya/controller/ConsultationControllerTest.java"
Task: "Contract test GET /api/v1/content/{key} in backend/src/test/java/com/soraya/controller/ContentControllerTest.java"
Task: "Integration test service inquiry flow in backend/src/test/java/com/soraya/integration/ServiceInquiryFlowTest.java"
```

### Phase 3.7 - Frontend Components
```bash
# Launch T033-T037 together:
Task: "Create base HTML structure with navigation in frontend/src/index.html"
Task: "Create CSS framework with responsive design in frontend/src/styles/main.css"
Task: "Create language switcher component in frontend/src/components/LanguageSwitcher.js"
Task: "Create API client utility for backend communication in frontend/src/utils/api.js"
Task: "Create router utility for SPA navigation in frontend/src/utils/router.js"
```

## MVP Success Criteria

Upon completion, the MVP should support:

1. **Local Development**:
   - Backend running on localhost:8080
   - Frontend running on localhost:5173
   - PostgreSQL database with sample data

2. **Core Functionality**:
   - Browse services in English and Japanese
   - View product catalog
   - Submit consultation requests
   - Language switching without page reload

3. **Testing Ready**:
   - All contract tests passing
   - Integration tests for user journeys
   - Manual testing scenarios from quickstart.md

4. **Code Quality**:
   - >90% test coverage
   - Linting rules enforced
   - Documentation for setup and usage

## Notes

- **MVP Focus**: Prioritizes core functionality over advanced features (no payments, simplified auth)
- **[P] Tasks**: Different files, can run in parallel
- **Sequential Tasks**: Same files or dependencies, must run in order
- **TDD Approach**: Contract tests must fail before implementation
- **Local Testing**: Designed for easy local development and testing
- **Responsive**: Mobile-friendly design from the start

## Excluded from MVP

- Payment processing (Stripe/PayPal integration)
- Social login authentication
- Advanced admin features
- Email notifications
- Performance optimizations
- Production deployment configurations
- Advanced GDPR compliance features

These features will be added in subsequent iterations after MVP validation.

## Estimated Development Time

- **Setup (T001-T007)**: 2-3 hours
- **Database & Models (T008-T018)**: 3-4 hours
- **Contract Tests (T019-T023)**: 4-5 hours
- **Backend Services (T024-T032)**: 6-8 hours
- **Frontend Core (T033-T042)**: 8-10 hours
- **Multi-language (T043-T046)**: 3-4 hours
- **Data & Testing (T047-T057)**: 4-5 hours

**Total Estimated Time: 30-39 hours**

This provides a solid MVP foundation that can be tested locally and demonstrates all core functionality for stakeholder validation.