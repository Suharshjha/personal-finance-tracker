# Personal Finance Tracker

A production-grade, full-stack Personal Finance Tracker built using **Java (Spring Boot 3)** and **TypeScript (React + Vite)**. The application offers robust double-entry tracking of multi-currency financial records, budgets with limit warning systems, statement generation, soft-deletions, dynamic dashboards, and file storage for invoice receipts.

## Project Structure

This project is structured as a monorepo containing:
*   📂 **`backend/`**: Spring Boot REST API service.
*   📂 **`frontend/`**: Vite, React, and TypeScript client application with a dark glassmorphism styling theme.
*   📄 **`docker-compose.yml`**: Full environment configuration (Postgres, Redis, Backend, Frontend).
*   📄 **`.gitignore`**: Excludes build outputs, local dependencies, local IDE configurations, and user uploaded files from source control.

---

## Technical Stack

### Backend
*   **Language & Framework**: Java 17+, Spring Boot 3.3.1, Spring Data JPA
*   **Database**: PostgreSQL 15, Flyway (Database Migration Engine)
*   **Caching**: Redis (Lettuce client)
*   **Security**: Spring Security 6 (JWT stateless authentication & Google OAuth2 Login integration)
*   **Rate Limiting**: Custom token-bucket rate limiter filter (Resilience4j style, thread-safe)
*   **API Documentation**: OpenAPI / Swagger UI
*   **Testing**: JUnit 5, Mockito

### Frontend
*   **Framework**: React 18, Vite 8, TypeScript
*   **Routing**: React Router DOM (with protected route guards based on JWT roles)
*   **Styling**: Custom CSS (Modern dark-mode glassmorphic aesthetics, fluid micro-animations)
*   **Icons**: Lucide React
*   **Network Client**: Axios-like fetch API with auto JWT token refresh interceptors on `401 Unauthorized` responses.

---

## Getting Started

### Prerequisites
Make sure you have the following installed:
*   Java 17 or higher
*   Maven 3.9+
*   Node.js 18+ & npm
*   Docker & Docker Compose (Optional, for containerized run)

---

## Method 1: Running with Docker Compose (Recommended)

To spin up the entire application stack (PostgreSQL, Redis, Spring Boot Backend, and React Frontend via Nginx) under a single command:

1.  Navigate to the project root:
    ```bash
    cd personal-finance-tracker
    ```
2.  Start all services:
    ```bash
    docker-compose up --build
    ```
3.  Access the applications:
    *   **Frontend web client**: `http://localhost:5173`
    *   **Backend API server**: `http://localhost:8080`
    *   **Swagger API Docs**: `http://localhost:8080/swagger-ui/index.html`

---

## Method 2: Running Locally (Manual Setup)

If you prefer to run the services individually for development:

### 1. Database & Cache Setup
Ensure you have **PostgreSQL** and **Redis** running locally. 
*   Create a database named `personal_finance_tracker` in PostgreSQL.
*   Configure the database username and password in `backend/src/main/resources/application.properties`.

### 2. Start the Backend API
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Build and run the Spring Boot application:
    ```bash
    mvn spring-boot:run
    ```
    *The server will start on `http://localhost:8080`.*

### 3. Start the Frontend Client
1.  Navigate to the frontend directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Launch the Vite development server:
    ```bash
    npm run dev
    ```
    *The web client will be available at `http://localhost:5173`.*

---

## Security Guidelines (Before Pushing to GitHub)

Before pushing this project to your public GitHub repository, please review your configuration settings to avoid credential leaks:

1.  **Environment Variables**: Use environment variables instead of hardcoding production secrets. The configuration parameters in `application.properties` are setup to check for environment keys first with fallback values for local development (e.g. `${DB_PASSWORD:1712}`).
2.  **Sensitive Properties**: Make sure your actual email passwords (`spring.mail.password`) and Google OAuth client ids/secrets (`spring.security.oauth2.client.registration.google.client-id`) are kept out of committed properties.
3.  **Excluded Folders**: The root `.gitignore` is configured to exclude `uploads/` (containing user-uploaded receipt PDFs and images) and `pgdata/` (raw database storage files) to preserve privacy.
