"""
Flight Simulator
6-DOF simulation with energy and dynamics integration
"""

from typing import Dict, List, Any, Optional
from modules.energy_model import EnergyModel
from modules.dynamics import DynamicsModel
import numpy as np


class FlightSimulator:
    """
    Integrated flight simulator combining:
    - 6-DOF dynamics
    - Energy consumption
    - Constraint checking
    """
    
    def __init__(self):
        self.energy_model = EnergyModel()
        self.dynamics_model = DynamicsModel()
    
    def simulate(self, trajectory: List[List[float]],
                platform_type: str = "drone",
                initial_state: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Run complete flight simulation
        
        Args:
            trajectory: List of [x, y, z, t] waypoints
            platform_type: Platform type (drone, ga, hale)
            initial_state: Initial vehicle state
        
        Returns:
            Dictionary with simulation results
        """
        # Check energy feasibility
        energy_check = self.energy_model.check_feasibility(trajectory, platform_type)
        
        # Check dynamics feasibility
        dynamics_check = self.dynamics_model.check_feasibility(trajectory, platform_type)
        
        # Run 6-DOF simulation
        if initial_state is None:
            initial_state = {
                "position": trajectory[0][:3],
                "velocity": [0, 0, 0],
                "attitude": [0, 0, 0],
                "angular_velocity": [0, 0, 0]
            }
        
        sim_result = self.dynamics_model.simulate_6dof(
            trajectory, platform_type, initial_state
        )
        
        # Collect violations
        violations = []
        if not energy_check["feasible"]:
            violations.append("Energy constraint violation")
        if not dynamics_check["feasible"]:
            violations.extend(dynamics_check["violations"])
        
        # Determine success
        success = (
            energy_check["feasible"] and
            dynamics_check["feasible"] and
            len(violations) == 0
        )
        
        return {
            "states": sim_result["states"],
            "controls": sim_result["controls"],
            "energy_consumed": energy_check["energy_consumed"],
            "energy_feasible": energy_check["feasible"],
            "dynamics_feasible": dynamics_check["feasible"],
            "violations": violations,
            "warnings": energy_check.get("warnings", []) + dynamics_check.get("warnings", []),
            "success": success,
            "final_state": sim_result["final_state"]
        }

