import json
import os
from typing import List, Dict, Any, Optional

ALERTS_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "alerts.json")

def load_alerts() -> List[Dict[str, Any]]:
    if not os.path.exists(ALERTS_PATH):
        return []
    try:
        with open(ALERTS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def save_alerts(alerts: List[Dict[str, Any]]) -> None:
    os.makedirs(os.path.dirname(ALERTS_PATH), exist_ok=True)
    with open(ALERTS_PATH, "w", encoding="utf-8") as f:
        json.dump(alerts, f, indent=2)

def add_alert(alert_data: Dict[str, Any]) -> Dict[str, Any]:
    alerts = load_alerts()
    # Replace if exists or prepend
    alerts = [a for a in alerts if a.get("id") != alert_data.get("id")]
    alerts.insert(0, alert_data)
    save_alerts(alerts)
    return alert_data

def get_alert_by_id(alert_id: str) -> Optional[Dict[str, Any]]:
    alerts = load_alerts()
    for a in alerts:
        if a.get("id") == alert_id:
            return a
    return None

def confirm_alert(alert_id: str, shared_via: str) -> Optional[Dict[str, Any]]:
    alerts = load_alerts()
    for a in alerts:
        if a.get("id") == alert_id:
            a["status"] = "CONFIRMED"
            a["shared_via"] = shared_via
            save_alerts(alerts)
            return a
    return None

def delete_alert(alert_id: str) -> bool:
    alerts = load_alerts()
    initial_len = len(alerts)
    alerts = [a for a in alerts if a.get("id") != alert_id]
    if len(alerts) < initial_len:
        save_alerts(alerts)
        return True
    return False
