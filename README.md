# Online Ordering for Dry Cleaners

An open-source application that helps dry-cleaning businesses bring their operations online by offering customers a convenient way to place orders, schedule pickups, and arrange deliveries.

The platform integrates with **Stripe** for secure payment processing and **Uber and DoorDash APIs** to manage on-demand pickup and delivery services.

## Product Screenshots

![Dashboard](https://github.com/khalafvandtyler/Online-Ordering-Dry-Cleaners/blob/main/product1.png)

![Dry Cleaners Public Website](https://github.com/khalafvandtyler/Online-Ordering-Dry-Cleaners/blob/main/product2.png)

## 🚀 Features

- **Online Ordering:** Allow customers to place dry-cleaning orders online.
- **Pickup Scheduling:** Enable customers to arrange convenient pickup times.
- **On-Demand Delivery:** Integrate with Uber and DoorDash APIs to manage pickup and delivery requests.
- **Payment Processing:** Securely handle online payments using Stripe.
- **Order Management:** Manage customer orders and track their status.
- **Business Management:** Provide dry-cleaning businesses with tools to manage their online operations.

## 🛠️ Technology Stack

| Technology | Version / Purpose |
|---|---|
| Java | 25 |
| Spring Boot | Backend framework |
| PostgreSQL | 18 |
| React | 19.1.0 |
| Stripe | Payment processing |
| Uber API | Pickup and delivery integration |
| DoorDash API | Pickup and delivery integration |

### Backend
- Java 25
- Spring Boot
- Spring Data JPA
- Spring Security
- PostgreSQL 18

### Frontend
- React 19.1.0
- Material UI
- JavaScript

### Third-Party Integrations
- **Stripe:** Payment processing and transaction management.
- **Uber:** On-demand pickup and delivery services.
- **DoorDash:** On-demand pickup and delivery services.

## 🏗️ Architecture

The application follows a frontend/backend architecture:

- **Frontend:** React-based user interface for customers and dry-cleaning businesses.
- **Backend:** Spring Boot REST API responsible for business logic, authentication, order management, and third-party integrations.
- **Database:** PostgreSQL for persistent application data.
- **Payment Gateway:** Stripe for payment processing.
- **Delivery Providers:** Uber and DoorDash APIs for coordinating pickup and delivery.

## ⚙️ Getting Started

### Prerequisites

- Java 25
- Node.js
- Yarn
- Maven
- PostgreSQL 18
- Stripe developer account
- Uber API credentials
- DoorDash API credentials
- Mailgun API credentials

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Configure your PostgreSQL database connection and third-party API credentials (src/main/resources/application-local.properties).

3. Start the Spring Boot application:

```bash
mvn clean install
```

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
yarn install
```

3. Start the development server:

```bash
yarn start
```

## 🎯 Project Goals

The goal of this project is to make digital transformation more accessible to independent dry-cleaning businesses by providing an open-source platform that simplifies online ordering, payment processing, and on-demand logistics.

By leveraging existing payment and delivery platforms, dry cleaners can offer modern e-commerce experiences without having to build their own payment or delivery infrastructure.

## 📜 License

This project is open source. See the LICENSE file for licensing details.
