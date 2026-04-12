from datetime import datetime
import os
import smtplib
from email.message import EmailMessage
from flask import Blueprint, request
from db import get_alerts_collection, get_bins_collection


bins_bp = Blueprint("bins", __name__)

CATEGORY_KEYS = ["paper", "metal", "plastic", "other"]
BIN_THRESHOLD = 2


def _send_full_bin_email(category: str, count: int):
    """
    Sends email notification when a bin becomes full.
    Requires SMTP_* env vars. If missing, we just skip sending.
    """
    host = os.getenv("SMTP_HOST", "")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASS", "")
    from_email = os.getenv("SMTP_FROM", user)
    to_email = os.getenv("VENDOR_EMAIL", "")

    missing = []
    if not host:
        missing.append("SMTP_HOST")
    if not from_email:
        missing.append("SMTP_FROM")
    if not to_email:
        missing.append("VENDOR_EMAIL")
    if missing:
        return False, f"SMTP not configured (missing: {', '.join(missing)})"

    msg = EmailMessage()
    msg["Subject"] = f"EcoBin Alert: {category.capitalize()} bin FULL"
    msg["From"] = from_email
    msg["To"] = to_email
    msg.set_content(
        "\n".join(
            [
                "EcoBin detected a full bin.",
                f"Category: {category}",
                f"Count: {count}/{BIN_THRESHOLD}",
                "",
                "Action: Please schedule pickup/service.",
            ]
        )
    )

    try:
        with smtplib.SMTP(host, port, timeout=20) as server:
            server.ehlo()
            if os.getenv("SMTP_STARTTLS", "true").lower() in ("1", "true", "yes"):
                server.starttls()
            if user and password:
                server.login(user, password)
            server.send_message(msg)
        return True, None
    except Exception as e:
        return False, f"{type(e).__name__}: {e}"


def _default_bins():
    return {key: 0 for key in CATEGORY_KEYS}


def _get_or_create_bins():
    collection = get_bins_collection()
    doc = collection.find_one({"name": "primary"})
    if not doc:
        doc = {"name": "primary", "bins": _default_bins()}
        collection.insert_one(doc)
    return doc


@bins_bp.get("/bins")
def get_bins():
    doc = _get_or_create_bins()
    return {"bins": doc["bins"], "threshold": BIN_THRESHOLD}


@bins_bp.post("/bins/reset")
def reset_bins():
    collection = get_bins_collection()
    _get_or_create_bins()
    bins = _default_bins()
    collection.update_one({"name": "primary"}, {"$set": {"bins": bins}})
    return {"bins": bins, "threshold": BIN_THRESHOLD, "reset": True}


@bins_bp.post("/bins/update")
def increment_bin():
    data = request.get_json(silent=True) or {}
    category = (data.get("category") or "other").lower()
    if category not in CATEGORY_KEYS:
        category = "other"

    collection = get_bins_collection()
    doc = _get_or_create_bins()
    bins = doc["bins"]
    bins[category] = int(bins.get(category, 0)) + 1
    collection.update_one({"name": "primary"}, {"$set": {"bins": bins}})

    alert = None
    # Trigger vendor notification only once when threshold is reached.
    if bins[category] == BIN_THRESHOLD:
        sent, err = _send_full_bin_email(category=category, count=bins[category])
        alert = {
            "category": category,
            "message": f"{category.capitalize()} bin is full. Notify vendor.",
            "createdAt": datetime.utcnow(),
            "channel": "email",
            "sent": sent,
            "error": err,
        }
        # IMPORTANT: insert_one mutates dict by adding `_id` (ObjectId), which breaks JSON responses.
        get_alerts_collection().insert_one({**alert})
        if not sent:
            print(f"Email notification skipped/failed: {err}")

    if alert:
        alert = {**alert, "createdAt": alert["createdAt"].isoformat()}
    return {"bins": bins, "threshold": BIN_THRESHOLD, "alert": alert}
