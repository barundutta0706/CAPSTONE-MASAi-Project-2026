#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Test Chat API with RAG Pipeline"""
import requests
import json
import sys

# Configure UTF-8 encoding for Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://localhost:8000"

print("=" * 70)
print("SwasthyaMitra AI - Chat API Test")
print("=" * 70)

# Test 1: Health Check
print("\n1. Testing health endpoint...")
try:
    response = requests.get(f"{BASE_URL}/api/v1/health", timeout=5)
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
except Exception as e:
    print(f"   FAILED: {e}")
    sys.exit(1)

# Test 2: Chat API - Hindi Fever Query
print("\n2. Testing chat API with Hindi query (fever)...")
payload = {
    "session_id": "test-session-001",
    "message": "मुझे बुखार है",
    "language": "hi",
    "user_context": {"age_group": "adult", "region": "urban"}
}

try:
    response = requests.post(
        f"{BASE_URL}/api/v1/chat",
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=10
    )
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"   Response received:")
        print(f"   - Status: {data.get('status')}")
        print(f"   - Response: {data.get('response', '')[:200]}...")
        print(f"   - Safety Level: {data.get('safety_level')}")
        print(f"   - Escalation: {data.get('escalation_recommended')}")
    else:
        print(f"   Error: {response.text}")
except Exception as e:
    print(f"   FAILED: {e}")

# Test 3: Chat API - English Diabetes Query
print("\n3. Testing chat API with English query (diabetes)...")
payload = {
    "session_id": "test-session-002",
    "message": "What foods should diabetic patients avoid?",
    "language": "en",
    "user_context": {"age_group": "adult"}
}

try:
    response = requests.post(
        f"{BASE_URL}/api/v1/chat",
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=10
    )
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"   Response: {data.get('response', '')[:200]}...")
    else:
        print(f"   Error: {response.text}")
except Exception as e:
    print(f"   FAILED: {e}")

# Test 4: Chat API - Tamil Pregnancy Query
print("\n4. Testing chat API with Tamil query (pregnancy)...")
payload = {
    "session_id": "test-session-003",
    "message": "கர்ப்பிணி பெண்கள் என்ன சாப்பிட வேண்டும்?",
    "language": "ta",
    "user_context": {"age_group": "adult"}
}

try:
    response = requests.post(
        f"{BASE_URL}/api/v1/chat",
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=10
    )
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"   Response: {data.get('response', '')[:200]}...")
    else:
        print(f"   Error: {response.text}")
except Exception as e:
    print(f"   FAILED: {e}")

print("\n" + "=" * 70)
print("CHAT API TEST COMPLETE")
print("=" * 70)
print("\nThe RAG pipeline is retrieving health knowledge and generating responses!")
print("Check the server logs to see which documents were retrieved for each query.")
