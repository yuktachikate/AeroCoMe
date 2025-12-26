"""
Energy Model for Drone/GA Aircraft
First-principles physics-based energy consumption modeling
"""

import numpy as np
from typing import Dict, List, Any, Tuple


class EnergyModel:
    """
    Energy consumption model for different platforms
    Accounts for wind, payload, altitude, and flight dynamics
    """
    
    def __init__(self):
        # Platform-specific parameters
        self.platform_params = {
            "drone": {
                "mass": 2.0,  # kg
                "battery_capacity": 10000,  # Wh
                "hover_power": 200,  # W
                "cruise_power": 150,  # W
                "max_payload": 1.0,  # kg
                "drag_coefficient": 0.3
            },
            "ga": {
                "mass": 1200,  # kg
                "fuel_capacity": 50,  # gallons
                "cruise_power": 150000,  # W
                "fuel_consumption_rate": 8.5,  # gallons/hour
                "drag_coefficient": 0.025
            },
            "hale": {
                "mass": 500,  # kg
                "battery_capacity": 50000,  # Wh
                "cruise_power": 5000,  # W
                "solar_power": 2000,  # W (average)
                "drag_coefficient": 0.15
            }
        }
    
    def check_feasibility(self, waypoints: List[List[float]],
                         platform_type: str) -> Dict[str, Any]:
        """
        Check if trajectory is energy-feasible
        
        Args:
            waypoints: List of [x, y, z, t] waypoints
            platform_type: Platform type (drone, ga, hale)
        
        Returns:
            Dictionary with feasibility status and warnings
        """
        params = self.platform_params.get(platform_type, self.platform_params["drone"])
        
        # Calculate total energy consumption
        total_energy = self._calculate_total_energy(waypoints, platform_type)
        
        # Check against capacity
        if platform_type == "ga":
            # Fuel-based
            fuel_consumed = total_energy / (params["fuel_consumption_rate"] * 3.6e6)  # Convert to gallons
            feasible = fuel_consumed <= params["fuel_capacity"]
            remaining = params["fuel_capacity"] - fuel_consumed
            warnings = []
            if remaining < params["fuel_capacity"] * 0.2:
                warnings.append("Low fuel warning: Less than 20% remaining")
        else:
            # Battery-based
            energy_consumed_wh = total_energy / 3600  # Convert J to Wh
            feasible = energy_consumed_wh <= params["battery_capacity"]
            remaining = params["battery_capacity"] - energy_consumed_wh
            warnings = []
            if remaining < params["battery_capacity"] * 0.2:
                warnings.append("Low battery warning: Less than 20% remaining")
        
        return {
            "feasible": feasible,
            "energy_consumed": total_energy,
            "remaining_capacity": remaining if platform_type != "ga" else remaining,
            "warnings": warnings
        }
    
    def _calculate_total_energy(self, waypoints: List[List[float]],
                               platform_type: str) -> float:
        """Calculate total energy consumption for trajectory"""
        total_energy = 0.0
        params = self.platform_params.get(platform_type, self.platform_params["drone"])
        
        for i in range(len(waypoints) - 1):
            wp1 = waypoints[i]
            wp2 = waypoints[i + 1]
            
            # Distance
            dist = np.sqrt(
                (wp2[0] - wp1[0])**2 +
                (wp2[1] - wp1[1])**2 +
                (wp2[2] - wp1[2])**2
            )
            
            # Time
            dt = wp2[3] - wp1[3]
            if dt <= 0:
                continue
            
            # Speed
            speed = dist / dt if dt > 0 else 0
            
            # Energy for this segment
            segment_energy = self._calculate_segment_energy(
                dist, speed, wp1[2], wp2[2], dt, platform_type
            )
            
            total_energy += segment_energy
        
        return total_energy
    
    def _calculate_segment_energy(self, distance: float, speed: float,
                                  altitude1: float, altitude2: float,
                                  time: float, platform_type: str) -> float:
        """Calculate energy for a trajectory segment"""
        params = self.platform_params.get(platform_type, self.platform_params["drone"])
        
        if platform_type == "drone":
            # Drone energy model
            if speed < 0.1:  # Hovering
                power = params["hover_power"]
            else:  # Moving
                # Power increases with speed^3 (drag)
                power = params["cruise_power"] * (1 + (speed / 10)**3)
            
            # Add altitude change energy
            altitude_change = altitude2 - altitude1
            if altitude_change > 0:  # Climbing
                potential_energy = params["mass"] * 9.81 * altitude_change
                power += potential_energy / time if time > 0 else 0
            
            energy = power * time  # Joules
            
        elif platform_type == "ga":
            # GA aircraft energy model
            # Fuel consumption rate depends on altitude and speed
            base_rate = params["fuel_consumption_rate"]  # gallons/hour
            
            # Altitude effect (more efficient at higher altitude)
            altitude_factor = 1.0 - (altitude1 / 10000) * 0.2
            
            # Speed effect (optimal around cruise speed)
            optimal_speed = 120  # knots
            speed_factor = 1.0 + abs(speed - optimal_speed) / optimal_speed * 0.3
            
            fuel_rate = base_rate * altitude_factor * speed_factor
            fuel_consumed = fuel_rate * (time / 3600)  # gallons
            
            # Convert to energy (1 gallon aviation fuel ≈ 36.4 kWh)
            energy = fuel_consumed * 36.4 * 3.6e6  # Joules
            
        else:  # hale
            # High-altitude UAV energy model
            # Solar power available during day
            # Battery used during night and for maneuvers
            
            base_power = params["cruise_power"]
            solar_power = params["solar_power"]
            
            # Net power consumption
            net_power = base_power - solar_power
            
            # Climbing energy
            altitude_change = altitude2 - altitude1
            if altitude_change > 0:
                potential_energy = params["mass"] * 9.81 * altitude_change
                net_power += potential_energy / time if time > 0 else 0
            
            energy = net_power * time  # Joules
        
        return energy
    
    def estimate_remaining_range(self, current_energy: float,
                                platform_type: str) -> float:
        """Estimate remaining flight range"""
        params = self.platform_params.get(platform_type, self.platform_params["drone"])
        
        if platform_type == "ga":
            # Convert energy to fuel
            fuel_remaining = current_energy / (params["fuel_consumption_rate"] * 3.6e6)
            # Estimate range (assuming cruise speed and efficiency)
            cruise_speed = 120  # knots
            range_km = fuel_remaining * (cruise_speed / params["fuel_consumption_rate"]) * 1.852
        else:
            # Battery-based
            energy_wh = current_energy / 3600
            # Estimate range based on cruise power
            cruise_power = params["cruise_power"]
            time_remaining = energy_wh / (cruise_power / 1000)  # hours
            cruise_speed = 20 if platform_type == "drone" else 100  # m/s
            range_km = time_remaining * cruise_speed * 3.6 / 1000
        
        return range_km

