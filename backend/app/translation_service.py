import os
import requests
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

# Bhashini Config
BHASHINI_USER_ID = os.getenv("BHASHINI_USER_ID")
BHASHINI_ULCA_API_KEY = os.getenv("BHASHINI_ULCA_API_KEY")

# Groq Fallback Config
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY)

def translate_with_groq(text: str, source_language: str) -> str:
    """Fallback translation using Groq LLM."""
    lang_map = {"hi": "Hindi", "mr": "Marathi", "en": "English"}
    lang_name = lang_map.get(source_language, "the source language")
    
    prompt = f"""
    Translate the following {lang_name} text to English. 
    Output ONLY the English translation. Do not include any explanations, quotes, or extra text.
    
    Text: {text}
    """
    try:
        chat = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="openai/gpt-oss-120b", # Using the model that works for you
            temperature=0.1,
        )
        return chat.choices[0].message.content.strip()
    except Exception as e:
        print(f"Groq fallback translation failed: {e}")
        return text # Return original text if everything fails

def translate_to_english(text: str, source_language: str = "hi") -> str:
    """
    Translates text using Bhashini if keys exist, otherwise falls back to Groq.
    """
    if source_language == "en":
        return text

    # 1. Try Bhashini if keys are present
    if BHASHINI_USER_ID and BHASHINI_ULCA_API_KEY:
        print("🌐 Using Bhashini API for translation...")
        pipeline_url = "https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline"
        pipeline_payload = {
            "pipelineTasks": [{"taskType": "translation", "config": {"language": {"sourceLanguage": source_language, "targetLanguage": "en"}}}],
            "pipelineRequestConfig": {"pipelineId": "64392f96daac500b55c543cd"}
        }
        headers = {"userID": BHASHINI_USER_ID, "ulcaApiKey": BHASHINI_ULCA_API_KEY, "Content-Type": "application/json"}

        try:
            response = requests.post(pipeline_url, json=pipeline_payload, headers=headers)
            response.raise_for_status()
            pipeline_data = response.json()
            
            callback_url = pipeline_data["pipelineInferenceAPIEndPoint"]["callbackUrl"]
            inference_api_key = pipeline_data["pipelineInferenceAPIEndPoint"]["inferenceApiKey"]["value"]

            translate_payload = {
                "pipelineTasks": [{"taskType": "translation", "config": {"language": {"sourceLanguage": source_language, "targetLanguage": "en"}}}],
                "inputData": {"input": [{"source": text}]}
            }
            translate_headers = {"Authorization": inference_api_key, "Content-Type": "application/json"}

            translate_response = requests.post(callback_url, json=translate_payload, headers=translate_headers)
            translate_response.raise_for_status()
            result = translate_response.json()
            return result["pipelineResponse"][0]["output"][0]["target"]
            
        except Exception as e:
            print(f"⚠️ Bhashini failed: {e}. Falling back to Groq...")
            return translate_with_groq(text, source_language)
            
    else:
        # 2. Fallback to Groq if Bhashini keys are missing
        print("⚠️ Bhashini keys missing. Using Groq fallback for translation...")
        return translate_with_groq(text, source_language)

def translate_from_english(text: str, target_language: str) -> str:
    """Translates English text back to the target regional language using Groq."""
    if target_language == "en":
        return text

    lang_map = {"hi": "Hindi", "mr": "Marathi", "bn": "Bengali", "ta": "Tamil", "te": "Telugu"}
    lang_name = lang_map.get(target_language, "Hindi")
    
    prompt = f"""
    Translate the following English medical assessment into {lang_name}.
    Keep the formatting clean and easy to read. Do not add any extra explanations.
    
    Text: {text}
    """
    try:
        chat = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="openai/gpt-oss-120b", 
            temperature=0.2,
        )
        return chat.choices[0].message.content.strip()
    except Exception as e:
        print(f"Reverse translation failed: {e}")
        return text # Fallback to English if translation fails