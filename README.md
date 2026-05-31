# Nexus Inventory — Enterprise Suite

Created and designed entirely by **Geethamsh**.

A polished, responsive, and robust **Inventory & Order Management System** designed for high-performance team operations. Built using a modern full-stack TypeScript architecture, it provides absolute command over registered products, customer profiles, stock balance tracking, dynamic price calculations, and live invoice order checkouts.

The application automatically adapts to all device footprints, showcasing a beautiful permanent sidebar layout for desktop displays and converting into a sleek mobile portal equipped with an off-screen overlay drawer and a responsive top utility bar on smaller displays.

---

## 🌟 Key Features

1. **Operations Dashboard**: Real-time status cards showing total registered items, clients list, monthly billing pipelines, and low-stock warnings with aesthetic alerts.
2. **Product Catalog**: Full CRUD controls to register and modify items, with SKU-level enforcement, active inventory tracking, automatic reordering alerts, and smart restock triggers.
3. **Customer Accounts Database**: Track client profiles with strict email validation ensuring data integrity during transactional lookups.
4. **Interactive Order Checkouts**: Dynamic multi-item checkout builder. Automatically calculates live subtotals, updates available store stock, and guards against double-allocating items with high-concurrency safeguards.
5. **Universal Portability**: Implements full fluid responsiveness rendering correctly across mobile devices (e.g., iPhone SE, iPad, Android) and large desktop monitors.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, Vite 6, Tailwind CSS v4, Motion (Animations)
* **Backend**: Express, Node.js (with Type Stripping/`tsx`)
* **Utilities & Styling**: Lucide React Icons
* **Data Layer**: In-Memory persistent mock transactional state (easily swappable with SQLite or PostgreSQL)

---

## 🚀 Local Installation & Quick Start

Follow these simple steps to configure and run the operations suite locally on your computer.

### Prerequisites

* Ensure **Node.js** (v18 or higher) is installed. Check using:
  ```bash
  node -v
  ```
* Ensure **npm** (Node Package Manager) is installed. Check using:
  ```bash
  npm -v
  ```

### Step 1: Clone or Extract the Project
Open your computer's terminal or command prompt, navigate to the folder where you saved the files, and verify the directory contents.

### Step 2: Install Project Dependencies
Run the package installation command to pull down React, Tailwind CSS, Vite, and development tools:
```bash
npm install
```

### Step 3: Configure Environment Variables *(Optional)*
The app includes a `.env.example` file documenting config profiles. You can create a copy named `.env` in the root folder:
```bash
cp .env.example .env
```
*(In most local setups, the pre-configured defaults are optimized to work right out of the box!)*

---

## 🏃 Running the Application

You can launch and deploy the application using the following commands:

### Development Mode (Recommended)
This runs the lightweight TypeScript engine with instant reload/refresh capabilities.
```bash
npm run dev
```
Once started, open your browser and navigate to the local server, which usually runs at:
👉 **[http://localhost:3000](http://localhost:3000)**

### Building for Production
To package the web client and compile the Express server into a highly optimized bundle inside the `dist/` folder:
```bash
npm run build
```

### Running the Production Build
Deploy the compiled bundle locally:
```bash
npm run start
```

### Accessing from a Mobile Phone
To view and test the application on a mobile device:
1. Ensure both your computer and your mobile phone are connected to the same local Wi-Fi network.
2. Find your computer's local IP address:
   - **Windows**: Open Command Prompt, run `ipconfig`, and locate your active adapter's `IPv4 Address` (e.g., `192.168.1.45`).
   - **macOS/Linux**: Open terminal and run `ifconfig` or `ip a`.
3. Start the application on your computer:
   ```bash
   npm run dev
   ```
4. Open the web browser on your mobile phone and navigate to `http://<YOUR_COMPUTER_IP>:3000` (e.g., `http://192.168.1.45:3000`).

---

## 🐳 Running with Docker (Production-Ready Architecture)

For teams requiring a robust, production-ready environment, the repository includes a complete multi-container Docker architecture.

### Multi-Container Architecture Overview
The application is orchestrated using Docker Compose across three networked services:
1. **Database (`postgres_db`)**: A persistent PostgreSQL database image (`postgres:15-alpine`) containing transactional schemas.
2. **Backend Service (`fastapi_backend`)**: A Python-based FastAPI service that runs API endpoints connected to the PostgreSQL database.
3. **Frontend Service (`react_frontend`)**: A unified React frontend and Express production server serving optimized static assets.

---

### Docker configuration details

#### 1. Backend Dockerfile (`backend/Dockerfile`)
The FastAPI Python server is built using the following steps:
* **Base Image**: `python:3.10-slim` for a minimal, secure deployment footprint.
* **Dependencies**: Copies and installs packages defined in `requirements.txt` (FastAPI, uvicorn, SQLAlchemy, and psycopg2-binary).
* **Execution**: Exposes port `8000` and starts the API server via Uvicorn:
  ```dockerfile
  CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
  ```

#### 2. Frontend Dockerfile (`frontend/Dockerfile`)
The client portal is built and packaged using a highly optimized **multi-stage build**:
* **Stage 1 (Builder)**: Uses `node:22-alpine` to install development packages, copy source files, and run the static production compilation (`npm run build`).
* **Stage 2 (Runtime)**: Pulls a fresh `node:22-alpine` image, copies only the compiled assets (`/dist`), installs production-only packages, sets the environment port to `80`, and runs the Express server.
* **Port mapping**: Exposes port `80` to the internal container network.

#### 3. Orchestration Configuration (`docker-compose.yml`)
The orchestration system integrates all services:
* **Healthchecks**: Configures a database health check (`pg_isready`) on the database container. The backend container waits to execute until the database reports a healthy status.
* **Persistent Volumes**: Creates a named Docker volume (`postgres_inventory_volume`) to persist database transactions across container restarts.
* **Port Mappings**:
  * Frontend: Map port `80` inside the container to port `80` on your host laptop (access via `http://localhost`).
  * Backend: Map port `8000` inside the container to port `8000` on your host laptop (access OpenAPI documentation via `http://localhost:8000/docs`).

---

### Starting the containers
1. Navigate to the project root folder:
   ```bash
   cd c:\Users\HP\Downloads\inventory-and-order-management-system
   ```
2. Build and boot the multi-tier container network:
   ```bash
   docker-compose up --build
   ```
3. Once running, access:
   * **Web Application Portal**: 👉 [http://localhost](http://localhost)
   * **FastAPI Docs / API Endpoints**: 👉 [http://localhost:8000/docs](http://localhost:8000/docs)

