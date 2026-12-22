# Employee Management System (HR Demo)

A full-stack Employee Management application built with **React (TypeScript)** and **Spring Boot**, following a feature-based modular architecture, RESTful API design, optimistic locking, and structured `ProblemDetail` error handling.

---

## Tech Stack

### Backend (`hr-demo`)
- **Java / Spring Boot** (Spring Web, Spring Data JPA, Spring Security)
- **PostgreSQL** with **Flyway** database migrations
- **Jakarta Validation** (`@Valid`, `@NotBlank`, `@Email`, `@PastOrPresent`, etc.)
- **RFC 7807 `ProblemDetail`** for standardized error responses (`400`, `404`, `409`)

### Frontend (React + Vite)
- **React** with **TypeScript**
- **React Router** for screen navigation and URL-synced filters
- **TanStack Query** (`@tanstack/react-query`) for server state, caching, and mutations
- **React Hook Form** + **Zod** (`@hookform/resolvers`) for shared client/server validation

---

## Project Structure

```text
├── backend (hr-demo)/
│   └── src/main/java/com/example/hr_demo/
│       ├── config/
│       │   └── SecurityConfig.java          # Dev security & CORS (http://localhost:5173)
│       └── employees/
│           ├── api/
│           │   └── EmployeeController.java  # REST endpoints (/api/v1/employees)
│           ├── domain/
│           │   ├── Employee.java
│           │   ├── EmployeeSpecification.java # Dynamic JPA filtering
│           │   └── EmploymentStatus.java
│           └── service/
│               └── EmployeeService.java
└── frontend/
    └── src/
        ├── hooks/
        │   └── useDebouncedValue.ts
        ├── features/employees/
        │   ├── api/
        │   │   ├── employeeApi.ts           # Fetch client & ProblemDetail parser
        │   │   └── queries.ts               # TanStack Query hooks
        │   ├── components/
        │   │   └── EmployeeForm.tsx         # Shared create/edit form
        │   ├── pages/
        │   │   ├── EmployeesDirectoryPage.tsx
        │   │   ├── EmployeeCreatePage.tsx
        │   │   ├── EmployeeProfilePage.tsx
        │   │   └── EmployeeEditPage.tsx
        │   ├── schemas/
        │   │   └── employeeSchema.ts        # Zod validation schema
        │   ├── styles/
        │   │   └── employees.css
        │   └── types/
        │       └── employee.ts
        └── main.tsx                         # QueryClientProvider & stylesheet entry


        
# Features
## Employee Directory (/employees): Debounced search, department and status filtering, sortable columns, pagination, and URL query-parameter sync.

## Create Employee (/employees/new): Validated form with client-side Zod rules and automatic mapping of backend 400 ProblemDetail field violations.

## Employee Profile (/employees/:id): Tabbed view (Overview / Job & Status), version-aware status transitions, and a confirmation flow for soft-delete/termination.

## Edit Employee (/employees/:id/edit): Pre-populated shared form with optimistic locking (version) and a 409 Conflict reload prompt.


# Prerequisites
## Java (JDK matching your project's pom.xml)
## Maven (or the included ./mvnw / .\mvnw.cmd wrapper)
## Node.js (v18+ recommended) & npm
## PostgreSQL running locally


## Getting Started
1. Backend Setup (Spring Boot)
Navigate to the Spring Boot project directory:

cd hr-demo

2. Configure your database connection in src/main/resources/application.properties:

spring.datasource.url=jdbc:postgresql://localhost:5432/<your_db_name>
spring.datasource.username=<your_db_user>
spring.datasource.password=<your_db_password>

3. (Optional) To save logs to a file for debugging:

logging.file.name=logs/hr-demo.log


4. Start the backend server:

./mvnw spring-boot:run

The API will be available at http://localhost:8080. Flyway will run migrations automatically on startup.

Security & CORS in Local Dev: SecurityConfig (@Profile("!prod")) permits /api/v1/** without auth and allows CORS requests from http://localhost:5173. If you disable or modify SecurityConfig, Spring Security's default user is user with the generated password printed in the startup console.


# Frontend Setup (React + Vite)

1. Navigate to the frontend directory:
cd frontend

2. Install dependencies:
npm install

3. Create a .env.local file in the frontend root:
VITE_API_BASE_URL=http://localhost:8080

4. Start the Vite dev server:
npm run dev

Open http://localhost:5173/employees in your browser.


# REST API Reference
Base URL: http://localhost:8080/api/v1/employees

## Method,Endpoint,Description
GET,/api/v1/employees,
## "List employees (search, department, status, page, size, sortBy, direction)"

GET,/api/v1/employees/{id},
## Get employee details by ID

POST,/api/v1/employees,
## Create a new employee (201 Created + Location header)

PUT,/api/v1/employees/{id},
## Full update (requires current version for optimistic locking)

PATCH,/api/v1/employees/{id}/status,
## "Update employment status (ACTIVE, ON_LEAVE, TERMINATED) + version"

DELETE,/api/v1/employees/{id},
## Soft-delete / terminate employee (204 No Content)


# Error Responses (ProblemDetail)
400 Bad Request: Validation errors returned with a violations map ({ field: message }).

404 Not Found: Employee record does not exist.

409 Conflict: Optimistic locking conflict caused by a stale version number.

# Testing with Postman
Open Postman → Import → select hr-employees.postman_collection.json.

Confirm the collection variable baseUrl is set to http://localhost:8080.

Run Create Employee (201 + Save ID & Version) first—its test script automatically saves employeeId and employeeVersion for the remaining GET, PUT, PATCH, and DELETE requests.

# Troubleshooting
CORS error from http://localhost:5173: Ensure SecurityConfig defines a CorsConfigurationSource bean allowing http://localhost:5173 and restart Spring Boot. If Vite starts on another port, add it to setAllowedOrigins(...).

401 Unauthorized in Postman: Either run with the dev SecurityConfig (@Profile("!prod")) active and set No Auth, or pass Basic Auth with username user and the generated password from the Spring Boot startup log.

IllegalArgumentException: Other specification must not be null: Ensure EmployeeSpecification.withFilters filters out null specifications before calling .reduce(Specification::and) (required in Spring Data JPA 4.2.x).

Stale pages in Vite: Hard-refresh (Ctrl+Shift+R / Cmd+Shift+R) or clear Vite's cache:

rm -rf node_modules/.vite && npm run dev
