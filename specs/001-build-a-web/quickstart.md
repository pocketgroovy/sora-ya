# Quickstart: Sora-ya Web Application

## End-to-End User Journey Tests

### Test Scenario 1: Service Inquiry Flow
**Objective**: Verify a potential client can browse services and submit consultation request

**Prerequisites**:
- Application running on localhost:3000 (frontend) and localhost:8080 (backend)
- Test database with sample service data
- Email service configured for notifications

**Steps**:
1. **Navigate to homepage**
   - Open browser to `http://localhost:3000`
   - Verify page loads within 2 seconds
   - Verify default language is English

2. **Language switching**
   - Click language selector in header
   - Select "日本語" (Japanese)
   - Verify all content switches to Japanese
   - Verify URL includes `/ja/` prefix
   - Switch back to English

3. **Browse services**
   - Click "Services" in navigation menu
   - Verify service list displays with images and descriptions
   - Click on "Software Development" service
   - Verify service detail page loads with features and pricing

4. **Submit consultation request**
   - Click "Request Consultation" button
   - Fill out form with test data:
     - First Name: "Test"
     - Last Name: "User"
     - Email: "test@example.com"
     - Company: "Test Company"
     - Service Type: "Software Development"
     - Project Description: "Need a custom e-commerce platform for our business..."
     - Budget Range: "50K-100K"
   - Click "Submit Request"
   - Verify success message appears
   - Verify confirmation email sent to test@example.com

**Expected Results**:
- All pages load within 2 seconds
- Language switching works without data loss
- Form validation prevents submission with missing required fields
- Consultation request saved to database with status "NEW"
- Email notification sent to both user and company

### Test Scenario 2: E-commerce Purchase Flow
**Objective**: Verify customer can register, browse products, and complete purchase

**Prerequisites**:
- Application running with payment sandbox (Stripe test mode)
- Test product data in database
- Test user account or registration capability

**Steps**:
1. **User registration**
   - Navigate to `/register`
   - Fill registration form:
     - Email: "customer@example.com"
     - Password: "SecurePass123"
     - First Name: "John"
     - Last Name: "Doe"
     - Preferred Language: "English"
   - Click "Create Account"
   - Verify account created and logged in

2. **Browse product catalog**
   - Navigate to `/products`
   - Verify products display with images, prices, and descriptions
   - Use category filter for "Software Tools"
   - Verify filtered results update
   - Search for "API" in search box
   - Verify search results

3. **Add products to cart**
   - Click on a software tool product
   - Verify product detail page with inventory count
   - Click "Add to Cart" (quantity: 2)
   - Verify cart badge updates
   - Add second product to cart
   - Click cart icon to view cart summary

4. **Checkout process**
   - Click "Proceed to Checkout"
   - Verify login required (user should be logged in)
   - Fill billing address:
     - Street: "123 Test Street"
     - City: "Test City"
     - Country: "United States"
     - Postal Code: "12345"
   - Select payment method: "Credit Card (Stripe)"
   - Click "Place Order"
   - Complete payment with test card: 4242424242424242

5. **Order confirmation**
   - Verify order confirmation page displays
   - Verify order number generated (format: ORD-YYYYMMDD-XXXXXX)
   - Check user profile for order history
   - Verify order appears with "PAID" status

**Expected Results**:
- User registration creates valid account
- Product search and filtering work correctly
- Cart persists items during session
- Payment processing completes successfully
- Order saved with correct status and items
- Inventory decremented for purchased products

### Test Scenario 3: Mobile Responsiveness
**Objective**: Verify application works correctly on mobile devices

**Prerequisites**:
- Chrome DevTools or real mobile device
- Application running normally

**Steps**:
1. **Mobile navigation test**
   - Open Chrome DevTools
   - Set device to "iPhone 12 Pro"
   - Navigate to homepage
   - Verify hamburger menu appears
   - Tap hamburger menu
   - Verify navigation menu slides out
   - Test all navigation links

2. **Mobile forms test**
   - Navigate to consultation request form
   - Verify form fields are easily tappable
   - Test form validation on mobile
   - Verify virtual keyboard doesn't obscure submit button

3. **Mobile e-commerce test**
   - Browse product catalog on mobile
   - Verify product images scale correctly
   - Test add to cart functionality
   - Verify cart drawer/modal works on mobile
   - Test checkout flow on mobile device

**Expected Results**:
- All pages display correctly on mobile viewport
- Touch interactions work smoothly
- Form inputs are accessible and usable
- No horizontal scrolling required
- Performance remains under 2 seconds on mobile

### Test Scenario 4: Performance and Accessibility
**Objective**: Verify application meets performance and accessibility standards

**Prerequisites**:
- Chrome DevTools Lighthouse
- Screen reader software (optional)

**Steps**:
1. **Performance audit**
   - Open Chrome DevTools
   - Navigate to Lighthouse tab
   - Run performance audit on homepage
   - Verify score > 90
   - Check Core Web Vitals:
     - LCP (Largest Contentful Paint) < 2.5s
     - FID (First Input Delay) < 100ms
     - CLS (Cumulative Layout Shift) < 0.1

2. **Accessibility audit**
   - Run Lighthouse accessibility audit
   - Verify score > 95
   - Test keyboard navigation:
     - Tab through all interactive elements
     - Verify focus indicators visible
     - Test Enter/Space key activation
   - Check color contrast ratios
   - Verify alt text on images

3. **Multi-language performance**
   - Switch between languages
   - Verify content loading time < 500ms
   - Test search functionality in Japanese/Dutch
   - Verify special characters display correctly

**Expected Results**:
- Lighthouse performance score > 90
- Lighthouse accessibility score > 95
- All interactive elements accessible via keyboard
- Language switching doesn't impact performance
- WCAG 2.1 compliance maintained

## Development Environment Setup

### Quick Start Commands
```bash
# Backend (Spring Boot)
cd backend
./mvnw spring-boot:run

# Frontend (Vite)
cd frontend
npm install
npm run dev

# Database
docker run --name sora-ya-db -p 5432:5432 -e POSTGRES_DB=soraya -e POSTGRES_PASSWORD=password postgres:15

# Run all tests
npm run test:e2e
```

### Environment Variables
```bash
# Backend (.env)
DATABASE_URL=jdbc:postgresql://localhost:5432/soraya
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=password
JWT_SECRET=your-jwt-secret-key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Frontend (.env)
VITE_API_BASE_URL=http://localhost:8080/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Test Data Seeding
```bash
# Seed test data
./mvnw spring-boot:run -Dspring-boot.run.profiles=test-data
```

## Success Criteria Validation

- [ ] Homepage loads in < 2 seconds
- [ ] Language switching works without refresh
- [ ] Consultation form submits successfully
- [ ] Product catalog displays and filters work
- [ ] User registration and login functional
- [ ] Shopping cart persists during session
- [ ] Checkout completes with test payment
- [ ] Order history displays correctly
- [ ] Mobile responsiveness maintained
- [ ] Accessibility standards met (WCAG 2.1)
- [ ] Performance benchmarks achieved
- [ ] All API endpoints respond in < 200ms
- [ ] Database transactions maintain consistency
- [ ] Error handling provides clear feedback