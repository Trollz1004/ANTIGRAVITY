"""A local stand-in for the parts of Square's API the checkout uses.

It follows Square's documented rules that matter for double charges:

* CreatePaymentLink is idempotent. The same ``idempotency_key`` with the same
  request body returns the same payment link and order. The same key with a
  different body is refused with ``IDEMPOTENCY_KEY_REUSED``.
* An order behind a payment link can be paid once. A second attempt on the
  hosted page is refused and no second payment is made.
* After payment the order carries a tender whose id is the payment id, and
  the hosted page sends the buyer to the link's ``redirect_url`` with
  ``checkoutId``, ``orderId`` and ``transactionId`` added to the query.
* DeletePaymentLink deletes the link. An unpaid order behind it becomes
  ``CANCELED`` and the answer names it in ``cancelled_order_id``; a paid
  order stays ``OPEN`` with its payment. Nobody can pay a deleted link, even
  from a checkout page that was already open. Square no longer knows a
  deleted link, so a second delete answers 404.

Switches for tests: ``fail_next_creates``, ``fail_next_deletes`` and
``fail_next_order_reads`` make the next calls fail with
``create_failure_status``, ``delete_failure_status`` or 503 (400 is Square
refusing outright, 503 is Square not answering), and ``before_delete`` runs
just before a link is deleted, so a test can pay it at that moment.

Nothing here talks to Square. The pytest suite mounts it in process through
``httpx.ASGITransport``; the end-to-end proof runs it under uvicorn on a
spare 127.0.0.1 port. ``GET /__fake/stats`` reports what happened.
"""

from __future__ import annotations

import asyncio
import json
import secrets
from collections.abc import Callable
from datetime import datetime, timezone
from html import escape
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def _square_error(status_code: int, code: str, detail: str) -> JSONResponse:
    category = "AUTHENTICATION_ERROR" if status_code == 401 else "INVALID_REQUEST_ERROR"
    return JSONResponse(
        status_code=status_code,
        content={"errors": [{"category": category, "code": code, "detail": detail}]},
    )


def _failure(status_code: int) -> JSONResponse:
    """400 is Square refusing the request outright; 5xx is Square not answering."""
    if status_code < 500:
        return _square_error(status_code, "BAD_REQUEST", "Square refused the request.")
    return _square_error(status_code, "SERVICE_UNAVAILABLE", "Try again in a moment.")


_DELETED_LINK_PAGE = (
    "<!doctype html><html><body><h1 id='state'>This payment link was deleted</h1>"
    "<p>It cannot be paid. No charge was made.</p></body></html>"
)


def _with_query(url: str, extra: dict[str, str]) -> str:
    parts = urlsplit(url)
    query = parse_qsl(parts.query, keep_blank_values=True)
    query.extend(extra.items())
    return urlunsplit(parts._replace(query=urlencode(query)))


