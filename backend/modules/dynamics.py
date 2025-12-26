"""
6-DOF Vehicle Dynamics Model
Validates maneuverability and control feasibility
"""

import numpy as np
from typing import Dict, List, Any, Tuple
import math


class DynamicsModel:
    """
    6-DOF dynamics model for different platforms
    Validates that trajectories are dynamically feasible
    """
    
    def __init__(self):
        # Platform-specific dynamics parameters
        self.platform_params = {
            "drone": {
                "max_acceleration": 5.0,  # m/s^2
                "max_angular_velocity": 2.0,  # rad/s
                "max_bank_angle": 30.0,  # degrees
                "min_turn_radius": 5.0,  # meters
                "max_climb_rate": 5.0,  # m/s
                "max_dive_rate": 10.0  # m/s
            },
            "ga": {
                "max_acceleration": 3.0,  # m/s^2
                "max_angular_velocity": 0.5,  # rad/s
                "max_bank_angle": 45.0,  # degrees
                "min_turn_radius": 200.0,  # meters
                "max_climb_rate": 10.0,  # m/s
                "max_dive_rate": 15.0  # m/s
            },
            "hale": {
                "max_acceleration": 1.0,  # m/s^2
                "max_angular_velocity": 0.2,  # rad/s
                "max_bank_angle": 20.0,  # degrees
                "min_turn_radius": 500.0,  # meters
                "max_climb_rate": 2.0,  # m/s
                "max_dive_rate": 3.0  # m/s
            }
        }
    
    def check_feasibility(self, waypoints: List[List[float]],
                         platform_type: str) -> Dict[str, Any]:
        """
        Check if trajectory is dynamically feasible
        
        Args:
            waypoints: List of [x, y, z, t] waypoints
            platform_type: Platform type (drone, ga, hale)
        
        Returns:
            Dictionary with feasibility status and warnings
        """
        params = self.platform_params.get(platform_type, self.platform_params["drone"])
        violations = []
        warnings = []
        
        for i in range(len(waypoints) - 1):
            wp1 = waypoints[i]
            wp2 = waypoints[i + 1]
            
            # Check acceleration
            accel_violation = self._check_acceleration(wp1, wp2, params)
            if accel_violation:
                violations.append(f"Acceleration violation at waypoint {i+1}: {accel_violation}")
            
            # Check turn radius
            if i > 0:
                turn_violation = self._check_turn_radius(
                    waypoints[i-1], wp1, wp2, params
                )
                if turn_violation:
                    violations.append(f"Turn radius violation at waypoint {i+1}: {turn_violation}")
            
            # Check climb/dive rate
            climb_violation = self._check_climb_rate(wp1, wp2, params)
            if climb_violation:
                violations.append(f"Climb rate violation at waypoint {i+1}: {climb_violation}")
        
        # Check for stall conditions
        stall_warnings = self._check_stall_conditions(waypoints, platform_type)
        warnings.extend(stall_warnings)
        
        feasible = len(violations) == 0
        
        return {
            "feasible": feasible,
            "violations": violations,
            "warnings": warnings
        }
    
    def _check_acceleration(self, wp1: List[float], wp2: List[float],
                           params: Dict[str, Any]) -> str:
        """Check if acceleration exceeds limits"""
        dt = wp2[3] - wp1[3]
        if dt <= 0:
            return None
        
        # Calculate velocities
        v1 = np.array([
            (wp1[0] - (wp1[0] - 10)) / max(dt, 0.1),
            (wp1[1] - (wp1[1] - 10)) / max(dt, 0.1),
            (wp1[2] - (wp1[2] - 10)) / max(dt, 0.1)
        ])
        
        v2 = np.array([
            (wp2[0] - wp1[0]) / dt,
            (wp2[1] - wp1[1]) / dt,
            (wp2[2] - wp1[2]) / dt
        ])
        
        # Acceleration
        accel = (v2 - v1) / dt
        accel_magnitude = np.linalg.norm(accel)
        
        if accel_magnitude > params["max_acceleration"]:
            return f"Acceleration {accel_magnitude:.2f} m/s^2 exceeds limit {params['max_acceleration']} m/s^2"
        
        return None
    
    def _check_turn_radius(self, wp0: List[float], wp1: List[float],
                          wp2: List[float], params: Dict[str, Any]) -> str:
        """Check if turn radius is feasible"""
        # Calculate vectors
        v1 = np.array([wp1[0] - wp0[0], wp1[1] - wp0[1]])
        v2 = np.array([wp2[0] - wp1[0], wp2[1] - wp1[1]])
        
        # Normalize
        v1_norm = np.linalg.norm(v1)
        v2_norm = np.linalg.norm(v2)
        
        if v1_norm < 0.1 or v2_norm < 0.1:
            return None
        
        v1_unit = v1 / v1_norm
        v2_unit = v2 / v2_norm
        
        # Calculate turn angle
        dot_product = np.clip(np.dot(v1_unit, v2_unit), -1.0, 1.0)
        turn_angle = math.acos(dot_product)
        
        # Estimate turn radius (simplified)
        avg_speed = (v1_norm + v2_norm) / 2.0
        turn_radius = avg_speed / params["max_angular_velocity"]
        
        if turn_radius < params["min_turn_radius"]:
            return f"Turn radius {turn_radius:.2f} m below minimum {params['min_turn_radius']} m"
        
        return None
    
    def _check_climb_rate(self, wp1: List[float], wp2: List[float],
                         params: Dict[str, Any]) -> str:
        """Check if climb/dive rate is feasible"""
        dt = wp2[3] - wp1[3]
        if dt <= 0:
            return None
        
        altitude_change = wp2[2] - wp1[2]
        climb_rate = altitude_change / dt
        
        if climb_rate > params["max_climb_rate"]:
            return f"Climb rate {climb_rate:.2f} m/s exceeds limit {params['max_climb_rate']} m/s"
        
        if abs(climb_rate) > params["max_dive_rate"]:
            return f"Dive rate {abs(climb_rate):.2f} m/s exceeds limit {params['max_dive_rate']} m/s"
        
        return None
    
    def _check_stall_conditions(self, waypoints: List[List[float]],
                                platform_type: str) -> List[str]:
        """Check for potential stall conditions"""
        warnings = []
        
        if platform_type == "ga" or platform_type == "hale":
            # Check for low speed at high altitude (stall risk)
            for i in range(len(waypoints) - 1):
                wp1 = waypoints[i]
                wp2 = waypoints[i + 1]
                
                dt = wp2[3] - wp1[3]
                if dt <= 0:
                    continue
                
                speed = math.sqrt(
                    ((wp2[0] - wp1[0]) / dt)**2 +
                    ((wp2[1] - wp1[1]) / dt)**2
                )
                
                # Stall speed increases with altitude
                stall_speed = 50 + (wp1[2] / 1000) * 5  # Simplified model
                
                if speed < stall_speed * 1.2:  # 20% safety margin
                    warnings.append(
                        f"Low speed warning at waypoint {i+1}: "
                        f"Speed {speed:.1f} m/s near stall speed {stall_speed:.1f} m/s"
                    )
        
        return warnings
    
    def simulate_6dof(self, waypoints: List[List[float]],
                     platform_type: str, initial_state: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulate 6-DOF dynamics along trajectory
        
        Returns:
            Dictionary with state history and control inputs
        """
        # Simplified 6-DOF simulation
        states = []
        controls = []
        
        state = initial_state.copy() if initial_state else {
            "position": waypoints[0][:3],
            "velocity": [0, 0, 0],
            "attitude": [0, 0, 0],  # roll, pitch, yaw
            "angular_velocity": [0, 0, 0]
        }
        
        for i in range(len(waypoints) - 1):
            wp1 = waypoints[i]
            wp2 = waypoints[i + 1]
            
            dt = wp2[3] - wp1[3]
            if dt <= 0:
                continue
            
            # Calculate desired velocity
            desired_velocity = [
                (wp2[0] - wp1[0]) / dt,
                (wp2[1] - wp1[1]) / dt,
                (wp2[2] - wp1[2]) / dt
            ]
            
            # Simple control law
            control = self._calculate_control(state, desired_velocity, platform_type)
            controls.append(control)
            
            # Update state (simplified dynamics)
            state = self._update_state(state, control, dt, platform_type)
            states.append(state.copy())
        
        return {
            "states": states,
            "controls": controls,
            "final_state": state
        }
    
    def _calculate_control(self, state: Dict[str, Any],
                          desired_velocity: List[float],
                          platform_type: str) -> Dict[str, Any]:
        """Calculate control inputs to achieve desired velocity"""
        current_velocity = state["velocity"]
        
        # Simple proportional control
        velocity_error = [
            desired_velocity[i] - current_velocity[i]
            for i in range(3)
        ]
        
        # Control inputs (simplified)
        control = {
            "thrust": math.sqrt(sum(v**2 for v in desired_velocity)) * 0.1,
            "roll": math.atan2(velocity_error[1], velocity_error[0]) * 0.1,
            "pitch": math.atan2(velocity_error[2], 
                              math.sqrt(velocity_error[0]**2 + velocity_error[1]**2)) * 0.1,
            "yaw": 0.0
        }
        
        return control
    
    def _update_state(self, state: Dict[str, Any], control: Dict[str, Any],
                     dt: float, platform_type: str) -> Dict[str, Any]:
        """Update state using dynamics model"""
        # Simplified state update
        velocity = state["velocity"]
        position = state["position"]
        
        # Update velocity (simplified)
        new_velocity = [
            velocity[0] + control["thrust"] * math.cos(control["yaw"]) * dt,
            velocity[1] + control["thrust"] * math.sin(control["yaw"]) * dt,
            velocity[2] + control["thrust"] * math.sin(control["pitch"]) * dt
        ]
        
        # Update position
        new_position = [
            position[0] + new_velocity[0] * dt,
            position[1] + new_velocity[1] * dt,
            position[2] + new_velocity[2] * dt
        ]
        
        # Update attitude
        new_attitude = [
            state["attitude"][0] + control["roll"] * dt,
            state["attitude"][1] + control["pitch"] * dt,
            state["attitude"][2] + control["yaw"] * dt
        ]
        
        return {
            "position": new_position,
            "velocity": new_velocity,
            "attitude": new_attitude,
            "angular_velocity": [control["roll"], control["pitch"], control["yaw"]]
        }

