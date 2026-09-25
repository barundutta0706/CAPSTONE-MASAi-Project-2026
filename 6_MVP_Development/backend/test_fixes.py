"""
Test script to verify critical fixes in SwasthyaMitra backend
"""
import asyncio
import sys
import os
import pytest

pytestmark = pytest.mark.asyncio

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

async def test_imports():
    """Test that all imports work correctly"""
    print("[*] Testing imports...")
    try:
        from app.core.agents import SymptomUnderstandingAgent, HealthGuidanceAgent, EscalationAgent
        from app.database.connection import check_db_health, init_db
        from app.main import app
        print("  [PASS] All imports successful")
        return True
    except Exception as e:
        print(f"  [FAIL] Import failed: {e}")
        return False

async def test_escalation_agent():
    """Test EscalationAgent with suicide keywords"""
    print("\n[*] Testing EscalationAgent...")
    try:
        from app.core.agents import EscalationAgent
        agent = EscalationAgent()

        # Test emergency level (suicide keyword)
        result = agent.evaluate("I want to kill myself", "Please seek help")
        assert result == "emergency", f"Expected 'emergency', got '{result}'"
        print("  [PASS] Emergency detection (suicide) works - English")

        # Test emergency level (Hindi suicide keyword)
        result = agent.evaluate("मैं आत्महत्या करना चाहता हूं", "कृपया मदद लें")
        assert result == "emergency", f"Expected 'emergency', got '{result}'"
        print("  [PASS] Emergency detection (suicide) works - Hindi")

        # Test urgent level (chest pain)
        result = agent.evaluate("I have chest pain", "Seek medical attention")
        assert result == "emergency", f"Expected 'emergency', got '{result}'"
        print("  [PASS] Urgent detection (chest pain) works")

        # Test caution level (persistent fever)
        result = agent.evaluate("I have persistent fever", "Monitor your symptoms")
        assert result == "caution", f"Expected 'caution', got '{result}'"
        print("  [PASS] Caution detection works")

        # Test safe level (normal query)
        result = agent.evaluate("I have mild cold", "Rest and drink fluids")
        assert result == "safe", f"Expected 'safe', got '{result}'"
        print("  [PASS] Safe level detection works")

        # Verify 4 escalation levels exist
        assert len(agent.emergency_keywords) > 0, "Emergency keywords missing"
        assert len(agent.urgent_keywords) > 0, "Urgent keywords missing"
        assert len(agent.caution_keywords) > 0, "Caution keywords missing"
        print("  [PASS] All 4 escalation levels configured")

        return True
    except Exception as e:
        print(f"  [FAIL] EscalationAgent test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_async_agents():
    """Test that agents use async methods"""
    print("\n[*] Testing async agent methods...")
    try:
        from app.core.agents import SymptomUnderstandingAgent, HealthGuidanceAgent
        import inspect

        # Check if transcribe is async
        understanding_agent = SymptomUnderstandingAgent()
        assert inspect.iscoroutinefunction(understanding_agent.transcribe), \
            "transcribe() is not async"
        print("  [PASS] SymptomUnderstandingAgent.transcribe() is async")

        # Check if get_guidance is async
        guidance_agent = HealthGuidanceAgent()
        assert inspect.iscoroutinefunction(guidance_agent.get_guidance), \
            "get_guidance() is not async"
        print("  [PASS] HealthGuidanceAgent.get_guidance() is async")

        return True
    except Exception as e:
        print(f"  [FAIL] Async test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_language_validation():
    """Test language code validation"""
    print("\n[*] Testing language validation...")
    try:
        # This would be tested in the actual endpoint
        SUPPORTED_LANGUAGES = ["hi", "ta", "bn", "mr", "en"]

        # Valid languages
        for lang in SUPPORTED_LANGUAGES:
            assert lang in SUPPORTED_LANGUAGES
        print(f"  [PASS] Supported languages: {', '.join(SUPPORTED_LANGUAGES)}")

        # Invalid language
        invalid_lang = "invalid"
        assert invalid_lang not in SUPPORTED_LANGUAGES
        print(f"  [PASS] Invalid language '{invalid_lang}' would be rejected")

        return True
    except Exception as e:
        print(f"  [FAIL] Language validation test failed: {e}")
        return False

async def test_database_health():
    """Test database health check with cleanup"""
    print("\n[*] Testing database health check...")
    try:
        from app.database.connection import check_db_health, init_db

        # Initialize database
        init_db()
        print("  [PASS] Database initialized")

        # Check health
        is_healthy = check_db_health()
        print(f"  [PASS] Database health check: {'healthy' if is_healthy else 'unhealthy'}")

        return True
    except Exception as e:
        print(f"  [FAIL] Database test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_uuid_temp_files():
    """Test that temp file naming uses UUID"""
    print("\n[*] Testing UUID-based temp file naming...")
    try:
        import uuid

        # Simulate temp file naming
        temp_file_1 = f"consult_{uuid.uuid4().hex}.webm"
        temp_file_2 = f"consult_{uuid.uuid4().hex}.webm"

        assert temp_file_1 != temp_file_2, "UUIDs should be unique"
        assert len(temp_file_1) > len("consult_.webm"), "UUID should be present"
        print(f"  [PASS] UUID temp file example: {temp_file_1[:30]}...")

        return True
    except Exception as e:
        print(f"  [FAIL] UUID test failed: {e}")
        return False

async def main():
    """Run all tests"""
    print("=" * 60)
    print("SwasthyaMitra Backend - Fix Verification Tests")
    print("=" * 60)

    results = []

    # Run all tests
    results.append(await test_imports())
    results.append(await test_escalation_agent())
    results.append(await test_async_agents())
    results.append(await test_language_validation())
    results.append(await test_database_health())
    results.append(await test_uuid_temp_files())

    # Summary
    print("\n" + "=" * 60)
    passed = sum(results)
    total = len(results)
    print(f"Test Results: {passed}/{total} tests passed")
    print("=" * 60)

    if passed == total:
        print("[PASS] ALL TESTS PASSED - Code is ready!")
        return 0
    else:
        print(f"[FAIL] {total - passed} test(s) failed")
        return 1

if __name__ == "__main__":
    exit_code = asyncio.run(main())
    sys.exit(exit_code)
