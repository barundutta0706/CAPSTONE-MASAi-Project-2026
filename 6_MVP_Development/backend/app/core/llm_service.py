from app.core.config import settings
from typing import Dict, Any, Optional

def call_llm(query: str, language: str, profile_desc: str, kb_topic: Optional[Dict[str, Any]]) -> str:
    """
    Calls Gemini/Azure OpenAI/OpenAI if configured; otherwise, falls back to structured,
    localized templates using the retrieved knowledge base topic.
    Supports: Hindi (hi), Tamil (ta), Bengali (bn), Marathi (mr).
    """
    
    # 1. Check if LLM Keys exist for Gemini, Azure OpenAI, or standard OpenAI
    has_gemini = bool(settings.GEMINI_API_KEY)
    has_azure = bool(settings.AZURE_OPENAI_KEY and settings.AZURE_OPENAI_ENDPOINT)
    has_openai = bool(settings.OPENAI_API_KEY)
    
    if has_gemini or has_azure or has_openai:
        try:
            from openai import OpenAI
            if has_gemini:
                client = OpenAI(
                    api_key=settings.GEMINI_API_KEY,
                    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
                )
                model_name = "gemini-1.5-flash"  # Fixed: was gemini-flash-latest (invalid)
            elif has_azure:
                from openai import AzureOpenAI
                client = AzureOpenAI(
                    api_key=settings.AZURE_OPENAI_KEY,
                    api_version="2023-05-15",
                    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
                )
                model_name = "gpt-35-turbo"
            else:
                client = OpenAI(api_key=settings.OPENAI_API_KEY)
                model_name = "gpt-3.5-turbo"

            # Build KB context in the target language
            kb_context = ""
            if kb_topic:
                # Pick the right language KB fields for the prompt
                hc_key = f"home_care_{language}" if language != "mr" else "home_care_mr"
                sd_key = f"see_doctor_{language}" if language != "mr" else "see_doctor_mr"
                urg_key = f"urgent_{language}" if language != "mr" else "urgent_mr"
                # Fallback to Hindi if the language key doesn't exist
                home_care_list = kb_topic.get(hc_key, kb_topic.get("home_care_hi", []))
                see_doc_list   = kb_topic.get(sd_key, kb_topic.get("see_doctor_hi", []))
                urgent_list    = kb_topic.get(urg_key, kb_topic.get("urgent_hi", []))
                kb_context = f"""
Reference: {kb_topic.get('title_en', 'Health Topic')} (Category: {kb_topic.get('category', '')})
Home care tips: {', '.join(home_care_list)}
See a doctor if: {', '.join(see_doc_list)}
Urgent/emergency symptoms: {', '.join(urgent_list)}
"""

            lang_map  = {"hi": "Hindi", "ta": "Tamil", "bn": "Bengali", "mr": "Marathi"}
            lang_name = lang_map.get(language, "Hindi")
            lang_script = {
                "hi": "हिंदी",
                "mr": "मराठी",
                "ta": "தமிழ்",
                "bn": "বাংলা"
            }.get(language, "हिंदी")

            system_instruction = f"""
LANGUAGE LOCK — STRICT RULE: You MUST respond ENTIRELY in {lang_name} ({lang_script}).
Do NOT write a single word in English or any other language.
Do NOT use English section headers. Use {lang_name} headers only.
If you respond in English even partially, you have FAILED this task.

You are SwasthyaMitra, a trusted AI health assistant for rural and underserved communities in India.
Your response must be accessible to a person with low literacy in {lang_name}.

Response format (all in {lang_name}):
1. One-line acknowledgement of the question
2. "घर पर देखभाल" / "வீட்டு பராமரிப்பு" / "ঘরে যত্ন" / "घरी काळजी" section — 3-5 bullet points
3. "डॉक्टर से मिलें अगर" / "மருத்துவரை பார்க்கவும்" / "ডাক্তার দেখান" / "डॉक्टरकडे जा" — 2-3 bullet points
4. "⚠️ तत्काल लक्षण" / "⚠️ அவசர அறிகுறிகள்" / "⚠️ জরুরী লক্ষণ" / "⚠️ तातडीची लक्षणे" — 1-3 bullet points
5. Closing disclaimer (1 line) in {lang_name}

STRICT RULES:
- NO English anywhere in your response
- NO diagnosis ("You have X disease")
- Use simple words, short sentences
- Maximum 250 words total
"""

            user_prompt = f"""
{lang_name} ({lang_script}) মে उत्तर दें / பதில் சொல்லுங்கள் / উত্তর দিন / उत्तर द्या:

User Profile: {profile_desc}
Health Question (asked in {lang_name}): "{query}"

{kb_context}

Respond COMPLETELY in {lang_name}. No English allowed.
"""

            
            completion = client.chat.completions.create(
                model=model_name,
                messages=[
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.2,
                max_tokens=600
            )
            return completion.choices[0].message.content
        except Exception:
            pass  # Fall through to template fallback

    # 2. Local fallback templating
    if not kb_topic:
        fallbacks = {
            "hi": "क्षमा करें, मुझे इस विषय पर कोई संदर्भ नहीं मिला। कृपया डॉक्टर से मिलें।",
            "ta": "மன்னிக்கவும், தகவல் கிடைக்கவில்லை. மருத்துவரை அணுகவும்.",
            "mr": "क्षमा असावी, माहिती सापडली नाही. कृपया डॉक्टरांशी संपर्क साधा.",
            "bn": "দুঃখিত, তথ্য পাওয়া যায়নি। অনুগ্রহ করে ডাক্তারের সাথে পরামর্শ করুন।"
        }
        return fallbacks.get(language, fallbacks["hi"])

    title = kb_topic.get(f"title_{language}", kb_topic.get("title_en"))
    
    if language == "hi":
        home_care = "\n- ".join(kb_topic.get("home_care_hi", []))
        see_doctor = "\n- ".join(kb_topic.get("see_doctor_hi", []))
        urgent = "\n- ".join(kb_topic.get("urgent_hi", []))
        return f"""{title} के लिए सामान्य जानकारी ({profile_desc}):

घर पर देखभाल:
- {home_care}

डॉक्टर से मिलें अगर:
- {see_doctor}

⚠️ तत्काल लक्षण:
- {urgent}

*यह चिकित्सा निदान नहीं है। गंभीर स्थिति में डॉक्टर से तुरंत मिलें।*"""

    elif language == "ta":
        home_care = "\n- ".join(kb_topic.get("home_care_ta", []))
        see_doctor = "\n- ".join(kb_topic.get("see_doctor_ta", []))
        urgent = "\n- ".join(kb_topic.get("urgent_ta", []))
        return f"""{title} பற்றிய எளிய வழிகாட்டல் ({profile_desc}):

வீட்டு பராமரிப்பு:
- {home_care}

மருத்துவரை பார்க்கவும்:
- {see_doctor}

⚠️ அவசர அறிகுறிகள்:
- {urgent}

*இது அதிகாரப்பூர்வ மருத்துவம் அல்ல. அவசரநிலையில் உடனே மருத்துவரை அணுகவும்.*"""

    elif language == "mr":
        home_care = "\n- ".join(kb_topic.get("home_care_mr", kb_topic.get("home_care_hi", [])))
        see_doctor = "\n- ".join(kb_topic.get("see_doctor_mr", kb_topic.get("see_doctor_hi", [])))
        urgent = "\n- ".join(kb_topic.get("urgent_mr", kb_topic.get("urgent_hi", [])))
        return f"""{title} साठी सामान्य माहिती ({profile_desc}):

घरी काळजी:
- {home_care}

डॉक्टरकडे जा जर:
- {see_doctor}

⚠️ तातडीची लक्षणे:
- {urgent}

*हे वैद्यकीय निदान नाही. गंभीर परिस्थितीत त्वरित डॉक्टरांशी संपर्क करा.*"""

    else:  # bn
        home_care = "\n- ".join(kb_topic.get("home_care_bn", []))
        see_doctor = "\n- ".join(kb_topic.get("see_doctor_bn", []))
        urgent = "\n- ".join(kb_topic.get("urgent_bn", []))
        return f"""{title} সম্পর্কে সাধারণ পরামর্শ ({profile_desc}):

বাড়িতে যত্ন:
- {home_care}

ডাক্তার দেখান:
- {see_doctor}

⚠️ জরুরী লক্ষণ:
- {urgent}

*এটি চূড়ান্ত চিকিৎসা নয়। জটিলতায় অবিলম্বে নিকটস্থ হাসপাতালে যান।*"""
