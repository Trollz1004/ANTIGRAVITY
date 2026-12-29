"""Authentication router - register, login, refresh, me."""

import asyncio
import hashlib
import hmac
import logging
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.age_gate import ensure_adult
from app.auth import (
    consume_password_reset_token,
    create_access_token,
    decode_token,
    ensure_active_user,
    get_current_user,
    hash_password,
    issue_password_reset_token,
    issue_refresh_token,
    revoke_all_user_tokens,
    rotate_refresh_token,
    verify_google_token,
    verify_password,
)
from app.config import get_settings
from app.database import get_db
from app.email_service import _smtp_is_configured, send_password_reset_email
from app.error_responses import (
    ErrorCode,
    bad_request,
    conflict,
    forbidden,
    not_found,
    unauthorized,
)
from app.models import Profile, User, VerificationEvent
from app.rate_limit_redis import enforce_route_rate_limit
from app.safety_cases import other_case_hiding
from app.schemas import (
    AuthBetaAccessRequest,
    AuthForgotPasswordRequest,
    AuthForgotPasswordResponse,
    AuthLoginRequest,
    AuthRefreshRequest,
    AuthRegisterRequest,
    AuthResetPasswordRequest,
    AuthResetPasswordResponse,
    AuthTokenResponse,
    GoogleLoginRequest,
    UserMeResponse,
    normalize_signup_source,
)
from app.subscriptions import user_has_active_subscription
from app.verification_service import BETA_ACCESS_TOKEN

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth")


def _normalize_beta_code(code: str) -> str:
    return code.strip().upper()


def _beta_identity(code: str, secret: str) -> tuple[str, str, str]:
    normalized = _normalize_beta_code(code)
    digest = hashlib.sha256(f"{secret}:{normalized}".encode()).hexdigest()
    email = f"beta-{digest[:12]}@youandinotai.com"
    password_seed = hashlib.sha256(
        f"beta-password:{secret}:{normalized}".encode()
    ).hexdigest()
    display_name = "Beta Tester"
    return email, password_seed, display_name


def _beta_password_hash(password_seed: str, secret: str, code: str) -> str:
    try:
        return hash_password(password_seed)
    except Exception:
        # Beta testers always re-enter through the beta-access code path, so a
        # deterministic fallback keeps the account creatable even if bcrypt
        # backend compilation/runtime drifts in production.
        return hashlib.sha256(
            f"beta-stored:{secret}:{_normalize_beta_code(code)}:{password_seed}".encode()
        ).hexdigest()


def _resolve_signup_source(
    signup_source: str | None, referral_code: str | None
) -> str | None:
    if signup_source is not None:
        return signup_source
    cleaned_ref = (referral_code or "").strip()
    if cleaned_ref:
        return normalize_signup_source(f"ref:{cleaned_ref}")
    return None


