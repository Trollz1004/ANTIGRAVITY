"""Sells the news video maker: a Square link for each buyer, and the program for a paid code.

The code is the Square order number. Square is asked every time; nothing about a buyer is kept here.
"""

from __future__ import annotations

import asyncio
import importlib.util
import logging
import tempfile
import uuid
from pathlib import Path

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse, RedirectResponse, Response

from app.config import get_settings
from app.rate_limit_redis import enforce_route_rate_limit
from app.square_checkout import (
    create_square_payment_link_details,
    get_square_payment,
    retrieve_square_order,
)

router = APIRouter(prefix="/shop/news-video")
logger = logging.getLogger(__name__)

NAME = "Daily News Video Maker"
PRICE = {"amount": 9900, "currency": "USD"}
PAGE = "https://dream-online.net/news-video/"
# Each buyer gets a new $99 link, because Square takes one payment per link. Josh left this choice to
# Claude on 2026-12-29. Set it to False to go back to the one link below.
LINK_PER_BUYER = True
ONE_LINK = "https://square.link/u/cu2Ydoyx"
ONE_LINK_ORDER = "9dDM0NQbliz2jR94Dh3RcgWc4b7YY"
BUILDER = (
    Path(__file__).resolve().parents[5]
    / "ops/studio/yesterdays-news-today/build_buyer_zip.py"
)


def _say(status_code: int, title: str, text: str) -> HTMLResponse:
    """A plain page for a person. Never repeats anything the visitor sent."""
    return HTMLResponse(
        status_code=status_code,
        content=(
            '<!doctype html><html lang="en"><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            f"<title>{title}</title>"
            '<body style="margin:0;padding:32px 20px;background:#0b0c10;color:#fff;'
            'font:20px/1.5 system-ui,sans-serif"><main style="max-width:640px;margin:auto">'
            f"<h1>{title}</h1><p>{text}</p>"
            '<p>Need help? Email <a style="color:#ffd21e" '
            'href="mailto:contact@youandinotai.com">contact@youandinotai.com</a>.</p>'
            f'<p><a style="color:#ffd21e" href="{PAGE}">Back to the video maker</a></p>'
            "</main></body></html>"
        ),
    )


@router.post("/buy")
async def buy(request: Request) -> Response:
    """A POST, so a search robot that follows links never makes a payment link."""
    await enforce_route_rate_limit(request, bucket="shop:buy", limit=5)
    settings = get_settings()
    if not LINK_PER_BUYER:
        # Square takes one payment per link, so a used one is never offered to the next buyer.
        order = await retrieve_square_order(ONE_LINK_ORDER, settings=settings)
        if not order or order.get("tenders"):
            return _say(
                503,
                "Email us to buy",
                "Nothing was charged. We will send you your own pay link for $99.",
            )
        return RedirectResponse(ONE_LINK, status_code=303)
    result = await create_square_payment_link_details(
        request_body={
            "idempotency_key": str(uuid.uuid4()),
            "description": f"{NAME}, $99, one time",
            "order": {
                "location_id": settings.square_location_id,
                "line_items": [
                    {"name": NAME, "quantity": "1", "base_price_money": PRICE}
                ],
            },
            "checkout_options": {
                "allow_tipping": False,
                "ask_for_shipping_address": False,
                "enable_coupon": False,
                "redirect_url": f"{PAGE}thanks/",
            },
            "payment_note": NAME,
        },
        settings=settings,
    )
    if not result.url:
        return _say(
            503,
            "The pay page did not open",
            "Nothing was charged. Try again in a minute.",
        )
    return RedirectResponse(result.url, status_code=303)


async def _is_paid(code: str, settings) -> bool:
    """True when Square says this order is for this product, at its price, paid and not refunded."""
    if code == ONE_LINK_ORDER:
        return False  # Written in this file, so it is nobody's own code.
    order = await retrieve_square_order(code, settings=settings)
    if not order or order.get("location_id") != settings.square_location_id:
        return False
    items = order.get("line_items") or []
    if len(items) != 1 or items[0].get("name") != NAME:
        return False
    if (order.get("total_money") or {}) != PRICE:
        return False
    paid = 0
    for tender in order.get("tenders") or []:
        payment = await get_square_payment(
            tender.get("payment_id") or tender.get("id"), settings=settings
        )
        if not payment or payment.get("status") != "COMPLETED":
            continue
        if int((payment.get("refunded_money") or {}).get("amount") or 0):
            continue
        paid += int((payment.get("amount_money") or {}).get("amount") or 0)
    return paid >= PRICE["amount"]


def _program() -> bytes:
    """The buyer's zip, made by the same builder and checks as the tested copy."""
    spec = importlib.util.spec_from_file_location("build_buyer_zip", BUILDER)
    builder = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(builder)
    with tempfile.TemporaryDirectory() as folder:
        return builder.build(Path(folder), final=True).read_bytes()


@router.get("/download")
async def download(request: Request, code: str = "") -> Response:
    await enforce_route_rate_limit(request, bucket="shop:download", limit=10)
    if not await _is_paid(code, get_settings()):
        return _say(
            402,
            "We could not find a finished payment for that code",
            "Check the code and try again in a minute. A bank payment can take a few days to finish.",
        )
    try:
        data = await asyncio.to_thread(_program)
    except Exception:
        logger.exception("The video maker could not be packed for a paid order")
        return _say(
            503,
            "Your payment is fine, but the file is not ready",
            "Email us your code and we will send it.",
        )
    return Response(
        data,
        media_type="application/zip",
        headers={
            "Content-Disposition": 'attachment; filename="DailyNewsVideoMaker.zip"',
            "Cache-Control": "no-store",
        },
    )
