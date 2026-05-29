# Security Policy

Thank you for helping keep **AsurPay — Modern ATM Banking System** and its users safe.

## Supported Versions

The following versions of AsurPay currently receive security updates.

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability in AsurPay, please report it **privately**.

- **Do not** open a public GitHub issue, pull request, or discussion for security vulnerabilities.
- Email the details to **aashish@marketdoctorsonline.com** with a clear subject line such as `AsurPay Security Report`.

To help us triage and fix the issue quickly, please include as much of the following as you can:

- A description of the vulnerability and its potential impact.
- Steps to reproduce, including any proof-of-concept code, requests, or payloads.
- The affected version, component (backend, frontend), and relevant file paths or endpoints.
- Your environment (operating system, Python/Node versions, browser, etc.).
- Any suggested remediation, if you have one.

**What to expect:** We aim to acknowledge your report within a few days. We will keep you informed of our progress and will coordinate disclosure with you once a fix is available. Please give us a reasonable amount of time to address the issue before any public disclosure.

## Security Measures in This Project

AsurPay is built with security best practices in mind. The following measures are implemented:

- **PIN hashing:** PINs are hashed with PBKDF2 (HMAC-SHA256) and are never stored in plaintext.
- **No SQL injection:** All database access goes through the SQLAlchemy ORM / parameterized queries.
- **JWT bearer authentication:** API access is protected with signed JWT bearer tokens.
- **Server-side input validation:** All input is validated server-side using Pydantic.
- **Account-enumeration protection:** Generic authentication errors prevent account enumeration.
- **Restricted CORS:** CORS is restricted to the configured origins.
- **Secrets via environment variables:** All secrets are provided through environment variables, never hard-coded.
- **Constant-time PIN comparison:** PIN verification uses constant-time comparison to mitigate timing attacks.

## Important Note

AsurPay is an **educational simulator**. It is intended for learning and demonstration purposes only. It **does not handle real money** and **must not be used with real funds, real banking credentials, or production banking data**.
