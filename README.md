# 🏥 Hospital Management System

<div align="center">

[![Node.js Version](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=json-web-tokens&logoColor=white)](https://jwt.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F7B731?style=for-the-badge)](https://opensource.org/licenses/MIT)

<br/>

**Enterprise-grade RESTful hospital management solution** — a complete full-stack MERN application featuring role-based access control, appointment scheduling, digital prescription management, and automated billing.

[Features](#-features) · [Tech Stack](#-tech-stack) · [Architecture](#-system-architecture) · [Database Schema](#️-database-schema--models) · [Setup](#️-setup--installation) · [API Reference](#-api-reference) · [Postman Testing](#-postman-testing)

</div>

---

## 🖼️ Main Dashboard Preview

![Main Dashboard Screenshot](./screenshots/main.png "Hospital Management System — Main Dashboard")

> 📌 *Replace `./screenshots/main-dashboard.png` with your actual dashboard screenshot.*

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🖥️ Tech Stack](#️-tech-stack)
- [📊 System Architecture](#-system-architecture)
- [🗄️ Database Schema & Models](#️-database-schema--models)
- [🔐 Role Permissions Matrix](#-role-permissions-matrix)
- [⚙️ Setup & Installation](#️-setup--installation)
- [📡 API Reference](#-api-reference)
- [📮 Postman Testing](#-postman-testing)
- [📋 System Workflow Example](#-system-workflow-example)
- [🖼️ Additional Screenshots](#️-additional-screenshots)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Multi-role Authentication** | Separate portals for Admin, Doctor, Receptionist, and Patient |
| 👥 **Patient Management** | Register patients, track medical history and allergies |
| 👨‍⚕️ **Doctor Management** | Create doctor profiles, manage schedules and availability |
| 📅 **Appointment Booking** | Real-time availability check, book, cancel, and reschedule |
| 💊 **Prescription System** | Digital prescriptions with medicines, dosage, and lab tests |
| 💰 **Automated Billing** | Auto-calculates `unpaid` / `partial` / `paid` status via pre-save hooks |
| 🛡️ **JWT Security** | Secure, role-gated endpoints with token-based middleware |
| 📱 **Responsive UI** | Mobile-friendly interface built with React 19 + Tailwind CSS |
| 🚀 **Postman Collection** | Pre-configured collection to test all API endpoints instantly |

---

## 🖥️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 5, Tailwind CSS 3, Axios, React Router DOM, React Hook Form |
| **Backend Runtime** | Node.js 20+ |
| **Backend Framework** | Express.js 4.x |
| **Database** | MongoDB 7+ |
| **ODM** | Mongoose |
| **Authentication** | JWT (`jsonwebtoken`) + `bcryptjs` |
| **Dev Tools** | Nodemon, Concurrently, Postman |

---

## 📊 System Architecture

The diagram below illustrates the interaction between user roles and core system modules.

```mermaid
graph TD
    A[🧑 User Logs In] --> B{Role-Based Routing}

    B -->|Admin| C[🛠️ Admin Dashboard]
    B -->|Doctor| D[🩺 Doctor Dashboard]
    B -->|Receptionist| E[🗂️ Reception Dashboard]
    B -->|Patient| F[🙋 Patient Portal]

    C --> G[Manage Doctors]
    C --> H[View All Patients]
    C --> I[View All Appointments]
    C --> J[View All Bills]

    D --> K[View Today's Appointments]
    D --> L[Create Prescription]
    D --> M[Update Appointment Status]
    D --> N[Update Schedule]

    E --> O[Register Patient]
    E --> P[Book Appointment]
    E --> Q[Generate Bill]

    F --> R[Book Appointment]
    F --> S[View Own Prescriptions]
    F --> T[View Own Bills]

    K --> L
    P --> K
    Q --> T
    L --> S
```

---

## 🗄️ Database Schema & Models

### 👤 Users Collection
```
_id, name, email, password (hashed), role, isActive, createdAt, updatedAt
role: 'admin' | 'doctor' | 'receptionist' | 'patient'
```

### 👥 Patients Collection
```
_id, patientId (PAT-XXXXXX-XXX), user (→ User), name, age, gender,
contact, email, address, bloodGroup, medicalHistory[], allergies[],
emergencyContact { name, relationship, phone },
createdAt, updatedAt
```

### 👨‍⚕️ Doctors Collection
```
_id, user (→ User), name, specialization, qualification, experience,
contact, consultationFee, department, isActive,
schedule [{ day, startTime, endTime, isAvailable }],
createdAt, updatedAt
```

### 📅 Appointments Collection
```
_id, patient (→ Patient), doctor (→ Doctor), date, time, status,
reason, notes, bookedBy (→ User), createdAt, updatedAt

status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
Unique index on: { doctor, date, time } — excludes cancelled appointments
```

### 💊 Prescriptions Collection
```
_id, patient (→ Patient), doctor (→ Doctor), appointment (→ Appointment),
diagnosis, symptoms[], labTests[], followUpDate, notes,
medicines [{ name, dosage, frequency, duration, instructions }],
createdAt, updatedAt
```

### 💰 Bills Collection
```
_id, invoiceNumber (INV-XXXXXX-XXX), patient (→ Patient),
appointment (→ Appointment), services [{ description, amount }],
totalAmount, paidAmount, discount, status, paymentMethod,
paymentDate, notes, generatedBy (→ User), createdAt, updatedAt

status: 'unpaid' | 'partial' | 'paid'  ← auto-calculated via pre-save hook
paymentMethod: 'cash' | 'card' | 'online' | 'insurance'
```

---

## 🔐 Role Permissions Matrix

| Action | Admin | Doctor | Receptionist | Patient |
|---|:---:|:---:|:---:|:---:|
| Register / Login | ✅ | ✅ | ✅ | ✅ |
| Create Doctor | ✅ | | | |
| View All Doctors | ✅ | ✅ | ✅ | ✅ |
| Update Doctor Schedule | ✅ | ✅ | | |
| Register Patient | ✅ | | ✅ | |
| View All Patients | ✅ | ✅ | ✅ | |
| Book Appointment | ✅ | | ✅ | ✅ |
| View All Appointments | ✅ | | ✅ | |
| View Own Appointments | | ✅ | | ✅ |
| Update Appointment Status | ✅ | ✅ | ✅ | |
| Create Prescription | | ✅ | | |
| View Prescriptions | ✅ | ✅ | | ✅ |
| Generate Bill | ✅ | | ✅ | |
| Update Payment | ✅ | | ✅ | |
| View Own Bills | | | | ✅ |

---

## ⚙️ Setup & Installation

### ✅ Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org/) **v20 or higher**
- [MongoDB](https://www.mongodb.com/) running locally at `mongodb://localhost:27017`
- [Git](https://git-scm.com/)

### 📥 Clone the Repository

```bash
git clone https://github.com/your-username/hospital-management-system.git
cd hospital-management-system
```

---

### 🪟 One-Click Setup (Windows)

> Ideal for developers on Windows who want to get up and running instantly.

**Step 1 — Install Dependencies**

Double-click `setup.bat`

> This script auto-generates `.env` files and installs all dependencies for both frontend and backend.

**Step 2 — Start the Application**

Double-click `start.bat`

| Service | URL |
|---|---|
| Backend API | http://localhost:5000 |
| Frontend UI | http://localhost:5173 |

---

### 🐧 Manual Setup (Mac / Linux / CLI)

**Backend**

```bash
cd backend
cp .env.example .env     # Copy environment variables
npm install              # Install dependencies
npm run dev              # Start backend with Nodemon
```

**Frontend** *(open a new terminal)*

```bash
cd frontend
npm install              # Install dependencies
npm run dev              # Start Vite dev server
```

**Environment Variables** — `.env.example`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hospital_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

> ⚠️ Never commit your actual `.env` file to version control.

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api`

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

### 🔐 Auth — `/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/register` | Public | Register a new user |
| `POST` | `/login` | Public | Login and receive JWT token |
| `GET` | `/me` | Private | Get the currently authenticated user |
| `PUT` | `/change-password` | Private | Change user password |

---

### 🧾 Patients — `/patients`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/` | Admin, Receptionist, Doctor | List all patients |
| `POST` | `/` | Admin, Receptionist | Register a new patient |
| `GET` | `/my-profile` | Patient | View own patient profile |
| `GET` | `/:id` | All Roles | Get patient by ID |
| `PUT` | `/:id` | Admin, Receptionist, Patient | Update patient details |
| `DELETE` | `/:id` | Admin | Delete a patient record |
| `POST` | `/:id/medical-history` | Admin, Doctor | Append to medical history |

---

### 👨‍⚕️ Doctors — `/doctors`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/` | All Roles | List all doctors |
| `POST` | `/` | Admin | Create a new doctor |
| `GET` | `/my-profile` | Doctor | View own doctor profile |
| `GET` | `/:id` | All Roles | Get doctor by ID |
| `PUT` | `/:id` | Admin, Doctor | Update doctor details |
| `DELETE` | `/:id` | Admin | Deactivate a doctor |
| `GET` | `/:id/schedule` | All Roles | View doctor's schedule |
| `PUT` | `/:id/schedule` | Admin, Doctor | Update doctor's schedule |

---

### 📅 Appointments — `/appointments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/check-availability` | All Roles | Check available slots |
| `POST` | `/` | Admin, Receptionist, Patient | Book a new appointment |
| `GET` | `/` | Admin, Receptionist | View all appointments |
| `GET` | `/my-appointments` | Doctor, Patient | View own appointments |
| `GET` | `/:id` | All Roles | Get appointment by ID |
| `PUT` | `/:id/status` | Admin, Receptionist, Doctor | Update appointment status |
| `DELETE` | `/:id` | Admin, Receptionist, Patient | Cancel an appointment |

---

### 💊 Prescriptions — `/prescriptions`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/` | Doctor | Create a new prescription |
| `GET` | `/` | Admin | View all prescriptions |
| `GET` | `/my-prescriptions` | Doctor, Patient | View own prescriptions |
| `GET` | `/patient/:patientId` | Admin, Doctor, Patient | View patient's prescriptions |
| `GET` | `/:id` | Admin, Doctor, Patient | Get prescription by ID |
| `PUT` | `/:id` | Doctor | Update a prescription |

---

### 💳 Billing — `/bills`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/` | Admin, Receptionist | Generate a new bill |
| `GET` | `/` | Admin, Receptionist | View all bills |
| `GET` | `/my-bills` | Patient | View own bills |
| `GET` | `/patient/:patientId` | Admin, Receptionist | View a patient's bills |
| `GET` | `/:id` | Admin, Receptionist, Patient | Get bill by ID |
| `PUT` | `/:id/payment` | Admin, Receptionist | Update payment details |
| `DELETE` | `/:id` | Admin | Delete an unpaid bill |

---

## 📮 Postman Testing

A pre-configured Postman collection is included for rapid API testing.

1. Open **Postman** and click **Import**
2. Navigate to `backend/HMS_Postman_Collection.json` and select it
3. All requests are pre-organized by module (Auth, Patients, Doctors, etc.)
4. The `{{TOKEN}}` environment variable is automatically injected after a successful login call

> 💡 **Tip:** Run the **Register** → **Login** sequence first to populate `{{TOKEN}}` for all subsequent authenticated requests.

---

## 📋 System Workflow Example

The sequence diagram below illustrates a typical end-to-end patient visit lifecycle:

```mermaid
sequenceDiagram
    participant Admin
    participant Receptionist
    participant Doctor
    participant Patient
    participant System

    Admin->>System: Create Doctor Account
    Receptionist->>System: Register Walk-in Patient
    Receptionist->>System: Check Doctor Availability
    System-->>Receptionist: Return Available Slots
    Receptionist->>System: Book Appointment
    Doctor->>System: Login → View Today's Appointments
    Doctor->>System: Examine Patient & Create Prescription
    Receptionist->>System: Generate Bill for Visit
    Patient->>System: Make Payment
    System-->>Receptionist: Auto-update Status (unpaid → partial → paid)
```

---

## 🖼️ Additional Screenshots

> 📌 Replace the placeholder paths below with your actual UI screenshots.

| | |
| :---: | :---: |
| **1. Patient Registration Interface**<br>![Patient Registration](./screenshots/patients.png)<br><sub>*Patient registration form with emergency contact and medical history fields.*</sub> | **2. Appointment Booking Calendar**<br>![Appointment Booking](./screenshots/appointments.png)<br><sub>*Real-time slot availability calendar with doctor and date selection.*</sub> |
| **3. Prescription Management**<br>![Prescription View](./screenshots/prescription.png)<br><sub>*Digital prescription view with medicine details, dosage, and lab test orders.*</sub> | **4. Billing & Payment Portal**<br>![Billing Portal](./screenshots/billing.png)<br><sub>*Automated invoice generation with payment status tracking.*</sub> |

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature-name`
3. **Commit** your changes: `git commit -m 'feat: add your feature'`
4. **Push** to your branch: `git push origin feature/your-feature-name`
5. **Open** a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and ensure all existing tests pass before submitting.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full details.

---

<div align="center">

Made with ❤️ using the MERN Stack — React · Node.js · Express · MongoDB

⭐ **Star this repo** if you found it helpful!

</div>