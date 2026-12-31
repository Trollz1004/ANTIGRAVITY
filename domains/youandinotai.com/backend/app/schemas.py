"""Pydantic schemas for request and response payloads."""

import re
import uuid
from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

# ── Auth ──


_SIGNUP_SOURCE_RE = re.compile(r"^[a-z0-9._:/-]{1,128}$")


def normalize_signup_source(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip().lower()
    if not cleaned or not _SIGNUP_SOURCE_RE.fullmatch(cleaned):
        return None
    return cleaned


class AuthRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=100)
    date_of_birth: date
    accepted_terms: Literal[True]
    accepted_cookie_policy: Literal[True]
    confirmed_over_18: Literal[True]
    # Optional referral code (the register route already reads it; the field
    # was missing from the schema, which made every registration raise).
    referral_code: str | None = Field(default=None, max_length=64)
    signup_source: str | None = Field(default=None)

    @field_validator("signup_source", mode="before")
    @classmethod
    def _validate_signup_source(cls, value: object) -> str | None:
        return normalize_signup_source(value)


class AuthLoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthBetaAccessRequest(BaseModel):
    code: str = Field(min_length=4, max_length=64)
    date_of_birth: date | None = None


class AuthTokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user_id: uuid.UUID


class AuthRefreshRequest(BaseModel):
    refresh_token: str


class AuthForgotPasswordRequest(BaseModel):
    email: EmailStr


class AuthForgotPasswordResponse(BaseModel):
    received: bool = True
    message: str = (
        "If an account exists for that email address, we sent a password reset link. "
        "It expires in 30 minutes."
    )


class AuthResetPasswordRequest(BaseModel):
    token: str = Field(min_length=32, max_length=256)
    new_password: str = Field(min_length=8, max_length=128)


class AuthResetPasswordResponse(BaseModel):
    reset: bool = True
    message: str = (
        "Your password has been updated. Please sign in with your new password."
    )


class GoogleLoginRequest(BaseModel):
    id_token: str
    date_of_birth: date | None = None
    referral_code: str | None = Field(default=None, max_length=64)
    signup_source: str | None = Field(default=None)

    @field_validator("signup_source", mode="before")
    @classmethod
    def _validate_signup_source(cls, value: object) -> str | None:
        return normalize_signup_source(value)


class UserMeResponse(BaseModel):
    user_id: uuid.UUID
    email: str
    display_name: str
    bot_shield_verified: bool
    subscription_tier: str | None
    subscription_active: bool
    subscription_expires_at: datetime | None = None
    has_profile: bool
    adult_verified: bool
    engagement_score: float
    member_badge: str | None
    model_config = ConfigDict(from_attributes=True)


# ── Profile ──


# The profile page joins four answers into the bio: 500 and 220 characters, two
# short choices, and their labels.
BIO_MAX = 1000


class ProfileUpdateRequest(BaseModel):
    bio: str | None = Field(None, max_length=BIO_MAX)
    age: int | None = Field(None, ge=18, le=120)
    date_of_birth: date | None = None
    gender: str | None = Field(None, max_length=50)
    looking_for: str | None = Field(None, max_length=50)
    location: str | None = Field(None, max_length=200)
    interests: list[str] = Field(default_factory=list, max_length=20)


class ProfilePatchRequest(BaseModel):
    """Partial update schema — only fields explicitly sent are applied.

    ``extra="forbid"`` ensures unknown fields are rejected with 422.
    ``model_fields_set`` tracks which fields were explicitly provided
    (distinguishing *absent* from *explicitly null*).
    """

    model_config = ConfigDict(extra="forbid")

    bio: str | None = None
    age: int | None = None
    date_of_birth: date | None = None
    gender: str | None = None
    looking_for: str | None = None
    location: str | None = None
    interests: list[str] | None = None


class ProfileResponse(BaseModel):
    user_id: uuid.UUID
    display_name: str
    bio: str | None
    age: int | None
    gender: str | None
    looking_for: str | None
    location: str | None
    photos: list[str]
    interests: list[str]
    verified: bool
    model_config = ConfigDict(from_attributes=True)


# ── Swipe / Match ──


class SwipeRequest(BaseModel):
    target_id: uuid.UUID
    direction: str = Field(pattern="^(like|pass)$")


class SwipeResponse(BaseModel):
    matched: bool
    match_id: uuid.UUID | None = None


class MatchResponse(BaseModel):
    match_id: uuid.UUID
    user_id: uuid.UUID
    display_name: str
    photos: list[str]
    matched_at: datetime
    last_message_at: datetime | None
    verified: bool = False
    subscription_active: bool = False
    breeze_bypass_enabled: bool = False
    model_config = ConfigDict(from_attributes=True)


