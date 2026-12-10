"""Browser proof: two clicks on pay and a reload make exactly one payment.

Mode: local fake Square. No Square account, sandbox or live, is used. The fake
(domains/youandinotai.com/backend/tests/fake_square.py) keeps the two Square
rules that matter here: the same idempotency key returns the same payment link
and order, and an order can be paid only once.

What runs, all on 127.0.0.1, hidden, at below-normal priority:
  * the fake Square on port 8097
  * the real API (app.main:app under uvicorn) on port 8099, with APP_ENV=test,
    its own SQLite file in the work folder and its disk log in the work folder.
    It refuses to start if its settings point anywhere else.
  * the real frontend, built in "e2e" mode with VITE_API_URL pointing at that
    API (so no tracked env file is read) and served by vite preview on 3299.

Microsoft Edge then runs headless through Playwright with a fresh profile.
Every request to any host but those three is aborted and counted.

  1. $1 Bot-Shield, as a made-up member: answer the timed question,
     double-click "Pay $1 Bot-Shield", go back, reload, answer again and click
     pay again, reload the Square page, pay once, come back to the app and
     reload the return page.
  2. Founding Member plan, as a second made-up member: double-click the pay
     button on /app/pay, reload the Square page, go back, open the plan's
     checkout page (which asks the API for a link again), pay once, come back,
     reload, then open the plan's checkout page once more.
  3. The same member, who paid only for the plan, opens /app/verify. The page
     must ask for the $1 (not say "You already paid."), and after the timed
     question it must show the $1 pay button, with no badge.
  4. The plan page after the browser's Back button, as a third made-up
     member: the trip to Square is cancelled so the page stays on its
     spinner, then the page gets the event the browser fires when Back
     restores it from the back-forward cache (a persisted pageshow). It must
     offer "Try Again", and the retry must get the same Square link.

It counts the payment links the fake Square created, the payments it took and
the payments the API recorded, and exits 1 unless each is exactly one per
member and flow paid. Square never sends a webhook here, so every payment is
found by the API asking the fake Square, the same way production now works
when the webhook does not arrive.

Usage, from the repo root, with a Python that has the backend requirements
and the playwright package (Edge is used, so no browser download is needed):

    python ops/dateapp-sandbox/checkout-once-proof.py --work <empty folder>
        [--shots <folder>] [--skip-build]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

HOST = "127.0.0.1"
FAKE_PORT = 8097
API_PORT = 8099
WEB_PORT = 3299
LIVE_PORTS = {3200, 8000, 9160, 3130}
FAKE = f"http://{HOST}:{FAKE_PORT}"
API = f"http://{HOST}:{API_PORT}/api/v1"
WEB = f"http://{HOST}:{WEB_PORT}"
ALLOWED_PREFIXES = (FAKE, f"http://{HOST}:{API_PORT}", WEB, "data:", "blob:")

REPO = Path(__file__).resolve().parents[2]
BACKEND = REPO / "domains" / "youandinotai.com" / "backend"
FRONTEND = REPO / "domains" / "youandinotai.com" / "frontend"

CREATE_NO_WINDOW = 0x08000000
BELOW_NORMAL_PRIORITY_CLASS = 0x00004000
SPAWN_FLAGS = (CREATE_NO_WINDOW | BELOW_NORMAL_PRIORITY_CLASS) if os.name == "nt" else 0

# Only what the child processes need to run; nothing else is inherited.
PASS_THROUGH_ENV = (
    "SYSTEMROOT",
    "SystemRoot",
    "WINDIR",
    "PATH",
    "PATHEXT",
    "COMSPEC",
    "TEMP",
    "TMP",
    "USERPROFILE",
    "LOCALAPPDATA",
    "APPDATA",
    "PROGRAMDATA",
    "PROGRAMFILES",
    "PROGRAMFILES(X86)",
    "NUMBER_OF_PROCESSORS",
    "PROCESSOR_ARCHITECTURE",
    "OS",
    "HOME",
)

API_BOOT = r"""
import sys
from pathlib import Path

