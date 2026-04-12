#!/usr/bin/env python3
"""Test script to debug email sending issues"""

import os
import sys
from dotenv import load_dotenv
from routes.bins import _send_full_bin_email

# Load environment variables
load_dotenv()

# Show what we loaded
print("=" * 60)
print("EMAIL CONFIGURATION DEBUG")
print("=" * 60)

host = os.getenv("SMTP_HOST", "")
port = int(os.getenv("SMTP_PORT", "587"))
user = os.getenv("SMTP_USER", "")
password = os.getenv("SMTP_PASS", "")
from_email = os.getenv("SMTP_FROM", user)
to_email = os.getenv("VENDOR_EMAIL", "")

print(f"SMTP_HOST: {host}")
print(f"SMTP_PORT: {port}")
print(f"SMTP_USER: {user}")
print(f"SMTP_PASS: {'*' * len(password) if password else 'NOT SET'}")
print(f"SMTP_FROM: {from_email}")
print(f"VENDOR_EMAIL: {to_email}")
print(f"SMTP_STARTTLS: {os.getenv('SMTP_STARTTLS', 'true')}")

print("\n" + "=" * 60)
print("TESTING EMAIL SEND")
print("=" * 60)

# Test the email function
success, error = _send_full_bin_email(category="plastic", count=2)

if success:
    print("✓ EMAIL SENT SUCCESSFULLY!")
else:
    print(f"✗ EMAIL FAILED: {error}")