class DiscoverProfileResponse(BaseModel):
    user_id: uuid.UUID
    display_name: str
    bio: str | None
    age: int | None
    photos: list[str]
    interests: list[str]
    location: str | None
    verified: bool = False
    subscription_active: bool = False
    engagement_score: float = 0.0
    member_badge: str | None = None
    model_config = ConfigDict(from_attributes=True)


class SafetyBlockRequest(BaseModel):
    reason: str | None = Field(None, max_length=500)


class SafetyBlockResponse(BaseModel):
    status: str
    blocked_user_id: uuid.UUID
    match_records_closed: int = 0


class SafetyBlockedUserResponse(BaseModel):
    blocked_user_id: uuid.UUID
    display_name: str
    reason: str | None = None
    created_at: datetime


class UserReportRequest(BaseModel):
    reason: str = Field(min_length=1, max_length=100)
    details: str | None = Field(None, max_length=1000)
    source: Literal["profile", "chat", "match", "board", "other"] = "profile"
    incidentDate: str | None = Field(None, max_length=20)
    urgency: Literal["low", "medium", "high"] | None = None
    context: dict[Annotated[str, Field(max_length=40)], bool] = Field(
        default_factory=dict, max_length=10
    )


class UserReportResponse(BaseModel):
    status: str
    report_id: uuid.UUID
    reported_user_id: uuid.UUID
    ticket_id: uuid.UUID | None = None


# ── Messages ──


class MessageSendRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class MessageResponse(BaseModel):
    id: uuid.UUID
    sender_id: uuid.UUID
    content: str
    read_at: datetime | None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ── Webhooks ──


class WebhookAckResponse(BaseModel):
    received: bool = True
    event_id: str
    processed: bool
    duplicate: bool = False


class WaitlistSignupRequest(BaseModel):
    email: EmailStr


class WaitlistSignupResponse(BaseModel):
    received: bool = True
    confirmation_sent: bool = True
    message: str = "Check your inbox for confirmation."


# ── Health ──


class HealthResponse(BaseModel):
    status: str
    db_connected: bool
    redis_connected: bool = False
    square_connected: bool
    square_signature_configured: bool
    wallet_rails_proven: bool
    wallet_rails_status: str
    payment_proof_labels: list[str] = Field(default_factory=list)
    user_count: int
    mail: Literal["on", "off"] = "off"
    # Last booking email pass: "ok", or why it did not send.
    bookingMail: str = "not run yet"
    # The same for the Telegram notice about each new booking.
    bookingTelegram: str = "not run yet"
    # Last safety alert pass, in the same form.
    safetyAlerts: str = "not run yet"
    # Public route: count and light only. Setting names go to the startup log.
    missingEnvCount: int = 0
    nodeLight: str = "green"
    model_config = ConfigDict(from_attributes=True)


# ── Boards ──


class PostCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=5000)


class PostResponse(BaseModel):
    id: uuid.UUID
    board_slug: str
    author_id: uuid.UUID
    author_name: str
    title: str
    body: str
    like_count: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class CommentCreateRequest(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class CommentResponse(BaseModel):
    id: uuid.UUID
    author_id: uuid.UUID
    author_name: str
    body: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class PostReportRequest(BaseModel):
    reason: str = Field(min_length=1, max_length=500)
    details: str | None = Field(None, max_length=1000)


# ── Events ──


class EventCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)
    location: str | None = Field(None, max_length=300)
    event_date: datetime
    max_attendees: int | None = Field(None, ge=1)
    category: str = "general"


class EventResponse(BaseModel):
    id: uuid.UUID
    organizer_id: uuid.UUID
    organizer_name: str
    title: str
    description: str
    location: str | None
    event_date: datetime
    max_attendees: int | None
    attendee_count: int
    category: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class EventRSVPResponse(BaseModel):
    id: uuid.UUID
    event_id: uuid.UUID
    user_id: uuid.UUID
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ── Volunteering ──

VOLUNTEER_CATEGORIES = [
    "general",
    "family",
    "elderly",
    "environment",
    "animals",
    "food_bank",
    "education",
    "healthcare",
    "disaster_relief",
    "community",
]


class VolunteerCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    organization: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)
    location: str | None = Field(None, max_length=300)
    category: str = "general"
    hours_estimate: float | None = Field(None, ge=0.5, le=100)
    event_date: datetime | None = None
    spots: int | None = Field(None, ge=1)


