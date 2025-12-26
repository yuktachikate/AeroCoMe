<<<<<<< HEAD
# AeroCoMe: Uncertainty-Aware ViT Acceleration for Risk-Aware 4D Perception & Planning

A unified, uncertainty-aware perception and planning framework for aerial vehicles — from delivery drones to high-altitude surveillance platforms.

## Overview

AeroCoMe combines:
- **Co-Me** (uncertainty-aware ViT acceleration)
- **VGGT/MapAnything** (large-scale 3D geometric transformers)
- **NVIDIA Thor** (edge robotics compute simulation)
- **Risk-aware graph planners**
- **Energy & dynamics models**
- **6-DOF simulation**

The key innovation: **Turn perception uncertainty into a first-class safety signal** that dynamically shapes flight planning, energy usage, and control behavior.

## Architecture

```
┌─────────────────────────────────────────┐
│ CAMERA / SENSOR INPUT                   │
└─────────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────────────┐
│ VGGT / MAPANYTHING (3D PERCEPTION TRANSFORMER)            │
└─────────────────────────────────────────────────────────────┘
│
▼
┌───────────────────────────────────────────────────────────────┐
│ Co-Me: Uncertainty-Aware Token Merging Module               │
│ - Predicts token confidence                                 │
│ - Merges low-confidence tokens for speed                    │
│ - Outputs 3D geometry + uncertainty map                     │
└───────────────────────────────────────────────────────────────┘
│
▼
┌────────────────────────────────┐
│ 4D Risk-Aware Graph Planner    │
│ - Risk scoring                 │
│ - Uncertainty-aware costs      │
│ - Energy & dynamics filtering  │
└────────────────────────────────┘
│
▼
┌───────────────────────────┐
│ SAFE FLIGHT TRAJECTORY   │
└───────────────────────────┘
```

## Technology Stack

### Backend
- **Python 3.9+** with FastAPI
- **PyTorch** for ML models (ViT, transformers)
- **NetworkX** for graph-based planning
- **NumPy/SciPy** for numerical computations

### Frontend
- **Next.js 14** (React framework)
- **Three.js** with React Three Fiber for 3D visualization
- **Tailwind CSS** for styling
- **TypeScript** for type safety

## Setup Instructions

### Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
python -m uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Features

### ✅ 1. Uncertainty-Aware 3D Perception
- Runs VGGT/MapAnything on edge hardware, accelerated by Co-Me
- Produces real-time 3D geometry and token-wise confidence maps
- Low-confidence areas trigger higher safety guardbands

### ✅ 2. Risk-Aware Flight Planning (4D)
- Graph-based planner optimizing Risk × Energy × Time × Uncertainty
- Adjusts routes when perception uncertainty spikes
- Supports multiple platforms (drone, GA, HALE UAV)

### ✅ 3. Dynamics & Energy Feasibility
- 6-DOF dynamic simulations validate maneuverability
- Energy feasibility tested under wind, payload, battery constraints
- Ensures control-aware safe trajectories

### ✅ 4. Edge-Ready Real-Time Execution
- Designed for NVIDIA Thor / Jetson AGX simulation
- Co-Me provides up to 11.3× speedups on ViT inference
- Real-time performance monitoring dashboard

### ✅ 5. Multi-Platform Support
- **Delivery Drones**: Urban, last-mile operations
- **General Aviation**: VFR routes and preflight planning
- **High-Altitude UAVs**: Surveillance and long-endurance missions

## API Endpoints

### Perception
- `POST /api/perception/process` - Process image through VGGT with Co-Me

### Planning
- `POST /api/planning/generate` - Generate risk-aware 4D flight plan

### Simulation
- `POST /api/simulation/run` - Run 6-DOF flight simulation

### Performance
- `GET /api/performance/metrics` - Get edge performance metrics
- `GET /api/platforms` - Get available platform configurations

### WebSocket
- `WS /ws` - Real-time performance updates

## Usage Examples

### Process an Image for 3D Perception

```python
import requests
import base64

with open("image.jpg", "rb") as f:
    image_data = base64.b64encode(f.read()).decode()

response = requests.post("http://localhost:8000/api/perception/process", json={
    "image_data": image_data,
    "platform_type": "drone"
})

result = response.json()
print(f"Speedup: {result['speedup']}x")
print(f"Uncertainty regions: {len(result['uncertainty_map']['high_uncertainty_regions'])}")
```

### Generate a Flight Plan

```python
response = requests.post("http://localhost:8000/api/planning/generate", json={
    "start": [0, 0, 50, 0],
    "goal": [1000, 1000, 100, 60],
    "platform_type": "drone",
    "constraints": {
        "min_altitude": 10,
        "max_altitude": 120
    }
})

plan = response.json()
print(f"Waypoints: {plan['num_waypoints']}")
print(f"Risk Score: {plan['risk_score']}")
```

## Project Structure

```
AeroCoMe/
├── backend/
│   ├── main.py                 # FastAPI server
│   ├── modules/
│   │   ├── perception.py       # VGGT/MapAnything module
│   │   ├── co_me.py           # Co-Me token merging
│   │   ├── planner.py         # Risk-aware planner
│   │   ├── energy_model.py    # Energy consumption models
│   │   ├── dynamics.py        # 6-DOF dynamics
│   │   └── simulator.py        # Flight simulator
│   └── requirements.txt
├── frontend/
│   ├── app/                   # Next.js app directory
│   ├── components/            # React components
│   │   ├── MainDashboard.tsx
│   │   ├── Scene3D.tsx
│   │   ├── PerceptionPanel.tsx
│   │   ├── PlanningPanel.tsx
│   │   └── ...
│   └── package.json
└── README.md
```

## Research Questions

1. Can perception uncertainty be used as a direct safety signal for aerial planning?
2. Can Co-Me token merging dynamically adapt based on energy, dynamics, and risk?
3. How do uncertainty-aware planners behave across altitude regimes?
4. Can one unified stack support drones, GA aircraft, and high-altitude UAVs?

## Impact

AeroCoMe provides:
- A universal aerial autonomy safety layer
- A new role for ViT uncertainty in real flight decision-making
- Edge-ready perception for UAVs
- A foundation for agentic safety in real-world airspaces

Perfect for applications in:
- Urban drone delivery
- General aviation decision support
- High-altitude surveillance
- UAV research platforms
- Regulatory safety tooling

## License

This project is for research and educational purposes.

## Citation

If you use AeroCoMe in your research, please cite:

```
AeroCoMe: Uncertainty-Aware ViT Acceleration for Risk-Aware 4D Perception & Planning
Unified perception–planning stack for drones, GA aircraft, and high-altitude UAVs
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Contact

For questions or issues, please open an issue on the repository.

=======
# AeroCoMe
Uncertainty-Aware ViT Acceleration for Risk-Aware 4D Perception &amp; Planning
>>>>>>> c013f639e0205bcc1c870dc820153936cec0342b
