import re
from typing import List, Optional, Tuple, Dict, Any

DEFAULT_TRIGGER_PHRASES = [
    "help me",
    "i need help",
    "emergency",
    "sos",
    "i am in danger",
    "send emergency alert",
    "please help me",
    "save me",
    "medical emergency",
    "accident",
    "call an ambulance",
    "danger",
]

CATEGORY_KEYWORDS = {
    "Medical Emergency": ["medical", "ambulance", "doctor", "hospital", "chest pain", "heart", "bleeding", "unconscious", "fainted", "injury", "sick"],
    "Security Threat": ["danger", "stalking", "attack", "weapon", "knife", "gun", "threat", "harassment", "intruder", "violence", "assault"],
    "Accident": ["accident", "crash", "collision", "fire", "burn", "explosion", "shock", "fall", "fallen"],
    "Personal Safety": ["help me", "save me", "in danger", "trapped", "scared", "cannot move", "lost"],
    "General Emergency": ["sos", "emergency", "send emergency alert", "i need help", "urgent"]
}

def normalize_text(text: str) -> str:
    cleaned = re.sub(r"[^\w\s]", " ", text.lower())
    return re.sub(r"\s+", " ", cleaned).strip()

def detect_emergency(transcript: str, custom_phrases: Optional[List[str]] = None) -> Dict[str, Any]:
    norm = normalize_text(transcript)
    if not norm:
        return {
            "is_emergency": False,
            "matched_phrase": None,
            "emergency_type": "General Emergency",
            "confidence": 0.0,
            "normalized_transcript": ""
        }

    all_phrases = list(set(DEFAULT_TRIGGER_PHRASES + [normalize_text(p) for p in (custom_phrases or []) if p]))
    all_phrases.sort(key=lambda s: len(s), reverse=True)

    matched = None
    for phrase in all_phrases:
        if not phrase:
            continue
        pattern = r"(^|\s)" + re.escape(phrase) + r"(\s|$)"
        if re.search(pattern, norm, re.IGNORECASE):
            matched = phrase
            break

    if not matched:
        # Fallback check for single urgent tokens
        for token in ["sos", "emergency", "help"]:
            pattern = r"(^|\s)" + re.escape(token) + r"(\s|$)"
            if re.search(pattern, norm, re.IGNORECASE):
                matched = token
                break

    if not matched:
        return {
            "is_emergency": False,
            "matched_phrase": None,
            "emergency_type": "General Emergency",
            "confidence": 0.0,
            "normalized_transcript": norm
        }

    # Categorize
    best_type = "General Emergency"
    best_score = 0
    for cat, keywords in CATEGORY_KEYWORDS.items():
        score = sum(2 for kw in keywords if kw in norm)
        if score > best_score:
            best_score = score
            best_type = cat

    confidence = 0.95 if " " in matched else 0.85

    return {
        "is_emergency": True,
        "matched_phrase": matched,
        "emergency_type": best_type,
        "confidence": confidence,
        "normalized_transcript": norm
    }
