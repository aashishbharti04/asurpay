# AsurPay API Reference

Complete reference for the AsurPay REST API — the backend of **AsurPay, a Modern ATM Banking System**.

> **Note:** AsurPay is an educational simulator. It does **not** handle real money.

---

## Overview

| Property | Value |
| --- | --- |
| Base URL (local dev) | `http://127.0.0.1:8000` |
| API prefix | `/api` |
| Content type | `application/json` (request & response) |
| Authentication | Bearer JWT (`Authorization: Bearer <token>`) |
| Currency | Indian Rupee (`Rs` / `₹`, code `INR`) |

All endpoints are served under the `/api` prefix. For example, the login endpoint is reachable at:

```
http://127.0.0.1:8000/api/auth/login
```

### Interactive documentation

FastAPI serves live, interactive API documentation:

- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

### Error shape

Every error response uses a consistent JSON envelope:

```json
{
  "code": "INSUFFICIENT_FUNDS",
  "message": "Withdrawal would drop the balance below the minimum balance of Rs 1000."
}
```

- `code` — a stable, machine-readable identifier.
- `message` — a human-readable explanation.

Authentication failures return **generic** messages to prevent account enumeration.

---

## Authentication

Most endpoints require a JSON Web Token (JWT, signed with HS256). Obtain a token by calling
[`POST /api/auth/register`](#post-apiauthregister) or [`POST /api/auth/login`](#post-apiauthlogin);
both return an `access_token`.

Pass the token in the `Authorization` header on every protected request:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Example with `curl`:

```bash
curl http://127.0.0.1:8000/api/account/balance \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

Tokens expire after `ACCESS_TOKEN_EXPIRE_MINUTES` (default **60** minutes). After expiry, log in again to obtain a fresh token.

---

## HTTP status codes

| Status | Meaning |
| --- | --- |
| `200 OK` | Request succeeded; the response body contains the requested resource. |
| `201 Created` | A new resource was created (e.g. registering an account). |
| `401 Unauthorized` | Missing, invalid, or expired token, or incorrect login credentials. |
| `404 Not Found` | The requested resource does not exist (e.g. a transfer target account). |
| `409 Conflict` | The request conflicts with current state (e.g. duplicate account number, insufficient funds, self-transfer). |
| `422 Unprocessable Entity` | Request validation failed (Pydantic) — malformed body, out-of-range amount, or invalid field length. |

---

## Endpoints

- [System](#system)
  - [GET /api/health](#get-apihealth)
  - [GET /api/config](#get-apiconfig)
- [Authentication](#authentication-endpoints)
  - [POST /api/auth/register](#post-apiauthregister)
  - [POST /api/auth/login](#post-apiauthlogin)
  - [GET /api/auth/me](#get-apiauthme)
- [Account](#account)
  - [GET /api/account/balance](#get-apiaccountbalance)
  - [GET /api/account/summary](#get-apiaccountsummary)
  - [PATCH /api/account/number](#patch-apiaccountnumber)
- [Transactions](#transactions)
  - [POST /api/transactions/deposit](#post-apitransactionsdeposit)
  - [POST /api/transactions/withdraw](#post-apitransactionswithdraw)
  - [POST /api/transactions/transfer](#post-apitransactionstransfer)
  - [GET /api/transactions](#get-apitransactions)
- [Data models](#data-models)

---

## System

### GET /api/health

| | |
| --- | --- |
| **Auth required** | No |

Liveness/health probe. Returns basic application metadata.

**Success response** — `200 OK`

```json
{
  "status": "ok",
  "app": "AsurPay",
  "version": "1.0.0"
}
```

---

### GET /api/config

| | |
| --- | --- |
| **Auth required** | No |

Returns public, non-secret configuration used by the frontend (currency, limits, and validation rules).

**Success response** — `200 OK`

```json
{
  "currency_symbol": "Rs",
  "minimum_balance": 1000,
  "initial_min_deposit": 1000,
  "account_number_min_length": 4,
  "account_number_max_length": 6,
  "pin_min_length": 4,
  "pin_max_length": 6,
  "max_transaction_amount": 10000000
}
```

---

## Authentication endpoints

### POST /api/auth/register

| | |
| --- | --- |
| **Auth required** | No |

Creates a new account and returns an access token plus the created account.

**Request body**

```json
{
  "account_number": "1012",
  "name": "Aashish Bharti",
  "pin": "4321",
  "initial_deposit": 5000
}
```

- `account_number` — 4–6 digits, must be unique.
- `name` — account holder name.
- `pin` — 4–6 digits (hashed with PBKDF2-HMAC-SHA256; never stored in plaintext).
- `initial_deposit` — positive integer, at least `initial_min_deposit` (1000).

**Success response** — `201 Created`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "account": {
    "account_number": "1012",
    "name": "Aashish Bharti",
    "balance": 5000,
    "created_at": "2026-05-29T10:15:00Z"
  }
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `409 Conflict` | `ACCOUNT_EXISTS` | The account number is already registered. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Invalid field length, non-digit account/PIN, or `initial_deposit` below the minimum. |

---

### POST /api/auth/login

| | |
| --- | --- |
| **Auth required** | No |

Authenticates with an account number and PIN and returns an access token.

**Request body**

```json
{
  "account_number": "1012",
  "pin": "4321"
}
```

**Success response** — `200 OK`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "account": {
    "account_number": "1012",
    "name": "Aashish Bharti",
    "balance": 5000,
    "created_at": "2026-05-29T10:15:00Z"
  }
}
```

> PIN comparison is constant-time, and credentials are verified against the PBKDF2 hash.

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `INVALID_CREDENTIALS` | Unknown account number or incorrect PIN (generic message to prevent enumeration). |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Malformed body. |

---

### GET /api/auth/me

| | |
| --- | --- |
| **Auth required** | Yes |

Returns the account associated with the current token.

**Success response** — `200 OK`

```json
{
  "account_number": "1012",
  "name": "Aashish Bharti",
  "balance": 5000,
  "created_at": "2026-05-29T10:15:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |

---

## Account

### GET /api/account/balance

| | |
| --- | --- |
| **Auth required** | Yes |

Returns the current account, including its balance.

**Success response** — `200 OK`

```json
{
  "account_number": "1012",
  "name": "Aashish Bharti",
  "balance": 5000,
  "created_at": "2026-05-29T10:15:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |

---

### GET /api/account/summary

| | |
| --- | --- |
| **Auth required** | Yes |

Returns an aggregate summary for the current account: totals, transaction count, and recent transactions.

**Success response** — `200 OK`

```json
{
  "account": {
    "account_number": "1012",
    "name": "Aashish Bharti",
    "balance": 6500,
    "created_at": "2026-05-29T10:15:00Z"
  },
  "total_deposited": 7000,
  "total_withdrawn": 500,
  "transaction_count": 3,
  "recent_transactions": [
    {
      "id": 3,
      "type": "deposit",
      "amount": 2000,
      "balance_after": 6500,
      "counterparty_account": null,
      "description": "Deposit",
      "created_at": "2026-05-29T11:42:00Z"
    },
    {
      "id": 2,
      "type": "withdrawal",
      "amount": 500,
      "balance_after": 4500,
      "counterparty_account": null,
      "description": "Withdrawal",
      "created_at": "2026-05-29T11:20:00Z"
    }
  ]
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |

---

### PATCH /api/account/number

| | |
| --- | --- |
| **Auth required** | Yes |

Changes the current account's account number. The new number must be unique and 4–6 digits.

**Request body**

```json
{
  "new_account_number": "1099"
}
```

**Success response** — `200 OK`

```json
{
  "account_number": "1099",
  "name": "Aashish Bharti",
  "balance": 6500,
  "created_at": "2026-05-29T10:15:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |
| `409 Conflict` | `ACCOUNT_EXISTS` | The requested account number is already taken. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Invalid length or non-digit account number. |

---

## Transactions

### POST /api/transactions/deposit

| | |
| --- | --- |
| **Auth required** | Yes |

Deposits a positive integer amount into the current account.

**Request body**

```json
{
  "amount": 2000
}
```

- `amount` — positive integer, at most `10000000`.

**Success response** — `200 OK`

```json
{
  "id": 3,
  "type": "deposit",
  "amount": 2000,
  "balance_after": 6500,
  "counterparty_account": null,
  "description": "Deposit",
  "created_at": "2026-05-29T11:42:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Non-positive amount or amount above the maximum transaction limit. |

---

### POST /api/transactions/withdraw

| | |
| --- | --- |
| **Auth required** | Yes |

Withdraws a positive integer amount. The withdrawal cannot drop the balance below the minimum balance (1000).

**Request body**

```json
{
  "amount": 500
}
```

**Success response** — `200 OK`

```json
{
  "id": 2,
  "type": "withdrawal",
  "amount": 500,
  "balance_after": 4500,
  "counterparty_account": null,
  "description": "Withdrawal",
  "created_at": "2026-05-29T11:20:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |
| `409 Conflict` | `INSUFFICIENT_FUNDS` | The withdrawal would drop the balance below the minimum balance. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Non-positive amount or amount above the maximum transaction limit. |

---

### POST /api/transactions/transfer

| | |
| --- | --- |
| **Auth required** | Yes |

Transfers a positive integer amount to another account. The operation is **atomic**: the debit, the credit,
and the two ledger rows (`transfer_out` for the sender, `transfer_in` for the recipient) are committed in a
single database transaction with rollback on failure. Self-transfers are rejected, and the sender's balance
cannot drop below the minimum balance.

**Request body**

```json
{
  "to_account_number": "2024",
  "amount": 1500
}
```

**Success response** — `200 OK`

```json
{
  "id": 4,
  "type": "transfer_out",
  "amount": 1500,
  "balance_after": 5000,
  "counterparty_account": "2024",
  "description": "Transfer to 2024",
  "created_at": "2026-05-29T12:05:00Z"
}
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |
| `404 Not Found` | `ACCOUNT_NOT_FOUND` | The target account does not exist. |
| `409 Conflict` | `INSUFFICIENT_FUNDS` | The transfer would drop the sender's balance below the minimum balance. |
| `409 Conflict` | `SELF_TRANSFER` | The target account is the same as the sender's account. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Non-positive amount or amount above the maximum transaction limit. |

---

### GET /api/transactions

| | |
| --- | --- |
| **Auth required** | Yes |

Returns the current account's transaction history, most recent first.

**Query parameters**

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `limit` | integer | — | Maximum number of transactions to return. |
| `offset` | integer | — | Number of transactions to skip (for pagination). |

Example: `GET /api/transactions?limit=2&offset=0`

**Success response** — `200 OK`

```json
[
  {
    "id": 4,
    "type": "transfer_out",
    "amount": 1500,
    "balance_after": 5000,
    "counterparty_account": "2024",
    "description": "Transfer to 2024",
    "created_at": "2026-05-29T12:05:00Z"
  },
  {
    "id": 3,
    "type": "deposit",
    "amount": 2000,
    "balance_after": 6500,
    "counterparty_account": null,
    "description": "Deposit",
    "created_at": "2026-05-29T11:42:00Z"
  }
]
```

**Notable errors**

| Status | `code` | When |
| --- | --- | --- |
| `401 Unauthorized` | `NOT_AUTHENTICATED` | Missing, invalid, or expired token. |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Invalid `limit` or `offset` value. |

---

## Data models

### Account

```json
{
  "account_number": "1012",
  "name": "Aashish Bharti",
  "balance": 5000,
  "created_at": "2026-05-29T10:15:00Z"
}
```

### Transaction

```json
{
  "id": 4,
  "type": "transfer_out",
  "amount": 1500,
  "balance_after": 5000,
  "counterparty_account": "2024",
  "description": "Transfer to 2024",
  "created_at": "2026-05-29T12:05:00Z"
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | Unique ledger row identifier. |
| `type` | string | One of `deposit`, `withdrawal`, `transfer_in`, `transfer_out`. |
| `amount` | integer | Positive integer amount in INR. |
| `balance_after` | integer | Account balance after the transaction. |
| `counterparty_account` | string \| null | The other account for transfers; `null` for deposits/withdrawals. |
| `description` | string | Human-readable description. |
| `created_at` | string | ISO 8601 timestamp. |

---

## Demo accounts

Seeded automatically on first run (local only):

| Account number | PIN | Role |
| --- | --- | --- |
| `1012` | `4321` | Primary |
| `2024` | `1357` | Secondary (useful as a transfer target) |

---

*AsurPay — released under the MIT License. Author: Aashish Bharti ([@aashishbharti04](https://github.com/aashishbharti04)).*