class VolunteerResponse(BaseModel):
    id: uuid.UUID
    created_by: uuid.UUID
    creator_name: str = ""
    title: str
    organization: str
    description: str
    location: str | None
    category: str = "general"
    hours_estimate: float | None = None
    event_date: datetime | None
    spots: int | None
    signup_count: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class VolunteerImpactResponse(BaseModel):
    """Aggregate volunteer activity shown on the volunteering hub dashboard."""

    total_opportunities: int
    total_signups: int
    total_hours_committed: float
    unique_organizations: int
    unique_volunteers: int
    category_breakdown: dict[str, int]  # category → signup count
    top_organizations: list[dict]  # [{name, signups, hours}]
    local_opportunities: int  # filtered by location if provided


class MySignupResponse(BaseModel):
    signup_id: uuid.UUID
    opportunity_id: uuid.UUID
    title: str
    organization: str
    location: str | None
    category: str
    hours_estimate: float | None
    event_date: datetime | None
    signed_up_at: datetime


# ── Privacy ──


class PrivacyProfileSummary(BaseModel):
    bio: str | None
    age: int | None
    gender: str | None
    looking_for: str | None
    location: str | None
    interests: list[str]
    verified: bool
    location_enabled: bool


class PrivacyRequestResponse(BaseModel):
    id: uuid.UUID
    action: str
    status: str
    created_at: datetime
    scheduled_for: datetime | None = None
    model_config = ConfigDict(from_attributes=True)


class PrivacyMyDataResponse(BaseModel):
    user_id: uuid.UUID
    email: str
    display_name: str
    created_at: datetime
    profile: PrivacyProfileSummary | None = None
    message_count: int
    match_count: int
    photos_count: int
    pending_requests: list[PrivacyRequestResponse]
    # The newest export request in any state: pending, ready, fetched, expired, failed.
    last_export: PrivacyRequestResponse | None = None


class PrivacyActionResponse(BaseModel):
    status: str
    action: str
    request_id: uuid.UUID
    scheduled_for: datetime | None = None


# ── Video Calls ──


class VideoCallResponse(BaseModel):
    id: uuid.UUID
    match_id: uuid.UUID
    initiator_id: uuid.UUID
    status: str
    duration_seconds: int | None = None
    started_at: datetime
    ended_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)


# ── Double Dates ──


class DoubleDateSquadRecommendation(BaseModel):
    match_id: uuid.UUID
    display_name: str
    photo_url: str | None
    engagement_score: float
    member_badge: str | None
    model_config = ConfigDict(from_attributes=True)


class DoubleDateParticipantResponse(BaseModel):
    user_id: uuid.UUID
    display_name: str
    photo_url: str | None = None
    model_config = ConfigDict(from_attributes=True)


class DoubleDateCoupleResponse(BaseModel):
    match_id: uuid.UUID
    members: list[DoubleDateParticipantResponse]


class DoubleDateSessionResponse(BaseModel):
    id: uuid.UUID
    match_a_id: uuid.UUID
    match_b_id: uuid.UUID
    status: str
    created_at: datetime
    accepted_match_ids: list[uuid.UUID] = Field(default_factory=list)
    couple_a: DoubleDateCoupleResponse | None = None
    couple_b: DoubleDateCoupleResponse | None = None
    model_config = ConfigDict(from_attributes=True)


class DoubleDateProposeRequest(BaseModel):
    match_a_id: uuid.UUID
    match_b_id: uuid.UUID


# ── Support ──


class SupportChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class SupportChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    transcript: list[SupportChatMessage] = Field(default_factory=list)
    force_ticket: bool = False


class SupportTranscriptItem(BaseModel):
    """A stored line. Safety reports also keep one written by the app."""

    role: str
    content: str


class SupportTicketResponse(BaseModel):
    id: uuid.UUID
    status: str
    category: str
    subject: str
    customer_email: str
    customer_message: str
    bot_response: str | None = None
    escalation_reason: str | None = None
    transcript: list[SupportTranscriptItem] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class SupportChatResponse(BaseModel):
    reply: str
    escalated: bool
    category: str
    preset_key: str | None = None
    ticket: SupportTicketResponse | None = None


# ── User Registration ──


class UserRegisterRequest(BaseModel):
    email: EmailStr
    display_name: str = Field(min_length=1, max_length=100)
    date_of_birth: date


class UserRegisterResponse(BaseModel):
    user_id: uuid.UUID
    session_token: str


# ── LoveBot ──


class LoveBotCompatibilityRequest(BaseModel):
    name1: str = Field(min_length=1, max_length=100)
    name2: str = Field(min_length=1, max_length=100)
    dob1: date | None = None
    dob2: date | None = None


class LoveBotCompatibilityResponse(BaseModel):
    score: int
    message: str


class LoveBotQuoteResponse(BaseModel):
    text: str
    author: str
    category: str


class LoveBotTipResponse(BaseModel):
    category: str
    tips: list[str]


class LoveBotGiftResponse(BaseModel):
    recipient: str
    ideas: list[str]
