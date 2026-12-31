"""Shared Square payment-link creation and lookup helpers."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from typing import Any
from urllib.parse import quote

import httpx

logger = logging.getLogger(__name__)

DEFAULT_SQUARE_API_BASE_URL = "https://connect.squareup.com"
DEFAULT_SQUARE_API_VERSION = "2026-01-22"
# Square ids are short base62-style strings; anything else is not sent on.
SQUARE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
# Square refuses these without doing anything, so a new key and body may follow.
# Every other failure (timeouts, 5xx, 429, auth) is retried with the same key.
_REJECTED_STATUS_CODES = frozenset({400, 404, 422})
_LIST_PAYMENTS_MAX_PAGES = 20


@dataclass(frozen=True)
class SquareLinkResult:
    """Outcome of CreatePaymentLink.

    ``error`` is None on success, ``"unconfigured"`` when the API has no
    Square credentials, ``"rejected"`` when Square refused the request
    outright, and ``"transient"`` when the call may succeed on a retry that
    sends the same idempotency key.
    """

    url: str | None = None
    payment_link_id: str | None = None
    order_id: str | None = None
    error: str | None = None


def _square_settings(settings: Any) -> tuple[str, str, str, str]:
    access_token = str(getattr(settings, "square_access_token", "") or "").strip()
    location_id = str(getattr(settings, "square_location_id", "") or "").strip()
    api_base_url = str(
        getattr(settings, "square_api_base_url", DEFAULT_SQUARE_API_BASE_URL)
        or DEFAULT_SQUARE_API_BASE_URL
    ).rstrip("/")
    api_version = str(
        getattr(settings, "square_api_version", DEFAULT_SQUARE_API_VERSION)
        or DEFAULT_SQUARE_API_VERSION
    )
    return access_token, location_id, api_base_url, api_version


def _square_headers(access_token: str, api_version: str) -> dict[str, str]:
    return {
        "Authorization": f"Bearer {access_token}",
        "Square-Version": api_version,
        "Content-Type": "application/json",
    }


def _square_error_codes(response: httpx.Response | None) -> list[str]:
    if response is None:
        return []
    try:
        body = response.json()
    except ValueError:
        return []
    errors = body.get("errors") if isinstance(body, dict) else None
    if not isinstance(errors, list):
        return []
    return [str(e.get("code") or "") for e in errors if isinstance(e, dict)]


async def create_square_payment_link_details(
    *,
    request_body: dict[str, object],
    settings,
) -> SquareLinkResult:
    """Call CreatePaymentLink and say whether a retry may reuse the same key."""
    access_token, location_id, api_base_url, api_version = _square_settings(settings)
    if not access_token or not location_id:
        return SquareLinkResult(error="unconfigured")

    try:
        async with httpx.AsyncClient(
            base_url=api_base_url,
            timeout=10.0,
        ) as client:
            response = await client.post(
                "/v2/online-checkout/payment-links",
                headers=_square_headers(access_token, api_version),
                json=request_body,
            )
        response.raise_for_status()
        response_json = response.json()
    except httpx.HTTPStatusError as exc:
        status_code = exc.response.status_code
        kind = "rejected" if status_code in _REJECTED_STATUS_CODES else "transient"
        logger.warning(
            "Square CreatePaymentLink failed: status=%s codes=%s kind=%s",
            status_code,
            _square_error_codes(exc.response),
            kind,
        )
        return SquareLinkResult(error=kind)
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Square CreatePaymentLink failed: %s", exc)
        return SquareLinkResult(error="transient")

    payment_link = (
        response_json.get("payment_link") if isinstance(response_json, dict) else None
    )
    if not isinstance(payment_link, dict):
        payment_link = {}
    checkout_url = str(payment_link.get("url") or "").strip()
    if not checkout_url:
        logger.warning("Square CreatePaymentLink answered without a link URL")
        return SquareLinkResult(error="rejected")
    return SquareLinkResult(
        url=checkout_url,
        payment_link_id=str(payment_link.get("id") or "").strip() or None,
        order_id=str(payment_link.get("order_id") or "").strip() or None,
    )


@dataclass(frozen=True)
class SquareDeleteResult:
    """Outcome of DeletePaymentLink.

    ``deleted`` is True when the link can no longer be paid: Square deleted
    it now, or Square no longer knows it (404, deleted earlier). Otherwise
    ``error`` is ``"unconfigured"``, ``"rejected"`` (Square refused, or the
    id is not a Square id) or ``"transient"`` (Square did not answer).
    """

    deleted: bool
    error: str | None = None


async def delete_square_payment_link(
    payment_link_id: str | None,
    *,
    settings,
) -> SquareDeleteResult:
    """DeletePaymentLink: make a payment link unpayable at Square.

    Square deletes the link and cancels the order behind it when that order
    is unpaid; a buyer whose checkout page is still open can no longer pay.
    A paid order stays open with its payment.
    """
    access_token, _location_id, api_base_url, api_version = _square_settings(settings)
    if not access_token:
        return SquareDeleteResult(deleted=False, error="unconfigured")
    cleaned = str(payment_link_id or "").strip()
    if not cleaned or not SQUARE_ID_RE.fullmatch(cleaned):
        return SquareDeleteResult(deleted=False, error="rejected")
    try:
        async with httpx.AsyncClient(base_url=api_base_url, timeout=10.0) as client:
            response = await client.delete(
                f"/v2/online-checkout/payment-links/{quote(cleaned, safe='')}",
                headers=_square_headers(access_token, api_version),
            )
        if response.status_code == 404:
            return SquareDeleteResult(deleted=True)
        response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        status_code = exc.response.status_code
        kind = "rejected" if status_code in _REJECTED_STATUS_CODES else "transient"
        logger.warning(
            "Square DeletePaymentLink failed: status=%s codes=%s kind=%s",
            status_code,
            _square_error_codes(exc.response),
            kind,
        )
        return SquareDeleteResult(deleted=False, error=kind)
    except httpx.HTTPError as exc:
        logger.warning("Square DeletePaymentLink failed: %s", exc)
        return SquareDeleteResult(deleted=False, error="transient")
    return SquareDeleteResult(deleted=True)


async def create_square_payment_link(
    *,
    request_body: dict[str, object],
    settings,
) -> str | None:
    result = await create_square_payment_link_details(
        request_body=request_body,
        settings=settings,
    )
    return result.url


async def _square_get(
    path: str,
    *,
    settings,
    params: dict[str, object] | None = None,
) -> dict[str, Any] | None:
    access_token, _location_id, api_base_url, api_version = _square_settings(settings)
    if not access_token:
        return None
    try:
        async with httpx.AsyncClient(base_url=api_base_url, timeout=10.0) as client:
            if params:
                response = await client.get(
                    path,
                    headers=_square_headers(access_token, api_version),
                    params=params,
                )
            else:
                response = await client.get(
                    path,
                    headers=_square_headers(access_token, api_version),
                )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Square lookup failed: path=%s error=%s", path, exc)
        return None
    return payload if isinstance(payload, dict) else None


async def retrieve_square_order(order_id: str | None, *, settings) -> dict | None:
    """RetrieveOrder: the order with its tenders, or None."""
    cleaned = str(order_id or "").strip()
    if not cleaned or not SQUARE_ID_RE.fullmatch(cleaned):
        return None
    payload = await _square_get(
        f"/v2/orders/{quote(cleaned, safe='')}", settings=settings
    )
    order = (payload or {}).get("order")
    return order if isinstance(order, dict) else None


async def get_square_payment(payment_id: str | None, *, settings) -> dict | None:
    """GetPayment: the payment, or None."""
    cleaned = str(payment_id or "").strip()
    if not cleaned or not SQUARE_ID_RE.fullmatch(cleaned):
        return None
    payload = await _square_get(
        f"/v2/payments/{quote(cleaned, safe='')}", settings=settings
    )
    payment = (payload or {}).get("payment")
    return payment if isinstance(payment, dict) else None


async def list_square_payments(*, settings, begin_time: str) -> list[dict]:
    """ListPayments for the configured location since ``begin_time`` (RFC 3339)."""
    _access_token, location_id, _base, _version = _square_settings(settings)
    payments: list[dict] = []
    cursor: str | None = None
    for _page in range(_LIST_PAYMENTS_MAX_PAGES):
        params: dict[str, object] = {"begin_time": begin_time, "limit": 100}
        if location_id:
            params["location_id"] = location_id
        if cursor:
            params["cursor"] = cursor
        payload = await _square_get("/v2/payments", settings=settings, params=params)
        if payload is None:
            break
        page = payload.get("payments")
        if isinstance(page, list):
            payments.extend(p for p in page if isinstance(p, dict))
        cursor = str(payload.get("cursor") or "").strip() or None
        if not cursor:
            break
    return payments


async def refund_square_payment(
    *,
    payment_id: str,
    amount_cents: int,
    idempotency_key: str,
    settings,
    reason: str = "Member requested 3-day $1 Bot-Shield refund",
) -> dict[str, object] | None:
    square_access_token = str(
        getattr(settings, "square_access_token", "") or ""
    ).strip()
    square_api_base_url = str(
        getattr(settings, "square_api_base_url", "https://connect.squareup.com")
        or "https://connect.squareup.com"
    ).rstrip("/")
    square_api_version = str(
        getattr(settings, "square_api_version", "2026-01-22") or "2026-01-22"
    )
    cleaned_payment_id = str(payment_id or "").strip()
    cleaned_key = str(idempotency_key or "").strip()

    if not square_access_token or not cleaned_payment_id or not cleaned_key:
        return None

    request_body: dict[str, object] = {
        "idempotency_key": cleaned_key,
        "payment_id": cleaned_payment_id,
        "amount_money": {
            "amount": int(amount_cents),
            "currency": "USD",
        },
        "reason": reason,
    }

    try:
        async with httpx.AsyncClient(
            base_url=square_api_base_url,
            timeout=10.0,
        ) as client:
            response = await client.post(
                "/v2/refunds",
                headers={
                    "Authorization": f"Bearer {square_access_token}",
                    "Square-Version": square_api_version,
                    "Content-Type": "application/json",
                },
                json=request_body,
            )
        response.raise_for_status()
        response_json = response.json()
        refund = response_json.get("refund")
        if not isinstance(refund, dict):
            return None
        status_val = str(refund.get("status") or "").upper()
        if status_val in {"REJECTED", "FAILED"}:
            return None
        return refund
    except (httpx.HTTPError, ValueError):
        logger.warning(
            "Square RefundPayment request failed for payment_id=%s",
            cleaned_payment_id,
        )
        return None