@router.post(
    "/register",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        201: {
            "description": "User registered successfully",
            "content": {
                "application/json": {
                    "example": {
                        "access_token": "eyJhbGciOiJIUzI1NiIs...",
                        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
                        "token_type": "bearer",
                        "user_id": "550e8400-e29b-41d4-a716-446655440000",
                    }
                }
            },
        },
        409: {
            "description": "Email already registered",
            "content": {
                "application/json": {
                    "example": {
                        "code": "ALREADY_EXISTS",
                        "message": "Email already registered",
                        "details": None,
                    }
                }
            },
        },
        422: {
            "description": "Validation error — invalid request body",
            "content": {
                "application/json": {
                    "example": {
                        "code": "VALIDATION_ERROR",
                        "message": "Request validation failed",
                        "details": {"errors": []},
                    }
                }
            },
        },
    },
    summary="Register a new user",
    description="Create a new user account. Requires email, password (8-128 chars), display name, date of birth, and acceptance of terms.",
)
async def register(
    request: Request,
    payload: AuthRegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="auth:register",
        limit=settings.registration_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )

    existing = await db.scalar(select(User).where(User.email == payload.email.lower()))
    if (
        existing
        or payload.email.strip().lower() in settings.support_operator_email_list
    ):
        raise conflict(message="Email already registered")

    ensure_adult(payload.date_of_birth)

    user = User(
        id=uuid.uuid4(),
        email=payload.email.lower(),
        password_hash=await asyncio.to_thread(hash_password, payload.password),
        display_name=payload.display_name.strip(),
        date_of_birth=payload.date_of_birth,
        adult_verified_at=datetime.now(timezone.utc),
        referral_code=payload.referral_code,
        signup_source=_resolve_signup_source(
            payload.signup_source, payload.referral_code
        ),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    # Track in growth engine if referral code supplied
    if payload.referral_code:
        try:
            import sys

            growth_dir = "C:/ANTIGRAVITY/ops/growth-engine"
            if growth_dir not in sys.path:
                sys.path.insert(0, growth_dir)
            from growth_engine import create_user as create_growth_user

            create_growth_user(payload.email.lower(), referred_by=payload.referral_code)
        except Exception as exc:
            import logging

            logger = logging.getLogger(__name__)
            logger.warning(
                "Growth engine tracking failed for %s: %s", payload.email, exc
            )

    return AuthTokenResponse(
        access_token=create_access_token(
            str(user.id), password_hash=user.password_hash
        ),
        refresh_token=await issue_refresh_token(db, user.id),
        user_id=user.id,
    )


@router.post(
    "/login",
    response_model=AuthTokenResponse,
    responses={
        200: {
            "description": "Login successful",
            "content": {
                "application/json": {
                    "example": {
                        "access_token": "eyJhbGciOiJIUzI1NiIs...",
                        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
                        "token_type": "bearer",
                        "user_id": "550e8400-e29b-41d4-a716-446655440000",
                    }
                }
            },
        },
        401: {
            "description": "Invalid email or password",
            "content": {
                "application/json": {
                    "example": {
                        "code": "INVALID_CREDENTIALS",
                        "message": "Invalid email or password",
                        "details": None,
                    }
                }
            },
        },
    },
    summary="Log in",
    description="Authenticate with email and password. Returns JWT access and refresh tokens.",
)
async def login(
    request: Request,
    payload: AuthLoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="auth:login",
        limit=settings.auth_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )
    user = await db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not await asyncio.to_thread(
        verify_password, payload.password, user.password_hash
    ):
        raise unauthorized(message="Invalid email or password")
    ensure_active_user(user)

    return AuthTokenResponse(
        access_token=create_access_token(
            str(user.id), password_hash=user.password_hash
        ),
        refresh_token=await issue_refresh_token(db, user.id),
        user_id=user.id,
    )


@router.post("/google", response_model=AuthTokenResponse)
async def google_login(
    request: Request,
    payload: GoogleLoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    try:
        id_info = await asyncio.to_thread(verify_google_token, payload.id_token)
    except Exception as e:
        raise unauthorized(message=f"Invalid Google token: {e}")

    email = id_info.get("email")
    if not email:
        raise bad_request(message="Email not present in Google token")
    google_id = id_info.get("sub")
    if not google_id or id_info.get("email_verified") not in (True, "true"):
        raise unauthorized(message="Google has not confirmed this email address")

    if payload.date_of_birth is not None:
        ensure_adult(payload.date_of_birth)

    user = await db.scalar(select(User).where(User.email == email.lower()))

    if not user:
        if payload.date_of_birth is None:
            raise bad_request(
                message="Date of birth is required to create an account (18+ only)"
            )
        referral_code = (payload.referral_code or "").strip() or None
        # Create a new user
        user = User(
            id=uuid.uuid4(),
            email=email.lower(),
            password_hash=await asyncio.to_thread(
                hash_password, str(uuid.uuid4())
            ),  # Create a random password
            display_name=id_info.get("name", "New User"),
            google_id=google_id,
            date_of_birth=payload.date_of_birth,
            adult_verified_at=datetime.now(timezone.utc),
            referral_code=referral_code,
            signup_source=_resolve_signup_source(payload.signup_source, referral_code),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    else:
        if user.date_of_birth is not None:
            ensure_adult(user.date_of_birth)
        if not user.google_id:
            # Link existing user to Google account. Google has confirmed who owns
            # the address, so the account starts fresh: new sessions only, and a
            # password is set again through the reset email.
            user.google_id = google_id
            user.password_hash = await asyncio.to_thread(
                hash_password, str(uuid.uuid4())
            )
            await revoke_all_user_tokens(db, user.id)
            await db.commit()
            await db.refresh(user)
        elif user.google_id != google_id:
            raise unauthorized(
                message="This account is linked to a different Google account"
            )

    ensure_active_user(user)

    return AuthTokenResponse(
        access_token=create_access_token(
            str(user.id), password_hash=user.password_hash
        ),
        refresh_token=await issue_refresh_token(db, user.id),
        user_id=user.id,
    )


@router.post("/beta-access", response_model=AuthTokenResponse)
async def beta_access(
    payload: AuthBetaAccessRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="auth:beta_access",
        limit=settings.verify_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )
    if not settings.beta_access_enabled:
        raise not_found(message="Beta access is not enabled")

    normalized_code = _normalize_beta_code(payload.code)
    allowed_codes = settings.beta_access_code_list
    if not allowed_codes or not any(
        hmac.compare_digest(
            normalized_code.encode("utf-8"),
            candidate.encode("utf-8"),
        )
        for candidate in allowed_codes
    ):
        raise unauthorized(
            message="Invalid beta access code",
            details={"code": ErrorCode.BETA_ACCESS_DENIED},
        )

    if payload.date_of_birth is not None:
        ensure_adult(payload.date_of_birth)

    email, password_seed, display_name = _beta_identity(
        normalized_code, settings.jwt_secret
    )
    user = await db.scalar(select(User).where(User.email == email))

    if not user:
        if payload.date_of_birth is None:
            raise bad_request(
                message="Date of birth is required to create an account (18+ only)"
            )
        now = datetime.now(timezone.utc)
        user = User(
            id=uuid.uuid4(),
            email=email,
            password_hash=await asyncio.to_thread(
                _beta_password_hash, password_seed, settings.jwt_secret, normalized_code
            ),
            display_name=display_name,
            date_of_birth=payload.date_of_birth,
            adult_verified_at=now,
            bot_shield_verified=False,
            subscription_tier="founding_member",
            subscription_active=True,
            is_active=True,
            engagement_score=5.0,
            member_badge="Founder",
        )
        db.add(user)
        await db.flush()
        db.add(
            VerificationEvent(
                id=uuid.uuid4(),
                user_id=user.id,
                challenge_type="payment",
                # Stands in for the $1 Bot-Shield; see bot_shield_payment_clause.
                challenge_token=BETA_ACCESS_TOKEN,
                status="completed",
                amount_cents=0,
                completed_at=now,
            )
        )
        await db.commit()
        await db.refresh(user)
    elif not user.is_active:
        if await other_case_hiding(db, user.id):
            raise forbidden(message="Account is inactive")
        dob = user.date_of_birth or payload.date_of_birth
        if dob is None:
            raise bad_request(
                message="Date of birth is required to activate this account (18+ only)"
            )
        ensure_adult(dob)
        user.is_active = True
        user.subscription_active = True
        if not user.subscription_tier or user.subscription_tier == "beta":
            user.subscription_tier = "founding_member"
        await db.commit()
        await db.refresh(user)

    return AuthTokenResponse(
        access_token=create_access_token(
            str(user.id), password_hash=user.password_hash
        ),
        refresh_token=await issue_refresh_token(db, user.id),
        user_id=user.id,
    )


@router.post(
    "/refresh",
    response_model=AuthTokenResponse,
    responses={
        200: {
            "description": "Tokens refreshed successfully",
            "content": {
                "application/json": {
                    "example": {
                        "access_token": "eyJhbGciOiJIUzI1NiIs...",
                        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
                        "token_type": "bearer",
                        "user_id": "550e8400-e29b-41d4-a716-446655440000",
                    }
                }
            },
        },
        401: {
            "description": "Invalid or expired refresh token",
            "content": {
                "application/json": {
                    "example": {
                        "code": "TOKEN_INVALID",
                        "message": "Not a refresh token",
                        "details": None,
                    }
                }
            },
        },
    },
    summary="Refresh tokens",
    description="Refresh an access token using refresh token rotation (OPU-47). The old refresh token is validated, revoked, and replaced with a new one.",
)
async def refresh_token(
    payload: AuthRefreshRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    """Refresh an access token using refresh token rotation (OPU-47).

    The old refresh token is validated, revoked, and replaced with a new one.
    If token reuse is detected (already revoked), ALL tokens for the user are
    revoked as a security measure against potential token theft.
    """
    data = decode_token(payload.refresh_token)
    if data.get("type") != "refresh":
        raise unauthorized(
            message="Not a refresh token", details={"code": ErrorCode.TOKEN_INVALID}
        )

    user_id = data.get("sub")
    try:
        parsed_user_id = uuid.UUID(str(user_id))
    except ValueError as exc:
        raise unauthorized(
            message="Invalid token payload", details={"code": ErrorCode.TOKEN_INVALID}
        ) from exc

    user = await db.scalar(select(User).where(User.id == parsed_user_id))
    if not user:
        raise unauthorized(
            message="User not found", details={"code": ErrorCode.TOKEN_INVALID}
        )
    ensure_active_user(user)

    # OPU-47: Rotate the refresh token instead of just creating a new one
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")

    new_refresh_token = await rotate_refresh_token(
        db=db,
        raw_token=payload.refresh_token,
        user_id=parsed_user_id,
        ip_address=ip_address,
        user_agent=user_agent,
    )

    new_access_token = create_access_token(
        str(user.id), password_hash=user.password_hash
    )

    return AuthTokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        user_id=user.id,
    )


@router.post(
    "/forgot-password",
    response_model=AuthForgotPasswordResponse,
    status_code=status.HTTP_200_OK,
    summary="Request a password reset link",
    description="Issue a single-use 30-minute password reset link. Returns the same response whether or not the email exists.",
)
async def forgot_password(
    request: Request,
    payload: AuthForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthForgotPasswordResponse:
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="auth:forgot-password",
        limit=settings.password_reset_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )

    mail_configured = _smtp_is_configured(settings)
    if not mail_configured:
        logger.warning("Password reset requested while SMTP mail is not configured.")

    normalized_email = payload.email.strip().lower()
    user = await db.scalar(select(User).where(User.email == normalized_email))
    matched = bool(user and user.is_active)
    mail_outcome = "mail skipped"
    if matched:
        ip_address = request.client.host if request.client else None
        raw_token = await issue_password_reset_token(
            db,
            user.id,
            ip_address=ip_address,
        )
        if mail_configured:
            app_url = (
                str(settings.app_url or "https://youandinotai.com").strip()
                or "https://youandinotai.com"
            ).rstrip("/")
            reset_url = f"{app_url}/reset-password?token={raw_token}"
            try:
                await send_password_reset_email(
                    recipient_email=user.email,
                    display_name=user.display_name,
                    reset_url=reset_url,
                    expires_minutes=settings.password_reset_expire_minutes,
                    settings=settings,
                )
                mail_outcome = "mail sent"
            except Exception as exc:
                mail_outcome = f"mail failed {type(exc).__name__}"
                logger.warning("Password reset email delivery failed")

    # One line per request, with nothing personal: no email, no token, no body.
    logger.info(
        "password reset %s %s %s",
        datetime.now(timezone.utc).isoformat(),
        "matched" if matched else "not matched",
        mail_outcome,
    )

    return AuthForgotPasswordResponse()


@router.post(
    "/reset-password",
    response_model=AuthResetPasswordResponse,
    status_code=status.HTTP_200_OK,
    summary="Reset password with single-use token",
    description="Set a new password using a valid 30-minute reset token, burn the token, and end existing sessions.",
)
async def reset_password(
    request: Request,
    payload: AuthResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthResetPasswordResponse:
    settings = get_settings()
    await enforce_route_rate_limit(
        request,
        bucket="auth:reset-password",
        limit=settings.password_reset_rate_limit_per_minute,
        window_seconds=settings.redis_rate_limit_window,
    )

    await consume_password_reset_token(db, payload.token, payload.new_password)
    return AuthResetPasswordResponse()


@router.get(
    "/me",
    response_model=UserMeResponse,
    responses={
        200: {
            "description": "Current user profile",
            "content": {
                "application/json": {
                    "example": {
                        "user_id": "550e8400-e29b-41d4-a716-446655440000",
                        "email": "user@example.com",
                        "display_name": "Jane Doe",
                        "bot_shield_verified": True,
                        "subscription_tier": "founding_member",
                        "subscription_active": True,
                        "subscription_expires_at": None,
                        "has_profile": True,
                        "adult_verified": True,
                        "engagement_score": 5.0,
                        "member_badge": "Founder",
                    }
                }
            },
        },
        401: {
            "description": "Missing or invalid authentication token",
            "content": {
                "application/json": {
                    "example": {
                        "code": "INVALID_CREDENTIALS",
                        "message": "Authentication required",
                        "details": None,
                    }
                }
            },
        },
    },
    summary="Get current user",
    description="Return the authenticated user's profile including subscription status, verification badges, and engagement score.",
)
async def get_me(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserMeResponse:
    profile = await db.scalar(select(Profile).where(Profile.user_id == user.id))
    return UserMeResponse(
        user_id=user.id,
        email=user.email,
        display_name=user.display_name,
        bot_shield_verified=user.bot_shield_verified,
        subscription_tier=user.subscription_tier,
        subscription_active=user_has_active_subscription(user),
        subscription_expires_at=user.subscription_expires_at,
        has_profile=profile is not None,
        adult_verified=user.date_of_birth is not None,
        engagement_score=user.engagement_score,
        member_badge=user.member_badge,
    )
