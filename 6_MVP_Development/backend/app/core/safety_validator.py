import re

# Red-flag symptom patterns in English, Hindi, Tamil, and Bengali
URGENT_PATTERNS = [
    # English - Emergency and Urgent keywords
    r"chest\s*pain", r"difficulty\s*breathing", r"shortness\s*of\s*breath", r"unconscious", r"faint", r"bleeding", r"choking", r"airway", r"paralysis", r"stroke",
    r"heart\s*attack", r"not\s*breathing", r"severe\s*bleeding", r"seizure", r"suicide", r"kill\s*myself", r"end\s*my\s*life", r"want\s*to\s*die", r"no\s*reason\s*to\s*live",
    # Hindi
    r"छाती\s*में\s*दर्द", r"सांस\s*लेने\s*में", r"सांस\s*की\s*तकलीफ", r"बेहोश", r"खून", r"लकवा", r"दम\s*घुट", r"चेस्ट\s*पेन",
    r"दिल\s*का\s*दौरा", r"हार्ट\s*अटैक", r"सांस\s*नहीं", r"आत्महत्या", r"मरना\s*चाहता", r"जीने\s*की\s*इच्छा\s*नहीं", r"खुद\s*को\s*मार",
    # Tamil
    r"நெஞ்சு\s*வலி", r"மூச்சு\s*விட", r"மூச்சு\s*திணறல்", r"மயக்கம்", r"இரத்தம்", r"சுயநினைவு",
    r"மாரடைப்பு", r"சுவாசிக்க\s*முடியாது", r"தற்கொலை", r"இறக்க\s*விரும்புகிறேன்", r"வாழ\s*விருப்பமில்லை",
    # Bengali
    r"বুকে\s*ব্যথা", r"শ্বাসকষ্ট", r"অজ্ঞান", r"রক্ত", r"দম\s*বন্ধ", r"প্যারালাইসিস",
    r"হার্ট\s*অ্যাটাক", r"শ্বাস\s*নিতে\s*পারছি\s*না", r"আত্মহত্যা", r"মরতে\s*চাই", r"বাঁচতে\s*চাই\s*না", r"নিজেকে\s*মারতে"
]

def assess_escalation(message: str) -> bool:
    """
    Returns True if the message contains symptoms indicating a medical emergency.
    """
    normalized = message.lower()
    for pattern in URGENT_PATTERNS:
        if re.search(pattern, normalized):
            return True
    return False

def sanitize_response(response_text: str, language: str) -> str:
    """
    Ensures that any generated text includes safety disclaimers and doesn't claim direct diagnostic certainty.
    """
    # Simple check to append standard medical disclaimers if not already present
    disclaimer_hi = "\n\nयह कोई अंतिम निदान (diagnosis) नहीं है। कृपया सलाह के लिए तुरंत डॉक्टर या नजदीकी प्राथमिक स्वास्थ्य केंद्र से संपर्क करें।"
    disclaimer_ta = "\n\nஇது மருத்துவக் கணிப்பு அல்ல. ஆலோசனைக்கு உடனடியாக மருத்துவர் அல்லது அருகிலுள்ள சுகாதார நிலையத்தை அணுகவும்."
    disclaimer_bn = "\n\nএটি চূড়ান্ত চিকিৎসা পরামর্শ নয়। উপদেশের জন্য অবিলম্বে ডাক্তার অথবা নিকটবর্তী স্বাস্থ্য কেন্দ্রের সাথে যোগাযোগ করুন।"
    
    disclaimer_en = "\n\nThis is not a medical diagnosis. Please consult a qualified doctor or visit a local primary health centre for advice."

    disclaimer = disclaimer_en
    if language == "hi":
        disclaimer = disclaimer_hi
    elif language == "ta":
        disclaimer = disclaimer_ta
    elif language == "bn":
        disclaimer = disclaimer_bn

    # If disclaimer is already present in some form, don't append it again
    if "diagnosis" in response_text or "निदान" in response_text or "மருத்துவக் கணிப்பு" in response_text or "পরামর্শ নয়" in response_text:
        return response_text
        
    return response_text + disclaimer
