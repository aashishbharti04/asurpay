"""Tests for registration, login and validation rules."""

from __future__ import annotations


def test_register_and_login(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "account_number": "1012",
            "name": "Aashish Bharti",
            "pin": "4321",
            "initial_deposit": 5000,
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["account"]["balance"] == 5000
    assert body["access_token"]

    login = client.post(
        "/api/auth/login",
        json={"account_number": "1012", "pin": "4321"},
    )
    assert login.status_code == 200
    assert login.json()["account"]["account_number"] == "1012"


def test_duplicate_account_rejected(client):
    payload = {
        "account_number": "1012",
        "name": "First",
        "pin": "4321",
        "initial_deposit": 2000,
    }
    assert client.post("/api/auth/register", json=payload).status_code == 201
    dup = client.post("/api/auth/register", json=payload)
    assert dup.status_code == 409
    assert dup.json()["code"] == "account_exists"


def test_wrong_pin_is_generic_401(client, registered):
    resp = client.post(
        "/api/auth/login",
        json={"account_number": "1012", "pin": "0000"},
    )
    assert resp.status_code == 401
    assert resp.json()["code"] == "invalid_credentials"


def test_unknown_account_is_same_generic_error(client):
    resp = client.post(
        "/api/auth/login",
        json={"account_number": "9999", "pin": "4321"},
    )
    assert resp.status_code == 401
    assert resp.json()["code"] == "invalid_credentials"


def test_initial_deposit_below_minimum_rejected(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "account_number": "1500",
            "name": "Low Deposit",
            "pin": "4321",
            "initial_deposit": 100,
        },
    )
    assert resp.status_code == 422


def test_non_numeric_pin_rejected(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "account_number": "1600",
            "name": "Bad Pin",
            "pin": "abcd",
            "initial_deposit": 2000,
        },
    )
    assert resp.status_code == 422


def test_protected_route_requires_token(client):
    assert client.get("/api/account/balance").status_code in (401, 403)