work = Path(sys.argv[1])
import app.logging_config as logging_config

logging_config.DEFAULT_LOG_FILE = str(work / "api-disk.log")
from app.config import get_settings

settings = get_settings()
expected = "sqlite+aiosqlite:///" + (work / "checkout-proof.db").as_posix()
if settings.primary_database_url != expected:
    print("REFUSED: the API would not use the proof's own SQLite file", flush=True)
    sys.exit(3)
if "squareup" in str(settings.square_api_base_url).lower():
    print("REFUSED: the API would talk to a real Square host", flush=True)
    sys.exit(3)

# With APP_ENV=test the API skips its own table setup, as the test suite makes
# the tables itself. Do the same here, then let go of the connections so the
# server starts on a clean pool.
import asyncio

import app.models  # noqa: F401
from app import webhook_retry
from app.database import Base, engine


async def make_tables():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
        await connection.run_sync(webhook_retry.WebhookRetryQueue.metadata.create_all)
    await engine.dispose()


asyncio.run(make_tables())
import uvicorn

uvicorn.run(
    "app.main:app", host="127.0.0.1", port=int(sys.argv[2]), log_level="warning"
)
"""


def step(message: str) -> None:
    print(f"{time.strftime('%H:%M:%S')} {message}", flush=True)


def start_watchdog(seconds: int, started: list) -> threading.Timer:
    """Stop every process this proof started if the run hangs."""

    def fire() -> None:
        step(f"TIMEOUT after {seconds} seconds; stopping everything")
        for proc, handle in reversed(started):
            try:
                stop(proc, handle)
            except Exception:  # noqa: BLE001 - best effort on the way out
                pass
        os._exit(2)

    timer = threading.Timer(seconds, fire)
    timer.daemon = True
    timer.start()
    return timer


def base_env() -> dict[str, str]:
    return {k: os.environ[k] for k in PASS_THROUGH_ENV if k in os.environ}


def port_in_use(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.5)
        return sock.connect_ex((HOST, port)) == 0


def spawn(cmd: list[str], *, cwd: Path, env: dict[str, str], log: Path):
    handle = open(log, "w", encoding="utf-8")  # noqa: SIM115 - closed at stop
    proc = subprocess.Popen(
        cmd,
        cwd=str(cwd),
        env=env,
        stdout=handle,
        stderr=subprocess.STDOUT,
        creationflags=SPAWN_FLAGS,
    )
    return proc, handle


def stop(proc, handle) -> None:
    if proc.poll() is None:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                capture_output=True,
                creationflags=CREATE_NO_WINDOW,
            )
        else:
            proc.terminate()
        try:
            proc.wait(timeout=20)
        except subprocess.TimeoutExpired:
            proc.kill()
    handle.close()


def wait_http(url: str, *, seconds: int, proc) -> None:
    deadline = time.time() + seconds
    while time.time() < deadline:
        if proc.poll() is not None:
            raise SystemExit(
                f"process for {url} stopped early (exit {proc.returncode})"
            )
        try:
            with urllib.request.urlopen(url, timeout=3) as resp:
                if resp.status < 500:
                    return
        except urllib.error.HTTPError as exc:
            if exc.code < 500:
                return
        except OSError:
            pass
        time.sleep(1)
    raise SystemExit(f"{url} did not answer within {seconds} seconds")


def http_json(method: str, url: str, body: dict | None = None) -> dict:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    request = urllib.request.Request(url, data=data, method=method)
    request.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(request, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def register(email: str) -> dict:
    """A made-up adult member. No referral code, so nothing else is touched."""
    return http_json(
        "POST",
        f"{API}/auth/register",
        {
            "email": email,
            "password": "Not-a-real-password-42",
            "display_name": "Fake Buyer",
            "date_of_birth": "1990-01-01",
            "accepted_terms": True,
            "accepted_cookie_policy": True,
            "confirmed_over_18": True,
        },
    )


def solve(question: str) -> str:
    match = re.search(r"What is (\d+) ([-+*]) (\d+)\?", question)
    if not match:
        raise SystemExit(f"could not read the timed question: {question!r}")
    a, op, b = int(match.group(1)), match.group(2), int(match.group(3))
    return str(a + b if op == "+" else a - b if op == "-" else a * b)


class Counts:
    def __init__(self, db: Path):
        self.db = db

    def _one(self, sql: str, params: tuple) -> int:
        with sqlite3.connect(f"file:{self.db.as_posix()}?mode=ro", uri=True) as con:
            row = con.execute(sql, params).fetchone()
        return int(row[0]) if row else 0

    def user_id(self, email: str):
        with sqlite3.connect(f"file:{self.db.as_posix()}?mode=ro", uri=True) as con:
            row = con.execute(
                "SELECT id FROM users WHERE email = ?", (email,)
            ).fetchone()
        return row[0]

    def member(self, email: str) -> dict[str, int]:
        uid = self.user_id(email)
        return {
            "payments_recorded_bot_shield": self._one(
                "SELECT COUNT(*) FROM verification_events WHERE user_id = ?"
                " AND challenge_type = 'payment' AND status = 'completed'"
                " AND amount_cents = 100",
                (uid,),
            ),
            "payments_recorded_total": self._one(
                "SELECT COUNT(*) FROM revenue_allocations WHERE user_id = ?", (uid,)
            ),
            "checkout_sessions": self._one(
                "SELECT COUNT(*) FROM checkout_sessions WHERE user_id = ?", (uid,)
            ),
            "checkout_sessions_paid": self._one(
                "SELECT COUNT(*) FROM checkout_sessions WHERE user_id = ?"
                " AND status = 'paid'",
                (uid,),
            ),
            "verified": self._one(
                "SELECT COUNT(*) FROM users WHERE id = ? AND bot_shield_verified = 1",
                (uid,),
            ),
            "plan_active": self._one(
                "SELECT COUNT(*) FROM users WHERE id = ? AND subscription_active = 1",
                (uid,),
            ),
        }


def fake_stats() -> dict[str, int]:
    return http_json("GET", f"{FAKE}/__fake/stats")


def delta(after: dict[str, int], before: dict[str, int]) -> dict[str, int]:
    return {k: after.get(k, 0) - before.get(k, 0) for k in after}


def run_browser(shots: Path, counts: Counts) -> dict:
    from playwright.sync_api import sync_playwright

    shots.mkdir(parents=True, exist_ok=True)
    blocked: list[str] = []
    report: dict = {"mode": "local-fake-square"}

    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)

        def new_context(tokens: dict, *, width: int, height: int, reduced: bool):
            context = browser.new_context(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
                reduced_motion="reduce" if reduced else "no-preference",
                service_workers="block",
            )
            context.add_init_script(
                "window.localStorage.setItem('access_token', "
                + json.dumps(tokens["access_token"])
                + "); window.localStorage.setItem('refresh_token', "
                + json.dumps(tokens["refresh_token"])
                + ");"
            )
            state = {"stop_next": False, "stopped": [], "checkout_pages": 0}

            def handler(route):
                url = route.request.url
                if not url.startswith(ALLOWED_PREFIXES):
                    blocked.append(url.split("?")[0])
                    route.abort()
                    return
                is_checkout_page = (
                    url.startswith(f"{FAKE}/checkout/")
                    and route.request.method == "GET"
                    and route.request.resource_type == "document"
                )
                if is_checkout_page:
                    state["checkout_pages"] += 1
                    if state["stop_next"]:
                        # Cancel the trip to Square the pay click started, so
                        # the page stays on screen with its locked button.
                        # ERR_ABORTED cancels without an error page.
                        state["stopped"].append(url)
                        route.abort("aborted")
                        return
                route.continue_()

            context.route("**/*", handler)
            return context, state

        def shot(page, name: str) -> None:
            page.screenshot(path=str(shots / f"{name}.png"))

        def click_pay_twice(page, state, button, name: str) -> tuple[dict, str]:
            """Double-click pay, show the locked button, then go on to Square.

            The trip to Square that the click starts is cancelled, so the page
            stays put with its button locked for the screenshot. Then the page
            opens the same Square address itself, as the click would have.
            """
            state["stop_next"] = True
            button.dblclick()  # click one and click two
            for _ in range(300):
                if state["stopped"]:
                    break
                page.wait_for_timeout(100)
            else:
                raise SystemExit("the pay click never asked for the Square page")
            page.wait_for_timeout(1500)  # a second trip would have started by now
            state["stop_next"] = False
            locked = page.get_by_role("button", name="Opening secure Square checkout…")
            locked.wait_for()
            found = {
                "label": locked.inner_text().strip(),
                "disabled": locked.is_disabled(),
                "aria_busy": locked.get_attribute("aria-busy"),
                "trips_to_square_started": len(state["stopped"]),
            }
            shot(page, name)
            target = state["stopped"][0]
            state["stopped"].clear()
            page.goto(target)
            return found, target

        def answer_question(page) -> None:
            page.get_by_role("button", name=re.compile("Start Verification")).click()
            question = page.get_by_text(re.compile(r"^What is \d+ [-+*] \d+\?$"))
            question.wait_for()
            page.get_by_placeholder("Your answer").fill(solve(question.inner_text()))
            page.wait_for_timeout(3400)  # the API refuses answers under 3 seconds
            page.get_by_role("button", name="Submit", exact=True).click()

        # ── 1. $1 Bot-Shield ────────────────────────────────────────────
        email_a = "fake.buyer.botshield@youandinotai-test.com"
        tokens_a = register(email_a)
        square_before = fake_stats()
        context, state = new_context(tokens_a, width=1280, height=900, reduced=False)
        page = context.new_page()
        page.goto(f"{WEB}/app/verify")
        answer_question(page)
        pay = page.get_by_role("button", name="Pay $1 Bot-Shield", exact=True)
        pay.wait_for()
        step("bot-shield: pay button shown; double-clicking")
        report["bot_shield_locked_button"], first_link = click_pay_twice(
            page, state, pay, "01-bot-shield-pay-locked-desktop-1280x900"
        )
        step("bot-shield: on Square's page; going back and reloading")

        page.go_back()  # back to the app ...
        page.wait_for_url(f"{WEB}/app/verify**")
        page.reload()  # ... and the reload
        answer_question(page)
        page.get_by_role("button", name="Pay $1 Bot-Shield", exact=True).click()
        page.wait_for_url(f"{FAKE}/checkout/**")
        second_link = page.url
        page.reload()  # a reload of Square's page as well
        page.get_by_role("button", name=re.compile(r"^Pay \$1\.00$")).click()
        page.wait_for_url(re.compile(re.escape(f"{WEB}/app/verify?status=success")))
        return_url_a = page.url
        if "orderId=" not in return_url_a:
            raise SystemExit("Square's return address lost its order id")
        step("bot-shield: paid once on Square's page; back in the app")
        page.get_by_role("region", name="Payment received.").wait_for(timeout=60000)
        page.wait_for_timeout(1600)  # let the lines finish rising
        shot(page, "02-bot-shield-success-desktop-1280x900")
        page.reload()  # reload after paying
        page.get_by_text(
            "You already paid. Nothing more is due for your badge."
        ).wait_for()
        shot(page, "06-bot-shield-already-paid-desktop-1280x900")
        page.goto(first_link)
        old_link_says = page.locator("#state").inner_text()
        report["bot_shield"] = {
            "pay_clicks": 3,
            "reloads": 3,
            "same_link_after_reload": first_link == second_link,
            "square_checkout_page_loads": state["checkout_pages"],
            "old_link_page_after_payment": old_link_says,
            "square": delta(fake_stats(), square_before),
            "api_records": counts.member(email_a),
        }
        context.close()

        # Phone, and reduced motion, by opening Square's return address again.
        step("bot-shield: phone and reduced-motion views")
        context, _ = new_context(tokens_a, width=430, height=932, reduced=False)
        page = context.new_page()
        page.goto(return_url_a)
        region = page.get_by_role("region", name="Payment received.")
        region.wait_for(timeout=60000)
        page.wait_for_timeout(150)
        shot(page, "05-bot-shield-success-motion-at-150ms-phone-430x932")
        page.wait_for_timeout(1600)
        shot(page, "03-bot-shield-success-phone-430x932")
        page.goto(f"{WEB}/app/verify")
        page.get_by_text(
            "You already paid. Nothing more is due for your badge."
        ).wait_for()
        shot(page, "07-bot-shield-already-paid-phone-430x932")
        context.close()

        context, _ = new_context(tokens_a, width=430, height=932, reduced=True)
        page = context.new_page()
        page.goto(return_url_a)
        region = page.get_by_role("region", name="Payment received.")
        region.wait_for(timeout=60000)
        page.wait_for_timeout(150)
        report["reduced_motion_attribute"] = region.get_attribute("data-motion")
        shot(page, "04-bot-shield-success-reduced-motion-phone-430x932")
        context.close()

        # ── 2. Founding Member plan ─────────────────────────────────────
        email_b = "fake.buyer.founder@youandinotai-test.com"
        tokens_b = register(email_b)
        square_before = fake_stats()
        context, state = new_context(tokens_b, width=1280, height=900, reduced=False)
        page = context.new_page()
        page.goto(f"{WEB}/app/pay")
        plan_pay = page.get_by_role("button", name="Pay with square", exact=True)
        step("plan: double-clicking pay on /app/pay")
        report["plan_locked_button"], first_plan_link = click_pay_twice(
            page, state, plan_pay, "08-plan-pay-locked-desktop-1280x900"
        )
        step("plan: on Square's page; reloading, going back, opening the plan page")
        page.reload()
        page.go_back()
        page.goto(f"{WEB}/app/checkout/founding_member")
        page.wait_for_url(f"{FAKE}/checkout/**")
        second_plan_link = page.url
        page.get_by_role("button", name=re.compile(r"^Pay \$14\.99$")).click()
        page.wait_for_url(
            re.compile(re.escape(f"{WEB}/app/checkout/founding_member?status=success"))
        )
        return_url_b = page.url
        page.get_by_role("region", name="Payment received.").wait_for(timeout=60000)
        page.wait_for_timeout(1600)
        shot(page, "09-plan-success-desktop-1280x900")
        page.reload()
        page.get_by_role("region", name="Payment received.").wait_for(timeout=60000)
        page.goto(f"{WEB}/app/checkout/founding_member")
        page.get_by_role("heading", name="You already paid for this plan.").wait_for()
        shot(page, "10-plan-already-paid-desktop-1280x900")
        report["founding_member"] = {
            "pay_clicks": 2,
            "reloads": 2,
            "plan_page_opened_again": 2,
            "same_link_after_reload": first_plan_link == second_plan_link,
            "square_checkout_page_loads": state["checkout_pages"],
            "square": delta(fake_stats(), square_before),
            "api_records": counts.member(email_b),
        }
        context.close()

        step("plan: phone view of the success screen")
        context, _ = new_context(tokens_b, width=430, height=932, reduced=False)
        page = context.new_page()
        page.goto(return_url_b)
        page.get_by_role("region", name="Payment received.").wait_for(timeout=60000)
        page.wait_for_timeout(1600)
        shot(page, "11-plan-success-phone-430x932")
        context.close()

        # ── 3. A plan-only buyer is still asked for the $1 ──────────────
        step("plan-only buyer: opening the Verify page")
        square_before = fake_stats()
        context, _ = new_context(tokens_b, width=1280, height=900, reduced=False)
        page = context.new_page()
        page.goto(f"{WEB}/app/verify")
        # Either card can show; the proof records which one did.
        start_card = page.get_by_role(
            "heading",
            name=re.compile(r"^(Ready for badge activation\?|You already paid\.)$"),
        )
        start_card.wait_for()
        verify_heading = start_card.inner_text().strip()
        paid_row = page.get_by_text("Bot-Shield paid", exact=True).locator("..")
        paid_row_text = " ".join(paid_row.inner_text().split())
        shot(page, "12-plan-only-buyer-verify-start-desktop-1280x900")
        answer_question(page)
        dollar_pay = page.get_by_role("button", name="Pay $1 Bot-Shield", exact=True)
        badge_on = page.get_by_role("heading", name="Badge active.")
        dollar_pay.or_(badge_on).first.wait_for()
        page.wait_for_timeout(600)
        shot(page, "13-plan-only-buyer-after-the-question-desktop-1280x900")
        report["plan_only_buyer"] = {
            "verify_heading": verify_heading,
            "says_you_already_paid": verify_heading == "You already paid.",
            "bot_shield_paid_row": paid_row_text,
            "dollar_pay_button_after_question": dollar_pay.count() > 0,
            "badge_after_question": badge_on.count() > 0,
            "square": delta(fake_stats(), square_before),
            "api_records": counts.member(email_b),
        }
        context.close()

        # ── 4. Back from Square on the plan page ────────────────────────
        email_c = "fake.buyer.back@youandinotai-test.com"
        tokens_c = register(email_c)
        square_before = fake_stats()
        context, state = new_context(tokens_c, width=1280, height=900, reduced=False)
        page = context.new_page()
        step("plan page: leaving for Square, then the Back button")
        state["stop_next"] = True
        page.goto(f"{WEB}/app/checkout/12_month")
        for _ in range(300):
            if state["stopped"]:
                break
            page.wait_for_timeout(100)
        else:
            raise SystemExit("the plan page never asked for the Square page")
        state["stop_next"] = False
        page.get_by_text("Opening secure Square checkout…", exact=False).wait_for()
        # The event the browser fires when Back restores the page from the
        # back-forward cache, with the page just as it was left.
        page.evaluate(
            "window.dispatchEvent(new PageTransitionEvent('pageshow',"
            " {persisted: true}))"
        )
        retry = page.get_by_role("button", name=re.compile("Try Again"))
        retry.wait_for()
        spinner_left = page.get_by_text(
            "Opening secure Square checkout…", exact=False
        ).count()
        page.wait_for_timeout(400)
        shot(page, "14-plan-page-after-back-desktop-1280x900")
        first_back_link = state["stopped"][0]
        state["stopped"].clear()
        retry.click()
        page.wait_for_url(f"{FAKE}/checkout/**")
        report["plan_page_back"] = {
            "spinner_lines_left": spinner_left,
            "retry_offered": True,
            "retry_same_link": page.url == first_back_link,
            "square": delta(fake_stats(), square_before),
            "api_records": counts.member(email_c),
        }
        context.close()
        browser.close()

    report["blocked_requests"] = sorted(set(blocked))
    report["blocked_youandinotai_requests"] = sum(
        1 for url in blocked if is_live_site_host(url)
    )
    return report


def is_live_site_host(url: str) -> bool:
    """True when the URL's host is youandinotai.com or one of its subdomains."""
    host = (urlsplit(url).hostname or "").lower()
    return host == "youandinotai.com" or host.endswith(".youandinotai.com")


