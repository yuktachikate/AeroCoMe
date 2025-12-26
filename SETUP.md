# AeroCoMe Setup Guide

## Quick Start

### 1. Clone and Navigate
```bash
cd AeroCoMe
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Run Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
python -m uvicorn main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Access Application

Open your browser to: `http://localhost:3000`

## Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
# Change port in backend/main.py or use:
python -m uvicorn main:app --reload --port 8001
```

**Missing dependencies:**
```bash
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

### Frontend Issues

**Port 3000 already in use:**
```bash
# Next.js will automatically use 3001
# Or specify:
PORT=3001 npm run dev
```

**Node modules issues:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors:**
```bash
npm run build  # Check for type errors
```

### API Connection Issues

**CORS errors:**
- Ensure backend is running on port 8000
- Check `backend/main.py` CORS settings
- Verify frontend is using `http://localhost:3000`

**API not responding:**
- Check backend logs for errors
- Verify all modules are imported correctly
- Test API directly: `curl http://localhost:8000/`

## Development Tips

### Hot Reload
- Backend: Auto-reloads on file changes (uvicorn --reload)
- Frontend: Next.js hot reloads automatically

### Debugging
- Backend: Add print statements or use Python debugger
- Frontend: Use browser DevTools and React DevTools
- API: Use browser Network tab or Postman

### Testing Components

**Test Perception:**
1. Go to Perception tab
2. Upload an image
3. Check 3D visualization and metrics

**Test Planning:**
1. Go to Planning tab
2. Set start and goal coordinates
3. Click "Generate Plan"
4. View trajectory in 3D

**Test Simulation:**
1. Go to Simulation tab
2. Click "Run Simulation"
3. Watch animated flight in 3D

## Platform-Specific Notes

### Drone Platform
- Max altitude: 120m
- Max speed: 20 m/s
- Battery-based energy model

### GA Aircraft
- Max altitude: 3000m
- Max speed: 150 m/s
- Fuel-based energy model

### HALE UAV
- Max altitude: 20000m
- Max speed: 100 m/s
- Solar + battery hybrid model

## Performance Optimization

### Backend
- Use GPU if available (modify device in perception.py)
- Adjust token merging threshold in co_me.py
- Tune planner grid resolution in planner.py

### Frontend
- Reduce point cloud density for better performance
- Use lower quality 3D models
- Disable unnecessary visualizations

## Next Steps

1. **Customize Models**: Modify perception and planning parameters
2. **Add Real Data**: Integrate actual sensor data
3. **Extend Planning**: Add more constraint types
4. **Improve Visualization**: Enhance 3D rendering
5. **Add Tests**: Write unit and integration tests

## Support

For issues or questions:
1. Check the README.md
2. Review error logs
3. Open an issue on the repository

