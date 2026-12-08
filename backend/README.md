# Bakery Stock Management System - Backend

This is the backend for the Bakery Stock Management System, meticulously built using **Spring Boot 3.x**. It serves as a high-performance REST API.

## Requirements
- Java Development Kit (JDK) 24
- Maven (Embedded wrapper `mvnw` or `mvnw.cmd` is included in this repository)
- MySQL Server

## Configuration
The backend automatically connects to a local MySQL instance targeting `localhost:3306`.
If the database `bakery_db` does not exist, the integrated JDBC configuration will automatically generate it. 

On application launch, `DataSeeder` runs a script setting up a default Administrator account if one does not exist:
- **Email:** `oscar@gmail.com`
- **Password:** `1111`

## Running the Application
1. Open a command prompt or powershell in the `/backend` folder.
2. Execute the included Maven wrapper script:
   ```bash
   .\mvnw.cmd spring-boot:run
   ```
The internal Tomcat server will begin running locally on port **8080**.

## Core REST Endpoints

### Administrators
- `GET /api/admins`: Fetch all system admins
- `POST /api/admins/login`: Validate admin credentials and return the principal
- `POST /api/admins`: Register a new administrator
- `PUT /api/admins/{id}`: Modify an existing administrator
- `DELETE /api/admins/{id}`: Delete an administrator

### Clients
- `GET /api/clients`: Fetch all registered clients
- `POST /api/clients`: Register a new client
- `PUT /api/clients/{id}`: Update an existing client
- `DELETE /api/clients/{id}`: Delete an existing client

### Products
- `GET /api/products`: View inventory, including stock reserves and prices
- `POST /api/products`: Add a new product to the catalog
- `PUT /api/products/{id}`: Update an existing product
- `DELETE /api/products/{id}`: Remove an existing product

### Point of Sale (Tickets)
- `GET /api/tickets`: Review complete point of sale ticket history, cascading into nested item purchases
- `POST /api/tickets`: Submit a new POS transaction to reserve items and deduct stock. **Note:** This action uses `@Transactional` logic to deduct `stockQuantity` from the purchased Products dynamically. If any stock drops below 0, the transaction rolls back cleanly.

## Database Schema (JPA Entities)
- **Admin**: System operators with distinct roles (`ADMIN`, `SUPER_ADMIN`).
- **Client**: Customers in the system.
- **Product**: Bakery goods with continuous stock tracking.
- **Ticket / TicketItem**: One-to-Many entity relationship logging transactions.
