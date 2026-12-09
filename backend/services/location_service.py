import json
import math
import os
from datetime import datetime
from typing import Dict, Any, Optional, Tuple, List

LANDMARKS_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "landmarks.json")

def load_dataset() -> Dict[str, Any]:
    with open(LANDMARKS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance in meters between two lat/lon coordinates."""
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def is_point_in_polygon(lat: float, lon: float, polygon: List[List[float]]) -> bool:
    inside = False
    n = len(polygon)
    j = n - 1
    for i in range(n):
        xi, yi = polygon[i][0], polygon[i][1]
        xj, yj = polygon[j][0], polygon[j][1]

        intersect = ((yi > lon) != (yj > lon)) and (lat < (xj - xi) * (lon - yi) / (yj - yi) + xi)
        if intersect:
            inside = not inside
        j = i
    return inside

def match_location(latitude: float, longitude: float, accuracy: Optional[float] = None) -> Dict[str, Any]:
    dataset = load_dataset()
    campus = dataset["campus"]
    landmarks = dataset["landmarks"]

    nearest_landmark = None
    min_dist = float("inf")

    for lm in landmarks:
        dist = haversine_distance(latitude, longitude, lm["latitude"], lm["longitude"])
        if dist < min_dist:
            min_dist = dist
            nearest_landmark = lm

    # Check overall campus geofence
    center_dist = haversine_distance(
        latitude,
        longitude,
        campus["center"]["latitude"],
        campus["center"]["longitude"]
    )
    polygon = campus.get("boundary_polygon", [])
    in_poly = is_point_in_polygon(latitude, longitude, polygon) if polygon else False
    inside_geofence = in_poly or (center_dist <= campus.get("geofence_overall_radius_meters", 650))

    campus_zone = nearest_landmark["zone"] if nearest_landmark else ("SJCIT Campus Perimeter" if inside_geofence else "Outside Campus Area")

    return {
        "latitude": round(latitude, 6),
        "longitude": round(longitude, 6),
        "accuracy": round(accuracy) if accuracy else None,
        "nearest_landmark": nearest_landmark,
        "distance_meters": round(min_dist) if nearest_landmark else None,
        "inside_geofence": inside_geofence,
        "campus_zone": campus_zone,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "location_source": "backend_geofence_service"
    }