class FakeSquare:
    """In-memory Square seller account with a hosted checkout page."""

    def __init__(
        self,
        *,
        public_base_url: str = "http://fake-square.test",
        create_delay_seconds: float = 0.0,
        append_return_params: bool = True,
    ) -> None:
        self.public_base_url = public_base_url.rstrip("/")
        self.create_delay_seconds = create_delay_seconds
        self.append_return_params = append_return_params
        self.fail_next_creates = 0
        self.create_failure_status = 503
        self.fail_next_deletes = 0
        self.delete_failure_status = 503
        self.fail_next_order_reads = 0
        self.before_delete: Callable[[str], None] | None = None
        self.reset()
        self.app = self._build_app()

    # ── state ────────────────────────────────────────────────────────────

    def reset(self) -> None:
        self.links: dict[str, dict[str, Any]] = {}
        self.orders: dict[str, dict[str, Any]] = {}
        self.payments: dict[str, dict[str, Any]] = {}
        self.idempotency: dict[str, tuple[str, str]] = {}
        self.create_keys: list[str] = []
        self.in_flight: dict[str, asyncio.Event] = {}
        self.calls: list[tuple[str, str]] = []
        self.stats: dict[str, int] = {
            "create_link_calls": 0,
            "payment_links_created": 0,
            "idempotent_replays": 0,
            "idempotency_key_reused_errors": 0,
            "payments_created": 0,
            "second_payment_refused": 0,
            "retrieve_order_calls": 0,
            "get_payment_calls": 0,
            "list_payments_calls": 0,
            "delete_link_calls": 0,
            "payment_links_deleted": 0,
            "payment_on_deleted_link_refused": 0,
        }

    def stats_snapshot(self) -> dict[str, int]:
        return dict(self.stats)

    def link_for_order(self, order_id: str) -> dict[str, Any] | None:
        for link in self.links.values():
            if link["order_id"] == order_id:
                return link
        return None

    def pay_link(self, link_id: str) -> dict[str, Any] | None:
        """Pay the order behind a link once. Returns the payment, or None if refused."""
        link = self.links.get(link_id)
        if link is None:
            return None
        if link.get("deleted"):
            self.stats["payment_on_deleted_link_refused"] += 1
            return None
        order = self.orders[link["order_id"]]
        if order["tenders"]:
            self.stats["second_payment_refused"] += 1
            return None
        payment_id = f"FAKEPAY{secrets.token_hex(8).upper()}"
        amount = dict(order["total_money"])
        payment = {
            "id": payment_id,
            "created_at": _now_iso(),
            "updated_at": _now_iso(),
            "amount_money": amount,
            "total_money": amount,
            "status": "COMPLETED",
            "source_type": "CARD",
            "card_details": {
                "status": "CAPTURED",
                "card": {
                    "card_brand": "VISA",
                    "last_4": "1111",
                    "fingerprint": f"fakefp-{secrets.token_hex(6)}",
                },
            },
            "location_id": order["location_id"],
            "order_id": order["id"],
            "note": link.get("payment_note") or "",
            "buyer_email_address": (link.get("pre_populated_data") or {}).get(
                "buyer_email"
            ),
        }
        self.payments[payment_id] = payment
        order["tenders"].append(
            {
                "id": payment_id,
                "location_id": order["location_id"],
                "type": "CARD",
                "amount_money": amount,
                "payment_id": payment_id,
            }
        )
        order["state"] = "OPEN"
        order["updated_at"] = _now_iso()
        self.stats["payments_created"] += 1
        return payment

    def return_url_for(self, link_id: str) -> str:
        link = self.links[link_id]
        redirect_url = (link.get("checkout_options") or {}).get("redirect_url") or ""
        if not redirect_url:
            return ""
        if not self.append_return_params:
            return redirect_url
        return _with_query(
            redirect_url,
            {
                "checkoutId": link_id,
                "orderId": link["order_id"],
                "transactionId": link["order_id"],
            },
        )

    # ── HTTP surface ────────────────────────────────────────────────────

    def _build_app(self) -> FastAPI:
        fake = self
        app = FastAPI(title="Local fake Square", docs_url=None, openapi_url=None)

        def authorized(request: Request) -> bool:
            header = request.headers.get("authorization", "")
            return header.startswith("Bearer ") and len(header) > len("Bearer ")

        @app.post("/v2/online-checkout/payment-links")
        async def create_payment_link(request: Request):
            fake.calls.append(("POST", "/v2/online-checkout/payment-links"))
            fake.stats["create_link_calls"] += 1
            if not authorized(request):
                return _square_error(401, "UNAUTHORIZED", "Missing bearer token.")
            body = await request.json()
            key = str(body.get("idempotency_key") or "").strip()
            fake.create_keys.append(key)
            if not key:
                return _square_error(
                    400, "MISSING_REQUIRED_PARAMETER", "idempotency_key is required."
                )
            fingerprint = json.dumps(body, sort_keys=True, separators=(",", ":"))
            # A request with a key that is still being worked on waits for it,
            # then gets the same answer, so a race cannot mint two links.
            in_flight = fake.in_flight.get(key)
            if in_flight is not None:
                await in_flight.wait()
            seen = fake.idempotency.get(key)
            if seen is not None:
                seen_fingerprint, link_id = seen
                if seen_fingerprint != fingerprint:
                    fake.stats["idempotency_key_reused_errors"] += 1
                    return _square_error(
                        400,
                        "IDEMPOTENCY_KEY_REUSED",
                        "The idempotency key was already used for a different request.",
                    )
                fake.stats["idempotent_replays"] += 1
                return JSONResponse(fake._link_response(link_id))

            done = asyncio.Event()
            fake.in_flight[key] = done
            try:
                if fake.create_delay_seconds:
                    await asyncio.sleep(fake.create_delay_seconds)
                if fake.fail_next_creates > 0:
                    fake.fail_next_creates -= 1
                    return _failure(fake.create_failure_status)
                link_id = fake._create_link(body)
                fake.idempotency[key] = (fingerprint, link_id)
                return JSONResponse(fake._link_response(link_id))
            finally:
                fake.in_flight.pop(key, None)
                done.set()

        @app.delete("/v2/online-checkout/payment-links/{link_id}")
        async def delete_payment_link(link_id: str, request: Request):
            fake.calls.append(
                ("DELETE", f"/v2/online-checkout/payment-links/{link_id}")
            )
            fake.stats["delete_link_calls"] += 1
            if not authorized(request):
                return _square_error(401, "UNAUTHORIZED", "Missing bearer token.")
            if fake.fail_next_deletes > 0:
                fake.fail_next_deletes -= 1
                return _failure(fake.delete_failure_status)
            link = fake.links.get(link_id)
            if link is None or link.get("deleted"):
                return _square_error(404, "NOT_FOUND", "Payment link not found.")
            if fake.before_delete is not None:
                fake.before_delete(link_id)
            link["deleted"] = True
            fake.stats["payment_links_deleted"] += 1
            order = fake.orders[link["order_id"]]
            answer: dict[str, Any] = {"id": link_id}
            if not order["tenders"]:
                order["state"] = "CANCELED"
                order["updated_at"] = _now_iso()
                answer["cancelled_order_id"] = order["id"]
            return JSONResponse(answer)

        @app.get("/v2/orders/{order_id}")
        async def retrieve_order(order_id: str, request: Request):
            fake.calls.append(("GET", f"/v2/orders/{order_id}"))
            fake.stats["retrieve_order_calls"] += 1
            if not authorized(request):
                return _square_error(401, "UNAUTHORIZED", "Missing bearer token.")
            if fake.fail_next_order_reads > 0:
                fake.fail_next_order_reads -= 1
                return _failure(503)
            order = fake.orders.get(order_id)
            if order is None:
                return _square_error(404, "NOT_FOUND", "Order not found.")
            return JSONResponse({"order": order})

        @app.get("/v2/payments/{payment_id}")
        async def get_payment(payment_id: str, request: Request):
            fake.calls.append(("GET", f"/v2/payments/{payment_id}"))
            fake.stats["get_payment_calls"] += 1
            if not authorized(request):
                return _square_error(401, "UNAUTHORIZED", "Missing bearer token.")
            payment = fake.payments.get(payment_id)
            if payment is None:
                return _square_error(404, "NOT_FOUND", "Payment not found.")
            return JSONResponse({"payment": payment})

        @app.get("/v2/payments")
        async def list_payments(request: Request):
            fake.calls.append(("GET", "/v2/payments"))
            fake.stats["list_payments_calls"] += 1
            if not authorized(request):
                return _square_error(401, "UNAUTHORIZED", "Missing bearer token.")
            params = request.query_params
            limit = max(1, min(int(params.get("limit") or 100), 100))
            start = int(params.get("cursor") or 0)
            begin = params.get("begin_time") or ""
            rows = sorted(
                fake.payments.values(), key=lambda p: p["created_at"], reverse=True
            )
            if begin:
                rows = [p for p in rows if p["created_at"] >= begin]
            location = params.get("location_id")
            if location:
                rows = [p for p in rows if p.get("location_id") == location]
            page = rows[start : start + limit]
            payload: dict[str, Any] = {"payments": page}
            if start + limit < len(rows):
                payload["cursor"] = str(start + limit)
            return JSONResponse(payload)

        @app.get("/checkout/{link_id}", response_class=HTMLResponse)
        async def hosted_checkout(link_id: str):
            link = fake.links.get(link_id)
            if link is None:
                return HTMLResponse("<h1>Link not found</h1>", status_code=404)
            if link.get("deleted"):
                return HTMLResponse(_DELETED_LINK_PAGE, status_code=410)
            order = fake.orders[link["order_id"]]
            cents = int(order["total_money"]["amount"])
            amount = f"${cents / 100:,.2f}"
            name = escape(
                str((order["line_items"] or [{}])[0].get("name") or "Checkout")
            )
            if order["tenders"]:
                body = (
                    f"<h1>{name}</h1><p id='state'>This payment link has already been paid.</p>"
                    "<p>No second charge was made.</p>"
                )
            else:
                body = (
                    f"<h1>{name}</h1><p id='amount'>{amount}</p>"
                    f"<form method='post' action='/checkout/{escape(link_id)}/pay'>"
                    f"<button id='pay' type='submit'>Pay {amount}</button></form>"
                )
            return HTMLResponse(
                "<!doctype html><html><head><meta charset='utf-8'>"
                "<meta name='viewport' content='width=device-width,initial-scale=1'>"
                "<title>Local fake Square checkout</title>"
                "<style>body{font-family:system-ui;background:#f4f4f4;color:#111;"
                "max-width:28rem;margin:3rem auto;padding:1.5rem}"
                "button{font-size:1.1rem;padding:.8rem 1.4rem}</style></head>"
                f"<body><p><b>Local fake Square</b> (no real money)</p>{body}</body></html>"
            )

        @app.post("/checkout/{link_id}/pay")
        async def hosted_pay(link_id: str):
            link = fake.links.get(link_id)
            if link is None:
                return HTMLResponse("<h1>Link not found</h1>", status_code=404)
            if link.get("deleted"):
                # A page opened before the delete still cannot take the money.
                fake.pay_link(link_id)
                return HTMLResponse(_DELETED_LINK_PAGE, status_code=410)
            payment = fake.pay_link(link_id)
            if payment is None:
                return HTMLResponse(
                    "<!doctype html><html><body><h1 id='state'>Already paid</h1>"
                    "<p>This order was paid once. No second charge was made.</p>"
                    "</body></html>",
                    status_code=409,
                )
            target = fake.return_url_for(link_id)
            if not target:
                return HTMLResponse("<h1>Paid</h1>")
            return RedirectResponse(target, status_code=303)

        @app.get("/__fake/stats")
        async def stats():
            return JSONResponse(fake.stats_snapshot())

        @app.post("/__fake/reset")
        async def reset():
            fake.reset()
            return JSONResponse({"ok": True})

        return app

    def _create_link(self, body: dict[str, Any]) -> str:
        order_body = body.get("order") or {}
        line_items = order_body.get("line_items") or []
        total = sum(
            int((item.get("base_price_money") or {}).get("amount") or 0)
            * int(item.get("quantity") or 1)
            for item in line_items
        )
        currency = (
            (line_items[0].get("base_price_money") or {}).get("currency")
            if line_items
            else "USD"
        ) or "USD"
        order_id = f"FAKEORDER{secrets.token_hex(8).upper()}"
        link_id = f"FAKELINK{secrets.token_hex(6).upper()}"
        self.orders[order_id] = {
            "id": order_id,
            "location_id": order_body.get("location_id"),
            "line_items": line_items,
            "state": "DRAFT",
            "version": 1,
            "total_money": {"amount": total, "currency": currency},
            "tenders": [],
            "created_at": _now_iso(),
            "updated_at": _now_iso(),
        }
        self.links[link_id] = {
            "id": link_id,
            "version": 1,
            "order_id": order_id,
            "url": f"{self.public_base_url}/checkout/{link_id}",
            "created_at": _now_iso(),
            "checkout_options": body.get("checkout_options") or {},
            "pre_populated_data": body.get("pre_populated_data") or {},
            "payment_note": body.get("payment_note") or "",
            "description": body.get("description") or "",
        }
        self.stats["payment_links_created"] += 1
        return link_id

    def _link_response(self, link_id: str) -> dict[str, Any]:
        link = self.links[link_id]
        return {
            "payment_link": {
                key: link[key]
                for key in (
                    "id",
                    "version",
                    "order_id",
                    "url",
                    "created_at",
                    "checkout_options",
                    "pre_populated_data",
                    "payment_note",
                    "description",
                )
            },
            "related_resources": {"orders": [self.orders[link["order_id"]]]},
        }


def build_app_from_env() -> FastAPI:
    """uvicorn entry point for the end-to-end proof: ``tests.fake_square:app``."""
    import os

    return FakeSquare(
        public_base_url=os.environ.get(
            "FAKE_SQUARE_PUBLIC_URL", "http://fake-square.test"
        )
    ).app
