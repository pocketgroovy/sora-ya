# Sora-ya Corporate Website

A modern corporate website for software development and IT consulting services, built with Java Spring Boot backend and Vanilla JavaScript frontend.

## 🚀 Features

- **Multi-language Support**: English and Japanese internationalization
- **Responsive Design**: Mobile-first approach with adaptive navigation
- **Service Management**: Comprehensive service catalog and descriptions
- **Product Showcase**: Dynamic product listings and details
- **Consultation System**: Client consultation request management
- **Content Management**: Dynamic content delivery system
- **Order Processing**: Complete order management workflow

## 🛠 Tech Stack

### Backend
- **Java 21+** - Modern Java features and performance
- **Spring Boot 3.2** - Enterprise-grade framework
- **Spring Data JPA** - Database abstraction layer
- **PostgreSQL 15+** - Robust relational database
- **Maven** - Dependency management and build tool

### Frontend
- **Vanilla JavaScript ES6+** - Modern JavaScript without frameworks
- **Vite 5.x** - Fast build tool and development server
- **CSS3** - Modern styling with flexbox and grid
- **HTML5** - Semantic markup with accessibility features

### Development & Testing
- **Vitest** - Fast unit testing framework
- **Testcontainers** - Integration testing with Docker
- **ESLint** - Code quality and consistency
- **Docker Compose** - Local development environment

## 📁 Project Structure

```
sora-ya/
├── backend/                    # Spring Boot application
│   ├── src/main/java/com/soraya/
│   │   ├── controller/         # REST API controllers
│   │   ├── service/           # Business logic services
│   │   ├── repository/        # Data access layer
│   │   ├── model/            # JPA entities
│   │   └── config/           # Configuration classes
│   ├── src/test/             # Backend tests
│   └── pom.xml              # Maven configuration
├── frontend/                  # Vite application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utility functions
│   │   ├── styles/          # CSS stylesheets
│   │   └── main.js          # Application entry point
│   ├── tests/               # Frontend tests
│   └── package.json         # Node.js dependencies
├── docker-compose.yml        # Local development database
└── README.md                # This file
```

## 🚦 Getting Started

### Prerequisites

- **Java 21+** ([Download](https://adoptium.net/))
- **Node.js 18+** ([Download](https://nodejs.org/))
- **Docker & Docker Compose** ([Download](https://www.docker.com/))
- **PostgreSQL 15+** (or use Docker Compose)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd sora-ya
```

### 2. Start the Database

```bash
# Start PostgreSQL with Docker Compose
docker-compose up -d postgres

# Wait for database to be ready
docker-compose logs -f postgres
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies and run tests
./mvnw clean install

# Start the backend server
./mvnw spring-boot:run
```

The backend API will be available at `http://localhost:8080`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
./mvnw test

# Run specific test class
./mvnw test -Dtest=ProductControllerTest

# Run integration tests
./mvnw test -Dtest=ServiceInquiryFlowTest
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint
```

## 🔧 Configuration

### Backend Configuration

Environment-specific configurations are in `backend/src/main/resources/`:

- `application.properties` - Default configuration
- `application-dev.properties` - Development environment
- `application-prod.properties` - Production environment

### Frontend Configuration

Environment files in `frontend/`:

- `.env.development` - Development environment variables
- `.env.production` - Production environment variables

### Database Configuration

Local development database is configured in `docker-compose.yml`:

- **Database**: `sora_ya_dev`
- **Username**: `dev_user`
- **Password**: `dev_password`
- **Port**: `5432`

## 📚 API Documentation

### Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/products` | GET | List all products |
| `/api/products/{id}` | GET | Get product details |
| `/api/services` | GET | List all services |
| `/api/services/{id}` | GET | Get service details |
| `/api/consultations` | POST | Submit consultation request |
| `/api/content/{key}` | GET | Get content by key |

### Example API Usage

```javascript
// Fetch all products
const response = await fetch('/api/products');
const products = await response.json();

// Submit consultation request
const consultation = {
  name: 'John Doe',
  email: 'john@example.com',
  message: 'Interested in web development services'
};

const response = await fetch('/api/consultations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(consultation)
});
```

## 🌐 Internationalization

The application supports multiple languages:

- **English** (`en`) - Default language
- **Japanese** (`ja`) - Secondary language

Language files are managed in `frontend/src/utils/i18n.js`.

## 🚀 Deployment

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd ../backend
./mvnw clean package -Pprod
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Start in production mode
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- **Java**: Follow Oracle Java conventions
- **JavaScript**: Use ESLint configuration provided
- **CSS**: Use BEM methodology for class naming
- **Git**: Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:

- **Email**: info@sora-ya.com
- **Issues**: [GitHub Issues](../../issues)

## 🏗 Architecture

### Backend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Controllers   │────│    Services     │────│  Repositories   │
│   (REST API)    │    │ (Business Logic)│    │  (Data Access)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                               ┌─────────────────┐
                                               │   PostgreSQL    │
                                               │   Database      │
                                               └─────────────────┘
```

### Frontend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Pages       │────│   Components    │────│    Utils        │
│  (Route Views)  │    │ (UI Elements)   │    │ (API, Router)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

---

**Made with ❤️ for modern web development**