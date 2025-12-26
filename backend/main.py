"""
AeroCoMe API Server
Main FastAPI application for uncertainty-aware perception and planning
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
import json
import time

from modules.perception import VGGTPerception
from modules.co_me import CoMeTokenMerger
from modules.planner import RiskAwarePlanner
from modules.energy_model import EnergyModel
from modules.dynamics import DynamicsModel
from modules.simulator import FlightSimulator

app = FastAPI(title="AeroCoMe API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize core modules
perception = VGGTPerception()
co_me = CoMeTokenMerger()
planner = RiskAwarePlanner()
energy_model = EnergyModel()
dynamics = DynamicsModel()
simulator = FlightSimulator()

# WebSocket connections
active_connections: List[WebSocket] = []


class PerceptionRequest(BaseModel):
    image_data: str  # Base64 encoded image
    platform_type: str = "drone"  # drone, ga, hale


class PlanningRequest(BaseModel):
    start: List[float]  # [x, y, z, t]
    goal: List[float]  # [x, y, z, t]
    uncertainty_map: Optional[Dict[str, Any]] = None
    platform_type: str = "drone"
    constraints: Optional[Dict[str, Any]] = None


class SimulationRequest(BaseModel):
    trajectory: List[List[float]]  # List of [x, y, z, t] waypoints
    platform_type: str = "drone"
    initial_state: Optional[Dict[str, Any]] = None


@app.get("/")
async def root():
    return {"message": "AeroCoMe API Server", "version": "1.0.0"}


@app.post("/api/perception/process")
async def process_perception(request: PerceptionRequest):
    """Process image through VGGT/MapAnything with Co-Me acceleration"""
    try:
        # Process through perception pipeline
        result = await perception.process_image(
            request.image_data,
            request.platform_type
        )
        
        # Apply Co-Me token merging
        co_me_result = co_me.process(
            result["tokens"],
            result["features"],
            result["geometry"]
        )
        
        return {
            "geometry": co_me_result["geometry"],
            "uncertainty_map": co_me_result["uncertainty_map"],
            "tokens_merged": co_me_result["tokens_merged"],
            "speedup": co_me_result["speedup"],
            "latency_ms": co_me_result["latency_ms"]
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.post("/api/planning/generate")
async def generate_plan(request: PlanningRequest):
    """Generate risk-aware 4D flight plan"""
    try:
        plan = planner.plan(
            start=request.start,
            goal=request.goal,
            uncertainty_map=request.uncertainty_map,
            platform_type=request.platform_type,
            constraints=request.constraints or {}
        )
        
        # Validate with energy and dynamics models
        energy_feasible = energy_model.check_feasibility(
            plan["waypoints"],
            request.platform_type
        )
        
        dynamics_feasible = dynamics.check_feasibility(
            plan["waypoints"],
            request.platform_type
        )
        
        return {
            "waypoints": plan["waypoints"],
            "risk_score": plan["risk_score"],
            "energy_cost": plan["energy_cost"],
            "time_cost": plan["time_cost"],
            "energy_feasible": energy_feasible["feasible"],
            "dynamics_feasible": dynamics_feasible["feasible"],
            "warnings": energy_feasible.get("warnings", []) + dynamics_feasible.get("warnings", [])
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.post("/api/simulation/run")
async def run_simulation(request: SimulationRequest):
    """Run 6-DOF flight simulation"""
    try:
        sim_result = simulator.simulate(
            trajectory=request.trajectory,
            platform_type=request.platform_type,
            initial_state=request.initial_state or {}
        )
        
        return {
            "states": sim_result["states"],
            "energy_consumed": sim_result["energy_consumed"],
            "violations": sim_result["violations"],
            "success": sim_result["success"]
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.get("/api/platforms")
async def get_platforms():
    """Get available platform configurations"""
    return {
        "platforms": [
            {
                "id": "drone",
                "name": "Delivery Drone",
                "max_altitude": 120,
                "max_speed": 20,
                "battery_capacity": 10000
            },
            {
                "id": "ga",
                "name": "General Aviation",
                "max_altitude": 3000,
                "max_speed": 150,
                "fuel_capacity": 50
            },
            {
                "id": "hale",
                "name": "High-Altitude UAV",
                "max_altitude": 20000,
                "max_speed": 100,
                "endurance": 24
            }
        ]
    }


@app.get("/api/performance/metrics")
async def get_performance_metrics():
    """Get edge performance metrics"""
    return {
        "fps": co_me.get_current_fps(),
        "latency_ms": co_me.get_avg_latency(),
        "tokens_processed": co_me.get_tokens_processed(),
        "speedup": co_me.get_speedup(),
        "power_draw_w": 15.5,  # Simulated
        "gpu_utilization": 0.72  # Simulated
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket for real-time updates"""
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            # Send periodic updates
            await websocket.send_json({
                "type": "metrics",
                "data": await get_performance_metrics()
            })
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        active_connections.remove(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

