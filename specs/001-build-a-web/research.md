# Research: Sora-ya Web Application Architecture

## User Authentication Method

**Decision**: Email/password authentication with optional social login (Google)

**Rationale**:
- Email/password provides widest compatibility for business users
- Google OAuth adds convenience for international users
- Simpler than enterprise SSO for small business needs
- Aligns with minimal dependency constraint

**Alternatives considered**:
- Enterprise SSO: Too complex for initial deployment
- Social-only login: Excludes users without social accounts
- Multi-factor auth: Can be added later as enhancement

## Data Retention Policy

**Decision**: 7 years for financial records, 2 years for user data with consent, immediate deletion on request

**Rationale**:
- GDPR compliance requires explicit retention periods
- Business financial records typically require 7-year retention
- User preferences and non-financial data can be shorter retention
- Right to deletion must be honored immediately

**Alternatives considered**:
- Indefinite retention: GDPR violation
- 1-year retention: Too short for business relationship building
- No deletion capability: GDPR violation

## Payment Processing

**Decision**: Stripe integration for credit/debit cards, PayPal for alternative payments

**Rationale**:
- Stripe provides excellent developer experience with Spring Boot
- PayPal covers users who prefer not to enter card details
- Both support international transactions (English/Japanese/Dutch markets)
- Strong security compliance and fraud protection

**Alternatives considered**:
- Cryptocurrency: Too volatile and limited adoption for business services
- Bank transfers only: Too slow for e-commerce
- Single payment processor: Reduces customer options

## Inventory Management

**Decision**: Real-time inventory tracking with PostgreSQL transactions

**Rationale**:
- PostgreSQL ACID properties ensure inventory consistency
- Real-time updates prevent overselling
- Transaction rollback handles payment failures
- Scales to 10k+ concurrent users with proper indexing

**Alternatives considered**:
- Manual inventory updates: Error-prone and doesn't scale
- Eventually consistent model: Risk of overselling
- External inventory system: Adds complexity and dependencies

## Admin Access Levels

**Decision**: Three-tier role system: Super Admin, Content Manager, Order Manager

**Rationale**:
- Super Admin: Full system access for technical operations
- Content Manager: Service descriptions, pricing, website content
- Order Manager: Order processing, customer service, inventory
- Follows principle of least privilege

**Alternatives considered**:
- Single admin role: Too broad access for content editors
- Fine-grained permissions: Over-engineered for small business
- No role separation: Security risk

## Multi-language Content Management

**Decision**: Database-driven content with language codes, JSON structure for nested content

**Rationale**:
- PostgreSQL JSONB provides efficient multi-language storage
- Language switching without page reload improves UX
- Content versioning and translation workflow support
- SEO-friendly URL structure with language prefixes

**Alternatives considered**:
- Separate tables per language: Database complexity
- File-based translations: Harder to manage dynamically
- External translation service: Unnecessary dependency for initial version

## E-commerce Product Categories

**Decision**: Software tools, Digital resources, Consulting packages

**Rationale**:
- Aligns with Sora-ya's software development and IT consulting focus
- Digital products reduce shipping complexity
- Consulting packages bridge service inquiry and e-commerce

**Alternatives considered**:
- Physical products: Adds shipping/inventory complexity
- Single product type: Limits business model flexibility
- Unlimited categories: Over-engineering for initial launch

## Frontend Build and Deployment

**Decision**: Vite for development, static asset generation for production deployment

**Rationale**:
- Vite provides fast development experience with Hot Module Replacement
- Vanilla JS approach maintains compatibility and performance
- Static assets can be served via CDN for global performance
- Minimal build complexity aligns with simple dependency requirement

**Alternatives considered**:
- Webpack: More complex configuration for minimal benefit
- Framework-based (React/Vue): Adds unnecessary complexity
- No build step: Loses development experience benefits

## Backend API Design

**Decision**: RESTful API with OpenAPI documentation, stateless design

**Rationale**:
- REST aligns with Spring Boot conventions and tooling
- Stateless design supports horizontal scaling
- OpenAPI provides automatic documentation generation
- JSON responses support multi-language content structure

**Alternatives considered**:
- GraphQL: Over-engineered for this use case
- SOAP: Legacy approach with unnecessary complexity
- RPC-style: Less standard than REST for web applications