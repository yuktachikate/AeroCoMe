# AeroCoMe Architecture Documentation

## System Overview

AeroCoMe is a full-stack application implementing uncertainty-aware ViT acceleration for risk-aware 4D perception and planning across UAV platforms.

## Component Architecture

### Backend (Python/FastAPI)

#### Core Modules

1. **perception.py** - VGGT/MapAnything 3D Perception
   - Simulates vision transformer for 3D scene understanding
   - Extracts tokens from image patches
   - Generates geometry and semantic predictions
   - Platform-aware token generation

2. **co_me.py** - Co-Me Token Merging
   - Uncertainty prediction for each token
   - Intelligent token merging based on confidence
   - Speedup calculation and latency tracking
   - Real-time performance metrics

3. **planner.py** - 4D Risk-Aware Graph Planner
   - Graph-based pathfinding with A* algorithm
   - Multi-objective optimization (risk × energy × time × uncertainty)
   - Constraint checking (no-fly zones, altitude limits)
   - Platform-specific limits and parameters

4. **energy_model.py** - Energy Consumption Models
   - Platform-specific energy models (drone, GA, HALE)
   - Physics-based calculations
   - Battery/fuel feasibility checking
   - Range estimation

5. **dynamics.py** - 6-DOF Vehicle Dynamics
   - Acceleration and turn radius validation
   - Climb/dive rate checking
   - Stall condition detection
   - Simplified 6-DOF simulation

6. **simulator.py** - Integrated Flight Simulator
   - Combines energy and dynamics models
   - Full trajectory validation
   - Violation and warning reporting
   - Success/failure determination

#### API Endpoints

- `POST /api/perception/process` - Process images through perception pipeline
- `POST /api/planning/generate` - Generate risk-aware flight plans
- `POST /api/simulation/run` - Run 6-DOF flight simulation
- `GET /api/performance/metrics` - Get edge performance metrics
- `GET /api/platforms` - Get platform configurations
- `WS /ws` - WebSocket for real-time updates

### Frontend (Next.js/React/Three.js)

#### Main Components

1. **MainDashboard.tsx** - Main application layout
   - Tab navigation (Perception, Planning, Simulation)
   - Platform selector
   - Performance metrics display
   - 3D visualization container

2. **Scene3D.tsx** - 3D Scene Container
   - Three.js canvas setup
   - Camera controls (platform-aware)
   - Lighting and environment
   - Content switching based on active tab

3. **PerceptionPanel.tsx** - Perception Controls
   - Image upload interface
   - Processing status
   - Results display (tokens, speedup, uncertainty)
   - Error handling

4. **PlanningPanel.tsx** - Flight Planning Interface
   - Start/goal waypoint input
   - Plan generation
   - Feasibility status display
   - Warnings and violations

5. **SimulationPanel.tsx** - Simulation Controls
   - Simulation execution
   - Results visualization
   - Energy and dynamics validation
   - State history

6. **PerformanceMetrics.tsx** - Real-time Metrics
   - FPS monitoring
   - Latency tracking
   - Speedup display
   - GPU utilization
   - Power consumption

#### Visualization Components

1. **PerceptionVisualization.tsx**
   - 3D point cloud rendering
   - Uncertainty-based coloring
   - High-uncertainty region highlighting

2. **PlanningVisualization.tsx**
   - Flight path visualization
   - Waypoint markers
   - Start/goal indicators

3. **SimulationVisualization.tsx**
   - Animated aircraft model
   - Trajectory path
   - Real-time position updates

## Data Flow

### Perception Pipeline
```
Image → VGGT → Tokens → Co-Me → Uncertainty Map → UI Visualization
```

### Planning Pipeline
```
Start/Goal → Graph Construction → A* Search → Energy/Dynamics Check → Trajectory
```

### Simulation Pipeline
```
Trajectory → 6-DOF Dynamics → Energy Model → Validation → Results
```

## Platform Support

### Delivery Drone
- Altitude: 0-120m
- Speed: 0-20 m/s
- Energy: Battery (10 kWh)
- Use case: Urban delivery

### General Aviation
- Altitude: 500-3000m
- Speed: 0-150 m/s
- Energy: Fuel (50 gallons)
- Use case: VFR planning

### High-Altitude UAV (HALE)
- Altitude: 1000-20000m
- Speed: 0-100 m/s
- Energy: Solar + Battery hybrid
- Use case: Surveillance

## Key Features

### 1. Uncertainty-Aware Processing
- Token-level confidence prediction
- Adaptive token merging
- High-uncertainty region preservation
- Real-time speedup (up to 11.3×)

### 2. Risk-Aware Planning
- Multi-objective optimization
- Uncertainty-weighted costs
- Constraint satisfaction
- Platform-specific limits

### 3. Feasibility Validation
- Energy consumption checking
- Dynamics feasibility
- Control surface limits
- Safety margin enforcement

### 4. Real-Time Visualization
- Interactive 3D scene
- Platform-aware camera
- Color-coded uncertainty
- Animated simulations

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PyTorch** - Deep learning models
- **NetworkX** - Graph algorithms
- **NumPy/SciPy** - Numerical computing

### Frontend
- **Next.js 14** - React framework with App Router
- **React Three Fiber** - React renderer for Three.js
- **Three.js** - 3D graphics library
- **Tailwind CSS** - Utility-first CSS
- **TypeScript** - Type-safe JavaScript

## Performance Considerations

### Backend Optimization
- Token merging reduces computation
- Graph pruning for faster planning
- Cached platform parameters
- Async processing where possible

### Frontend Optimization
- React Three Fiber for efficient rendering
- Point cloud optimization
- Conditional rendering
- WebSocket for real-time updates

## Extension Points

### Adding New Platforms
1. Update `energy_model.py` platform_params
2. Update `dynamics.py` platform_params
3. Update `planner.py` limits
4. Add platform to frontend selector

### Custom Constraints
1. Extend `planner.py` constraint checking
2. Add constraint input to PlanningPanel
3. Visualize constraints in 3D scene

### Enhanced Perception
1. Integrate real ViT models
2. Add more sensor types
3. Implement temporal fusion

## Security Considerations

- CORS configured for local development
- Input validation on API endpoints
- Error handling and sanitization
- No sensitive data in client code

## Future Enhancements

1. **Real Hardware Integration**
   - NVIDIA Thor/Jetson support
   - Actual sensor data ingestion
   - Real-time control output

2. **Advanced Planning**
   - Multi-agent coordination
   - Weather integration
   - Airspace rule compliance

3. **Enhanced Visualization**
   - Terrain rendering
   - Weather visualization
   - Traffic display

4. **Machine Learning**
   - Learned uncertainty prediction
   - Adaptive token merging
   - Policy learning

