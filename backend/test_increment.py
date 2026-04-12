#!/usr/bin/env python3
"""Test the full increment_bin flow"""

import os
from dotenv import load_dotenv
from routes.bins import increment_bin
from flask import Flask, request
from db import get_bins_collection, get_alerts_collection

# Load environment
load_dotenv()

# Create a minimal Flask app context
app = Flask(__name__)

# Test by simulating 4 increments
print("Testing bin increment flow...")
print("=" * 60)

for i in range(1, 5):
    with app.test_request_context(
        json={'category': 'plastic'}
    ):
        result = increment_bin()
        print(f"\nIncrement {i}:")
        print(f"  Bin count: {result['bins']['plastic']}")
        if result['alert']:
            print(f"  Alert sent: {result['alert']['sent']}")
            print(f"  Error: {result['alert']['error']}")
        else:
            print(f"  Alert: None (threshold not reached)")

# Check what's in the database
print("\n" + "=" * 60)
print("DATABASE CHECK:")
print("=" * 60)

alert = get_alerts_collection().find_one(sort=[('createdAt', -1)])
if alert:
    print(f"Alert found:")
    print(f"  Category: {alert.get('category')}")
    print(f"  Sent: {alert.get('sent')}")
    print(f"  Error: {alert.get('error')}")
    print(f"  Channel: {alert.get('channel')}")
else:
    print("No alerts in database")
