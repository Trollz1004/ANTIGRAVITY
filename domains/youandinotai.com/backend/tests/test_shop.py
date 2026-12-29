"""The news video maker: buy, get a code, use the code. Square is tests/fake_square.py; nothing is charged."""

import io
import zipfile

import httpx
import pytest

from app.config import get_settings
from app.main import app
from app.rate_limit_redis import reset_test_rate_limits
from app.routers import shop
from tests.fake_square import FakeSquare

SQUARE = "http://fake-square.test"
BUY = "/api/v1/shop/news-video/buy"
FILE = "/api/v1/shop/news-video/download"


@pytest.fixture
def square(monkeypatch):
    reset_test_rate_limits()
    settings = get_settings()
    monkeypatch.setattr(settings, "square_access_token", "fake-square-token")
    monkeypatch.setattr(settings, "square_location_id", "FAKELOCATION")
    monkeypatch.setattr(settings, "square_api_base_url", SQUARE)
    monkeypatch.setattr(shop, "LINK_PER_BUYER", True)
    fake = FakeSquare(public_base_url=SQUARE)
    real = httpx.AsyncClient

    def routed(*args, **kwargs):
        if str(kwargs.get("base_url", "")).startswith(SQUARE):
            kwargs["transport"] = httpx.ASGITransport(app=fake.app)
        return real(*args, **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", routed)
    return fake


async def _call(method, path, **kwargs):
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as client:
        return await client.request(method, path, **kwargs)


async def _bought(square):
    answer = await _call("POST", BUY)
    assert answer.status_code == 303
    link = next(
        x for x in square.links.values() if x["url"] == answer.headers["location"]
    )
    return link, square.orders[link["order_id"]]


async def test_each_buyer_gets_a_link_of_their_own(square):
    (one, order), (two, _) = await _bought(square), await _bought(square)
    assert one["id"] != two["id"]
    assert order["total_money"] == {"amount": 9900, "currency": "USD"}
    assert order["line_items"][0]["name"] == "Daily News Video Maker"
    assert (
        one["checkout_options"]["redirect_url"]
        == "https://dream-online.net/news-video/thanks/"
    )


async def test_opening_the_buy_address_makes_no_link(square):
    assert (await _call("GET", BUY)).status_code == 405
    assert not square.links


async def test_a_paid_code_gets_the_program(square):
    link, _ = await _bought(square)
    square.pay_link(link["id"])
    answer = await _call("GET", FILE, params={"code": link["order_id"]})
    assert answer.status_code == 200
    assert "DailyNewsVideoMaker.zip" in answer.headers["content-disposition"]
    names = zipfile.ZipFile(io.BytesIO(answer.content)).namelist()
    assert "NewsVideo/START-HERE.txt" in names and "NewsVideo/LICENSE.txt" in names


async def test_an_unpaid_code_gets_nothing(square):
    link, _ = await _bought(square)
    answer = await _call("GET", FILE, params={"code": link["order_id"]})
    assert answer.status_code == 402
    assert answer.headers["content-type"].startswith("text/html")


@pytest.mark.parametrize("change", ["name", "price", "place", "refund", "pending"])
async def test_a_payment_that_is_not_for_this_gets_nothing(square, change):
    link, order = await _bought(square)
    payment = square.pay_link(link["id"])
    if change == "name":
        order["line_items"] = [{**order["line_items"][0], "name": "Something else"}]
    elif change == "price":
        order["total_money"] = {"amount": 100, "currency": "USD"}
    elif change == "place":
        order["location_id"] = "ELSEWHERE"
    elif change == "refund":
        payment["refunded_money"] = {"amount": 9900, "currency": "USD"}
    else:
        payment["status"] = "PENDING"
    answer = await _call("GET", FILE, params={"code": link["order_id"]})
    assert answer.status_code == 402


@pytest.mark.parametrize("code", ["", "nope", "../../orders", "<b>x</b>"])
async def test_a_made_up_code_gets_nothing_and_is_not_repeated(square, code):
    answer = await _call("GET", FILE, params={"code": code})
    assert answer.status_code == 402
    assert "<b>x" not in answer.text


async def test_when_square_is_down_the_buyer_is_told_how_to_reach_us(square):
    square.fail_next_creates = 1
    answer = await _call("POST", BUY)
    assert answer.status_code == 503
    assert "contact@youandinotai.com" in answer.text


async def test_guessing_codes_is_slowed_down(square):
    answers = [
        (await _call("GET", FILE, params={"code": "nope"})).status_code
        for _ in range(12)
    ]
    assert answers[-1] == 429


@pytest.mark.parametrize("state", ["open", "paid", "unknown"])
async def test_the_one_link_is_offered_until_it_is_paid(square, monkeypatch, state):
    monkeypatch.setattr(shop, "LINK_PER_BUYER", False)
    if state != "unknown":
        square.orders[shop.ONE_LINK_ORDER] = {
            "id": shop.ONE_LINK_ORDER,
            "tenders": [{"id": "PAID"}] if state == "paid" else [],
        }
    answer = await _call("POST", BUY)
    assert not square.links
    if state == "open":
        assert answer.headers["location"] == shop.ONE_LINK
    else:
        assert answer.status_code == 503
        assert "contact@youandinotai.com" in answer.text


def test_the_shop_ships_with_a_link_per_buyer():
    assert shop.LINK_PER_BUYER is True


async def test_the_address_of_the_first_link_is_not_a_download_code(square):
    link, order = await _bought(square)
    square.pay_link(link["id"])
    square.orders[shop.ONE_LINK_ORDER] = {**order, "id": shop.ONE_LINK_ORDER}
    answer = await _call("GET", FILE, params={"code": shop.ONE_LINK_ORDER})
    assert answer.status_code == 402
