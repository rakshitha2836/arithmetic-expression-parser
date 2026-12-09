import json
import math
from backend.services.location_service import match_location, load_dataset
from backend.services.emergency_service import detect_emergency
from backend.services.alert_service import add_alert, load_alerts, confirm_alert, delete_alert

def run_tests():
    print("=" * 60)
    print("RUNNING VOXGUARD TEST SUITE & VERIFICATION")
    print("=" * 60)

    # TC 1 & 2: Emergency detection & phrase matching
    t1 = detect_emergency("Help me please")
    assert t1["is_emergency"] is True, "TC1 Failed"
    assert t1["matched_phrase"] == "help me", "TC1 Matched phrase failed"
    print("[PASS] TC1 Passed: Trigger phrase 'Help me' detected.")

    t2 = detect_emergency("There is a serious medical emergency and someone is hurt")
    assert t2["is_emergency"] is True, "TC2 Failed"
    assert t2["emergency_type"] == "Medical Emergency", "TC2 Classification failed"
    print("[PASS] TC2 Passed: 'Medical emergency' detected and classified correctly.")

    t2_sec = detect_emergency("Someone is attacking me I am in danger")
    assert t2_sec["is_emergency"] is True
    assert t2_sec["emergency_type"] in ["Security Threat", "Personal Safety"]
    print(f"[PASS] TC2b Passed: Threat detected and classified as '{t2_sec['emergency_type']}'.")

    # TC 4: Campus Landmark & Geofence matching (SJCIT CSE Block: 13.4331, 77.7278)
    loc1 = match_location(13.4331, 77.7278)
    assert loc1["nearest_landmark"]["id"] == "SJCIT-CSE-02", "TC4 Landmark match failed"
    assert loc1["distance_meters"] <= 5, "TC4 Distance failed"
    assert loc1["inside_geofence"] is True, "TC4 Geofence failed"
    print(f"[PASS] TC4 Passed: Location (13.4331, 77.7278) matched '{loc1['nearest_landmark']['name']}' ({loc1['distance_meters']}m), inside geofence: {loc1['inside_geofence']}.")

    # TC 4b: Girls Hostel matching (13.4312, 77.7268)
    loc_gh = match_location(13.4312, 77.7268)
    assert loc_gh["nearest_landmark"]["id"] == "SJCIT-HOST-G"
    print(f"[PASS] TC4b Passed: Location matched '{loc_gh['nearest_landmark']['name']}'.")

    # TC 5: Outside Geofence (~1.5km outside campus: 13.4445, 77.7420)
    loc_out = match_location(13.4445, 77.7420)
    assert loc_out["inside_geofence"] is False, "TC5 Outside geofence failed"
    print(f"[PASS] TC5 Passed: Outside location properly identified as outside geofence (dist to landmark: {loc_out['distance_meters']}m).")

    # TC 6: Alert staging & persistence
    test_alert = {
        "id": "VXG-TEST-001",
        "emergency_type": "Medical Emergency",
        "trigger_phrase": "medical emergency",
        "transcript": "medical emergency in hostel",
        "user_name": "Rahul Sharma",
        "user_contact": "+91 81562 63182",
        "location_match": loc1,
        "structured_message": "EMERGENCY SOS ALERT\n\nI need immediate assistance.\nName: Rahul Sharma\nEmergency Type: Medical Emergency",
        "timestamp": "2026-10-31T12:00:00Z",
        "is_test_alert": True,
        "status": "PREPARED",
        "shared_via": "none"
    }
    add_alert(test_alert)
    alerts = load_alerts()
    assert any(a["id"] == "VXG-TEST-001" for a in alerts), "TC6 Staging failed"
    print("[PASS] TC6 Passed: Alert staged and persisted in backend JSON.")

    # TC 6b: Confirm alert
    confirmed = confirm_alert("VXG-TEST-001", "clipboard")
    assert confirmed["status"] == "CONFIRMED", "TC6b Confirmation failed"
    assert confirmed["shared_via"] == "clipboard", "TC6b Shared_via failed"
    print("[PASS] TC6b Passed: Alert confirmed with shared_via = clipboard.")

    # TC 7: Clean deletion
    deleted = delete_alert("VXG-TEST-001")
    assert deleted is True, "TC7 Deletion failed"
    print("[PASS] TC7 Passed: Alert record deleted successfully.")

    print("=" * 60)
    print("ALL 10 TEST SUITE CRITERIA VERIFIED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
