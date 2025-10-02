# Data Model: Sora-ya Web Application

## Core Entities

### User
**Purpose**: Customer accounts for authentication and order tracking

**Fields**:
- `id`: UUID primary key
- `email`: String, unique, required
- `password_hash`: String, required
- `first_name`: String, required
- `last_name`: String, required
- `preferred_language`: Enum (EN, JA, NL), default EN
- `created_at`: Timestamp
- `updated_at`: Timestamp
- `last_login`: Timestamp
- `is_active`: Boolean, default true

**Validation Rules**:
- Email must be valid format and unique
- Password minimum 8 characters, mixed case, numbers
- Names minimum 2 characters, no special characters
- Language must be supported language code

**Relationships**:
- One-to-many with Orders
- One-to-many with ConsultationRequests

### Product
**Purpose**: E-commerce items for sale (software tools, digital resources, consulting packages)

**Fields**:
- `id`: UUID primary key
- `sku`: String, unique, required
- `name`: JSONB (multi-language: {en, ja, nl})
- `description`: JSONB (multi-language: {en, ja, nl})
- `price`: Decimal (precision 10, scale 2)
- `currency`: String, default "USD"
- `category`: Enum (SOFTWARE_TOOLS, DIGITAL_RESOURCES, CONSULTING_PACKAGES)
- `inventory_count`: Integer, required
- `is_active`: Boolean, default true
- `image_url`: String (external reference)
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Validation Rules**:
- SKU must be unique and alphanumeric
- Price must be positive
- Inventory count must be non-negative
- All language versions required for name and description
- Image URL must be valid HTTP/HTTPS

**Relationships**:
- One-to-many with OrderItems
- Many-to-one with ProductCategory (implicit via enum)

### Order
**Purpose**: Purchase transactions and order tracking

**Fields**:
- `id`: UUID primary key
- `user_id`: UUID, foreign key to User
- `order_number`: String, unique, auto-generated
- `status`: Enum (PENDING, PAID, SHIPPED, DELIVERED, CANCELLED)
- `total_amount`: Decimal (precision 10, scale 2)
- `currency`: String, default "USD"
- `payment_method`: String (stripe, paypal)
- `payment_id`: String (external payment processor ID)
- `billing_address`: JSONB ({street, city, country, postal_code})
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Validation Rules**:
- Total amount must be positive
- Order number format: ORD-YYYYMMDD-XXXXXX
- Status transitions must follow business rules
- Billing address must have required fields

**State Transitions**:
- PENDING → PAID (payment successful)
- PAID → SHIPPED (digital delivery)
- SHIPPED → DELIVERED (confirmation)
- Any status → CANCELLED (within business rules)

**Relationships**:
- Many-to-one with User
- One-to-many with OrderItems

### OrderItem
**Purpose**: Individual items within an order

**Fields**:
- `id`: UUID primary key
- `order_id`: UUID, foreign key to Order
- `product_id`: UUID, foreign key to Product
- `quantity`: Integer, required
- `unit_price`: Decimal (price at time of order)
- `total_price`: Decimal (calculated: quantity * unit_price)

**Validation Rules**:
- Quantity must be positive
- Unit price must match product price at order time
- Total price must equal quantity * unit_price

**Relationships**:
- Many-to-one with Order
- Many-to-one with Product

### ConsultationRequest
**Purpose**: Service inquiry form submissions

**Fields**:
- `id`: UUID primary key
- `user_id`: UUID, foreign key to User (optional - allows anonymous)
- `first_name`: String, required
- `last_name`: String, required
- `email`: String, required
- `company`: String, optional
- `phone`: String, optional
- `service_type`: Enum (SOFTWARE_DEVELOPMENT, IT_CONSULTING, CUSTOM_SOLUTION)
- `project_description`: Text, required
- `budget_range`: Enum (UNDER_10K, 10K_50K, 50K_100K, OVER_100K)
- `timeline`: String, optional
- `status`: Enum (NEW, CONTACTED, IN_PROGRESS, COMPLETED, CLOSED)
- `preferred_language`: Enum (EN, JA, NL)
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Validation Rules**:
- Email must be valid format
- Project description minimum 50 characters
- Names minimum 2 characters
- Phone format validation if provided

**Relationships**:
- Many-to-one with User (optional)

### Content
**Purpose**: Multi-language website content management

**Fields**:
- `id`: UUID primary key
- `content_key`: String, unique (e.g., "homepage.hero.title")
- `content_type`: Enum (TEXT, HTML, MARKDOWN)
- `content`: JSONB (multi-language: {en, ja, nl})
- `is_active`: Boolean, default true
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Validation Rules**:
- Content key must be unique and follow naming convention
- All language versions required
- HTML content must be sanitized

**Relationships**:
- Self-referential for content hierarchy (optional)

### Service
**Purpose**: Company service offerings display

**Fields**:
- `id`: UUID primary key
- `service_code`: String, unique
- `name`: JSONB (multi-language: {en, ja, nl})
- `description`: JSONB (multi-language: {en, ja, nl})
- `short_description`: JSONB (multi-language: {en, ja, nl})
- `features`: JSONB (array of multi-language feature objects)
- `starting_price`: Decimal, optional
- `currency`: String, default "USD"
- `is_featured`: Boolean, default false
- `display_order`: Integer, default 0
- `image_url`: String (external reference)
- `is_active`: Boolean, default true
- `created_at`: Timestamp
- `updated_at`: Timestamp

**Validation Rules**:
- Service code must be unique and alphanumeric
- All language versions required for display fields
- Starting price must be positive if provided
- Display order for homepage/listing organization

**Relationships**:
- One-to-many with ConsultationRequests (via service_type mapping)

## Database Indexes

**Performance Optimization**:
- `users.email` - unique index for authentication
- `products.sku` - unique index for inventory lookup
- `products.category, products.is_active` - composite index for category filtering
- `orders.user_id, orders.created_at` - composite index for user order history
- `orders.status` - index for order management
- `consultation_requests.status, consultation_requests.created_at` - composite index for admin workflow
- `content.content_key` - unique index for content lookup

**Multi-language Support**:
- PostgreSQL JSONB GIN indexes on content fields for efficient language-specific queries
- Full-text search indexes on description fields for product/service search

## Data Relationships Summary

```
User (1) -----> (M) Order (1) -----> (M) OrderItem (M) -----> (1) Product
User (1) -----> (M) ConsultationRequest

Content (independent - CMS)
Service (independent - display)
```

## GDPR Compliance Considerations

**Data Retention**:
- User accounts: 2 years after last login (with consent renewal)
- Order data: 7 years for financial/tax purposes
- Consultation requests: 2 years or until resolved
- Audit trail for data deletion requests

**Data Anonymization**:
- Replace PII with anonymized identifiers after retention period
- Maintain statistical data without personal identifiers
- Secure deletion of payment processor data coordination