import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def translate_to_english(text: str, source_language: str) -> str:
    """Translates regional text to English for the AI to understand."""
    if source_language == "en":
        return text

    prompt = f"Translate the following {source_language} medical text to English. Output ONLY the English translation, nothing else:\n\n{text}"
    
    try:
        chat = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="openai/gpt-oss-120b",
            temperature=0.1,
        )
        return chat.choices[0].message.content.strip()
    except Exception as e:
        print(f"Translation to English failed: {e}")
        return text

def translate_from_english(text: str, target_language: str) -> str:
    """Translates the AI's English report back to the user's language."""
    if target_language == "en":
        return text

    lang_map = {"hi": "Hindi", "mr": "Marathi", "bn": "Bengali", "ta": "Tamil", "te": "Telugu"}
    lang_name = lang_map.get(target_language, "Hindi")

    prompt = f"Translate the following English medical report into {lang_name}. Keep all formatting and bullet points. Output ONLY the translated text:\n\n{text}"
    
    try:
        chat = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="openai/gpt-oss-120b",
            temperature=0.2,
        )
        return chat.choices[0].message.content.strip()
    except Exception as e:
        print(f"Translation from English failed: {e}")
        return text