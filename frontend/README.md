# Bakery Stock Management System - Frontend

A stunning, premium Single Page Application (SPA) built using React. This acts as the visual Point of Sale (POS) client and Administrative dashboard interfacing directly with the Bakery Spring Boot Backend.

## Technologies Used
- React 18
- Vite Build Tool
- Axios
- React Router DOM
- Highly customized Vanilla CSS (Focusing on a Glassmorphic aesthetic, Animations, & Dark/Light Mode toggle)

## Setup and Running

Node.js is strictly required.

1. Open your terminal natively inside the `/frontend` directory.
2. Install the necessary NPM dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```

You can view the interface live pointing to `http://localhost:5173`. 
*(Note: Be sure your Spring Boot backend is active on port `8080` so API responses display on the UI without networking errors).*

## Core Components
- **Dashboard (`/`)**: Graphical high-level aggregate overview of monetary values and entity counts.
- **POS System (`/pos`)**: Multi-step interactive flow allowing users to pick catalog items, assign a client, build a cart dynamically, compute sum totals, and automatically communicate the final purchase payload to the backend.
- **Admin Authentication (`/admins`)**: Secure entry module allowing administrative staff to log in. Default credentials are `oscar@gmail.com` and password `1111`.

*Protected Admin Routes:*
- **Product Inventory (`/products`)**: A dynamically rendered data table marking stock reserves (identifies low stock).
- **Client Roster (`/clients`)**: Interface to quickly view, edit, and append clients to the database.
- **Ticket Ledger (`/tickets`)**: A read-only historical ledger summarizing all finalized purchase tickets and transaction totals.
