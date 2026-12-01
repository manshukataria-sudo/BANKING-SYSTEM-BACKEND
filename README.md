# Backend Ledger

Backend Ledger is a banking-style REST API built with Node.js, Express, and MongoDB. It provides user authentication, account management, and double-entry ledger transactions with idempotency protection.

## Features

- User registration and login
- Password hashing with bcrypt
- JWT authentication through cookies or the Authorization header
- Token blacklist support for logout
- Account creation and balance lookup
- Double-entry transaction records with debit and credit ledger entries
- MongoDB transactions for atomic ledger operations
- Idempotency keys to prevent duplicate transfers
- Registration and transaction emails through Gmail OAuth2

## Tech Stack

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- Nodemailer
- cookie-parser
- dotenv

## Project Structure

```text
.
├── server.js
├── src
│   ├── app.js
│   ├── config
│   │   └── db.config.js
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   └── services
├── .env.example
├── package.json
└── package-lock.json
```

## Prerequisites

- Node.js
- npm
- MongoDB (local or hosted)
- A Gmail OAuth2 configuration for email delivery

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd BACKEND-LEDGER
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file using `.env.example`:

```bash
cp .env.example .env
```

4. Configure the environment variables described below.

5. Start the server:

```bash
npm run dev
```

The development command uses Nodemon. For a normal start:

```bash
npm start
```

The API runs on `http://localhost:3000` by default.

## Environment Variables

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens |
| `CLIENT_ID` | Gmail OAuth2 client ID |
| `CLIENT_SECRET` | Gmail OAuth2 client secret |
| `REFRESH_TOKEN` | Gmail OAuth2 refresh token |
| `EMAIL_USER` | Gmail address used as the sender |

Example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/backend-ledger
JWT_SECRET=replace-with-a-long-random-secret

CLIENT_ID=your-google-oauth-client-id
CLIENT_SECRET=your-google-oauth-client-secret
REFRESH_TOKEN=your-google-oauth-refresh-token
EMAIL_USER=your-email@gmail.com
```

## Authentication

Protected endpoints require a JWT either in an `Authorization` header or in the `token` cookie:

```http
Authorization: Bearer <token>
```

Login and registration return a JWT that expires after three days.

## API Endpoints

### Authentication

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Register a user |
| `POST` | `/api/auth/login` | No | Log in a user |
| `POST` | `/api/auth/logout` | No | Blacklist the current token and clear the cookie |

#### Register

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### Login

```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Accounts

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/accounts` | Yes | Create an account for the logged-in user |
| `GET` | `/api/accounts` | Yes | List the logged-in user's accounts |
| `GET` | `/api/accounts/balance/:accountId` | Yes | Get an account balance |

Creating an account does not require a request body. New accounts use:

- Currency: `INR`
- Status: `ACTIVE`

Account balances are calculated from immutable ledger entries:

```text
Balance = Total Credits - Total Debits
```

### Transactions

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/transaction` | Yes | Transfer funds between accounts |
| `POST` | `/api/transaction/system/initial-funds` | System user | Add initial funds to an account |

#### Transfer funds

```json
{
  "fromAccount": "<source-account-id>",
  "toAccount": "<destination-account-id>",
  "amount": 500,
  "idempotency": "unique-transfer-key-001"
}
```

The transfer creates:

- A pending transaction
- A debit ledger entry for the source account
- A credit ledger entry for the destination account
- A completed transaction after successful commit

The idempotency key must be unique. Reusing a completed key returns the existing completed transaction instead of creating another transfer.

#### Add initial funds

```json
{
  "toAccount": "<destination-account-id>",
  "amount": 10000,
  "idempotency": "initial-funds-key-001"
}
```

This endpoint requires a JWT belonging to a user marked as a system user.

## Data Models

- **User:** name, email, hashed password, and optional system-user flag
- **Account:** associated user, status, and currency
- **Transaction:** source account, destination account, amount, status, and idempotency key
- **Ledger:** immutable debit or credit entry associated with an account and transaction
- **Blacklist:** token added to the blacklist when a user logs out

## Account and Transaction Rules

- Both accounts in a transfer must be active.
- A transfer cannot use more funds than the source account balance.
- Transaction and ledger writes use a MongoDB session.
- Ledger entries cannot be updated or deleted through Mongoose operations.
- An idempotency key can only be used once at the database level.
- Negative transaction amounts are rejected.

## Email Notifications

The application can send:

- Welcome emails after registration
- Successful transaction notification emails
- Transaction failure emails

Email configuration depends on Gmail OAuth2 values in the environment file.
