"""Tests for deposit, withdraw, transfer and account-number change."""

from __future__ import annotations


def _register(client, number="2024", pin="1357", deposit=3000):
    resp = client.post(
        "/api/auth/register",
        json={
            "account_number": number,
            "name": f"User {number}",
            "pin": pin,
            "initial_deposit": deposit,
        },
    )
    assert resp.status_code == 201, resp.text
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def test_deposit_increases_balance(client, registered):
    headers, _ = registered
    resp = client.post("/api/transactions/deposit", json={"amount": 1500}, headers=headers)
    assert resp.status_code == 200
    assert resp.json()["balance_after"] == 6500


def test_withdraw_respects_minimum_balance(client, registered):
    headers, _ = registered  # balance 5000, min balance 1000 -> max withdraw 4000
    too_much = client.post(
        "/api/transactions/withdraw", json={"amount": 4500}, headers=headers
    )
    assert too_much.status_code == 422
    assert too_much.json()["code"] == "insufficient_funds"

    ok = client.post(
        "/api/transactions/withdraw", json={"amount": 4000}, headers=headers
    )
    assert ok.status_code == 200
    assert ok.json()["balance_after"] == 1000


def test_negative_amount_rejected(client, registered):
    headers, _ = registered
    resp = client.post(
        "/api/transactions/deposit", json={"amount": -10}, headers=headers
    )
    assert resp.status_code == 422


def test_transfer_moves_money_atomically(client, registered):
    sender_headers, _ = registered  # account 1012, balance 5000
    recipient_headers = _register(client, number="2024", deposit=3000)

    resp = client.post(
        "/api/transactions/transfer",
        json={"to_account_number": "2024", "amount": 2000},
        headers=sender_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["balance_after"] == 3000

    recipient_balance = client.get(
        "/api/account/balance", headers=recipient_headers
    ).json()["balance"]
    assert recipient_balance == 5000


def test_self_transfer_rejected(client, registered):
    headers, _ = registered
    resp = client.post(
        "/api/transactions/transfer",
        json={"to_account_number": "1012", "amount": 100},
        headers=headers,
    )
    assert resp.status_code == 422
    assert resp.json()["code"] == "self_transfer"


def test_transfer_to_missing_account(client, registered):
    headers, _ = registered
    resp = client.post(
        "/api/transactions/transfer",
        json={"to_account_number": "8888", "amount": 100},
        headers=headers,
    )
    assert resp.status_code == 404


def test_change_account_number(client, registered):
    headers, _ = registered
    resp = client.patch(
        "/api/account/number",
        json={"new_account_number": "7777"},
        headers=headers,
    )
    assert resp.status_code == 200
    assert resp.json()["account_number"] == "7777"


def test_change_to_taken_number_rejected(client, registered):
    headers, _ = registered
    _register(client, number="2024")
    resp = client.patch(
        "/api/account/number",
        json={"new_account_number": "2024"},
        headers=headers,
    )
    assert resp.status_code == 409


def test_summary_totals(client, registered):
    headers, _ = registered
    client.post("/api/transactions/deposit", json={"amount": 1000}, headers=headers)
    client.post("/api/transactions/withdraw", json={"amount": 500}, headers=headers)
    summary = client.get("/api/account/summary", headers=headers).json()
    assert summary["total_deposited"] == 6000  # 5000 opening + 1000
    assert summary["total_withdrawn"] == 500
    assert summary["transaction_count"] == 3