def proof_holds(report: dict) -> bool:
    a, b = report["bot_shield"], report["founding_member"]
    c, d = report["plan_only_buyer"], report["plan_page_back"]
    return (
        a["same_link_after_reload"]
        and a["square"]["payment_links_created"] == 1
        and a["square"]["payments_created"] == 1
        and a["api_records"]["payments_recorded_bot_shield"] == 1
        and a["api_records"]["payments_recorded_total"] == 1
        and a["api_records"]["verified"] == 1
        and b["same_link_after_reload"]
        and b["square"]["payment_links_created"] == 1
        and b["square"]["payments_created"] == 1
        and b["api_records"]["payments_recorded_total"] == 1
        and b["api_records"]["plan_active"] == 1
        and report["bot_shield_locked_button"]["disabled"]
        and report["bot_shield_locked_button"]["aria_busy"] == "true"
        and report["bot_shield_locked_button"]["trips_to_square_started"] == 1
        and report["plan_locked_button"]["disabled"]
        and report["plan_locked_button"]["aria_busy"] == "true"
        and report["plan_locked_button"]["trips_to_square_started"] == 1
        and report["reduced_motion_attribute"] == "reduced"
        and c["verify_heading"] == "Ready for badge activation?"
        and not c["says_you_already_paid"]
        and c["bot_shield_paid_row"] == "Bot-Shield paid No"
        and c["dollar_pay_button_after_question"]
        and not c["badge_after_question"]
        and c["square"]["payments_created"] == 0
        and c["api_records"]["verified"] == 0
        and c["api_records"]["payments_recorded_bot_shield"] == 0
        and c["api_records"]["plan_active"] == 1
        and d["spinner_lines_left"] == 0
        and d["retry_same_link"]
        and d["square"]["payment_links_created"] == 1
        and d["square"]["payments_created"] == 0
        and report["blocked_youandinotai_requests"] == 0
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--work", required=True, type=Path)
    parser.add_argument("--shots", type=Path)
    parser.add_argument("--skip-build", action="store_true")
    args = parser.parse_args()

    work = args.work.resolve()
    work.mkdir(parents=True, exist_ok=True)
    if (work / "checkout-proof.db").exists():
        raise SystemExit(
            "the work folder already holds a proof database; use an empty folder"
        )
    shots = (args.shots or work / "shots").resolve()
    for port in (FAKE_PORT, API_PORT, WEB_PORT):
        if port in LIVE_PORTS:
            raise SystemExit(f"port {port} belongs to the live site")
        if port_in_use(port):
            raise SystemExit(f"port {port} is already in use on {HOST}")

    started = []
    watchdog = start_watchdog(900, started)
    try:
        fake_env = base_env() | {"FAKE_SQUARE_PUBLIC_URL": FAKE}
        started.append(
            spawn(
                [
                    sys.executable,
                    "-m",
                    "uvicorn",
                    "--factory",
                    "tests.fake_square:build_app_from_env",
                    "--host",
                    HOST,
                    "--port",
                    str(FAKE_PORT),
                    "--log-level",
                    "warning",
                ],
                cwd=BACKEND,
                env=fake_env,
                log=work / "fake-square.log",
            )
        )
        wait_http(f"{FAKE}/__fake/stats", seconds=60, proc=started[-1][0])

        api_env = base_env() | {
            "APP_ENV": "test",
            "DATABASE_URL": "sqlite+aiosqlite:///"
            + (work / "checkout-proof.db").as_posix(),
            "SUPABASE_DB_URL": "",
            "JWT_SECRET": "checkout-proof-only-secret-at-least-32-characters-long",
            "SQUARE_ACCESS_TOKEN": "fake-square-token",
            "SQUARE_LOCATION_ID": "FAKELOCATION1",
            "SQUARE_API_BASE_URL": FAKE,
            "SQUARE_WEBHOOK_VERIFY_SIGNATURE": "true",
            "SQUARE_PAYMENT_WEBHOOK_SIGNATURE_KEY": "checkout-proof-webhook-key",
            "SQUARE_PAYMENT_WEBHOOK_NOTIFICATION_URL": f"{API}/webhooks/square-payment",
            "APP_URL": WEB,
            "CORS_ORIGINS": WEB,
            "PROMETHEUS_PORT": "0",
            "SENTRY_DSN": "",
            # A reserved name that never resolves: no Redis is reached, the
            # live one included.
            "REDIS_URL": "redis://redis.invalid:6379/0",
        }
        started.append(
            spawn(
                [sys.executable, "-c", API_BOOT, str(work), str(API_PORT)],
                cwd=BACKEND,
                env=api_env,
                log=work / "api.log",
            )
        )
        # The root answers once the app is up; /health says 503 without Redis.
        wait_http(f"http://{HOST}:{API_PORT}/", seconds=180, proc=started[-1][0])

        npx = shutil.which("npx")
        if not npx:
            raise SystemExit("npx was not found")
        web_dist = work / "web-dist"
        web_env = base_env() | {"VITE_API_URL": API}
        if not args.skip_build:
            build_log = work / "web-build.log"
            with open(build_log, "w", encoding="utf-8") as handle:
                built = subprocess.run(
                    [
                        npx,
                        "vite",
                        "build",
                        "--mode",
                        "e2e",
                        "--outDir",
                        str(web_dist),
                        "--emptyOutDir",
                    ],
                    cwd=str(FRONTEND),
                    env=web_env,
                    stdout=handle,
                    stderr=subprocess.STDOUT,
                    creationflags=SPAWN_FLAGS,
                )
            if built.returncode != 0:
                raise SystemExit(f"frontend build failed; see {build_log.name}")
        started.append(
            spawn(
                [
                    npx,
                    "vite",
                    "preview",
                    "--mode",
                    "e2e",
                    "--outDir",
                    str(web_dist),
                    "--host",
                    HOST,
                    "--port",
                    str(WEB_PORT),
                    "--strictPort",
                ],
                cwd=FRONTEND,
                env=web_env,
                log=work / "web.log",
            )
        )
        wait_http(f"{WEB}/", seconds=120, proc=started[-1][0])

        report = run_browser(shots, Counts(work / "checkout-proof.db"))
    finally:
        watchdog.cancel()
        for proc, handle in reversed(started):
            stop(proc, handle)

    report["holds"] = proof_holds(report)
    (work / "proof-report.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )
    print(json.dumps(report, indent=2))
    a, b = report["bot_shield"], report["founding_member"]
    c, d = report["plan_only_buyer"], report["plan_page_back"]
    print(
        "PROOF mode=local-fake-square"
        f" bot_shield: clicks={a['pay_clicks']} reloads={a['reloads']}"
        f" links_created={a['square']['payment_links_created']}"
        f" payments_taken={a['square']['payments_created']}"
        f" payments_recorded={a['api_records']['payments_recorded_total']}"
        f" | founding_member: clicks={b['pay_clicks']} reloads={b['reloads']}"
        f" links_created={b['square']['payment_links_created']}"
        f" payments_taken={b['square']['payments_created']}"
        f" payments_recorded={b['api_records']['payments_recorded_total']}"
        f" | plan_only_buyer: asked_for_the_dollar="
        f"{'yes' if c['dollar_pay_button_after_question'] else 'no'}"
        f" badge_from_question_alone={'yes' if c['api_records']['verified'] else 'no'}"
        f" | plan_page_back: retry_offered="
        f"{'yes' if d['retry_offered'] else 'no'}"
        f" same_link={'yes' if d['retry_same_link'] else 'no'}"
        f" | result={'PASS' if report['holds'] else 'FAIL'}"
    )
    return 0 if report["holds"] else 1


if __name__ == "__main__":
    sys.exit(main())
