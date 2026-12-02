from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

def test_analytics():
    payload = {"leases": [
        {"unit_id": "u1", "rent": 1000, "occupied": True, "arrears": 50, "maintenance_cost": 10, "property_value": 100000},
        {"unit_id": "u2", "rent": 1200, "occupied": False, "arrears": 0, "maintenance_cost": 0, "property_value": 120000},
    ]}
    r = client.post("/analytics/property", json=payload)
    assert r.status_code == 200
    d = r.json()
    assert d["units"] == 2
    assert d["occupied_units"] == 1
    assert d["occupancy_rate"] == 50.0
    assert d["total_arrears"] == 50.0

def test_geo_search():
    payload = {
        "properties": [
            {"id": "p1", "latitude": 12.9716, "longitude": 77.5946, "price": 25000, "title": "A"},
            {"id": "p2", "latitude": 13.0, "longitude": 77.6, "price": 30000, "title": "B"},
        ],
        "center_lat": 12.9716,
        "center_lng": 77.5946,
        "radius_km": 5,
    }
    r = client.post("/geo/search", json=payload)
    assert r.status_code == 200
    assert r.json()["count"] >= 1

def test_analytics_empty():
    r = client.post("/analytics/property", json={"leases": []})
    assert r.status_code == 400