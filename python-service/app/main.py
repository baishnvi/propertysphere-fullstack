from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
import math

app = FastAPI(title="PropertySphere Python Service", version="1.0.0")

@app.get("/health")
def health():
    return {"status": "ok", "service": "propertysphere-python"}

# ---- Analytics ----
class LeaseInput(BaseModel):
    unit_id: str
    rent: float = Field(gt=0)
    occupied: bool = True
    monthly_rent_collected: float = 0
    arrears: float = 0
    maintenance_cost: float = 0
    property_value: Optional[float] = None

class AnalyticsRequest(BaseModel):
    leases: List[LeaseInput]

class AnalyticsResponse(BaseModel):
    occupancy_rate: float
    rental_yield: Optional[float]
    total_arrears: float
    total_maintenance_cost: float
    units: int
    occupied_units: int

@app.post("/analytics/property", response_model=AnalyticsResponse)
def property_analytics(req: AnalyticsRequest):
    if not req.leases:
        raise HTTPException(400, "leases list cannot be empty")
    total = len(req.leases)
    occupied = sum(1 for l in req.leases if l.occupied)
    occupancy_rate = round(occupied / total * 100, 2)
    total_arrears = round(sum(l.arrears for l in req.leases), 2)
    total_maint = round(sum(l.maintenance_cost for l in req.leases), 2)
    total_value = sum(l.property_value for l in req.leases if l.property_value)
    annual_rent = sum(l.rent for l in req.leases if l.occupied) * 12
    rental_yield = round(annual_rent / total_value * 100, 2) if total_value > 0 else None
    return AnalyticsResponse(
        occupancy_rate=occupancy_rate,
        rental_yield=rental_yield,
        total_arrears=total_arrears,
        total_maintenance_cost=total_maint,
        units=total,
        occupied_units=occupied,
    )

# ---- Geospatial search ----
class PropertyGeo(BaseModel):
    id: str
    latitude: float
    longitude: float
    price: float
    title: Optional[str] = None

class GeoSearchRequest(BaseModel):
    properties: List[PropertyGeo]
    center_lat: float
    center_lng: float
    radius_km: float = Field(gt=0)
    min_price: Optional[float] = None
    max_price: Optional[float] = None

def haversine(lat1, lng1, lat2, lng2):
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lng2 - lng1)
    a = math.sin(dphi/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dlmb/2)**2
    return 2 * R * math.asin(math.sqrt(a))

@app.post("/geo/search")
def geo_search(req: GeoSearchRequest):
    results = []
    for p in req.properties:
        dist = haversine(req.center_lat, req.center_lng, p.latitude, p.longitude)
        if dist <= req.radius_km:
            if req.min_price is not None and p.price < req.min_price: continue
            if req.max_price is not None and p.price > req.max_price: continue
            results.append({"id": p.id, "title": p.title, "price": p.price, "distance_km": round(dist, 2), "latitude": p.latitude, "longitude": p.longitude})
    results.sort(key=lambda x: x["distance_km"])
    return {"count": len(results), "results": results}

@app.post("/geo/distance")
def distance(lat1: float, lng1: float, lat2: float, lng2: float):
    return {"distance_km": round(haversine(lat1, lng1, lat2, lng2), 2)}