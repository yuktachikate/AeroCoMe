"""
4D Risk-Aware Graph Planner
Generates safe flight trajectories considering uncertainty, energy, and dynamics
"""

import numpy as np
import networkx as nx
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
import math


@dataclass
class Waypoint:
    """4D waypoint (x, y, z, time)"""
    x: float
    y: float
    z: float
    t: float
    uncertainty: float = 0.0
    risk_score: float = 0.0


class RiskAwarePlanner:
    """
    4D risk-aware graph-based planner
    Optimizes for risk × energy × time × uncertainty
    """
    
    def __init__(self):
        self.grid_resolution = 50.0  # meters
        self.time_resolution = 1.0  # seconds
        self.uncertainty_weight = 2.0
        self.risk_weight = 3.0
        self.energy_weight = 1.0
        self.time_weight = 0.5
    
    def plan(self, start: List[float], goal: List[float],
             uncertainty_map: Optional[Dict[str, Any]] = None,
             platform_type: str = "drone",
             constraints: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Generate risk-aware 4D flight plan
        
        Args:
            start: [x, y, z, t] starting point
            goal: [x, y, z, t] goal point
            uncertainty_map: Uncertainty map from perception
            platform_type: Platform type (drone, ga, hale)
            constraints: Additional constraints (terrain, airspace, etc.)
        
        Returns:
            Dictionary with waypoints, costs, and risk scores
        """
        constraints = constraints or {}
        
        # Build graph of feasible waypoints
        graph = self._build_graph(start, goal, uncertainty_map, 
                                 platform_type, constraints)
        
        # Find optimal path using A* with risk-aware cost function
        path = self._find_optimal_path(graph, start, goal, uncertainty_map)
        
        # Calculate costs
        risk_score = self._calculate_path_risk(path, uncertainty_map)
        energy_cost = self._estimate_energy_cost(path, platform_type)
        time_cost = path[-1][3] - path[0][3]  # Total time
        
        return {
            "waypoints": path,
            "risk_score": risk_score,
            "energy_cost": energy_cost,
            "time_cost": time_cost,
            "num_waypoints": len(path),
            "platform_type": platform_type
        }
    
    def _build_graph(self, start: List[float], goal: List[float],
                    uncertainty_map: Optional[Dict[str, Any]],
                    platform_type: str,
                    constraints: Dict[str, Any]) -> nx.DiGraph:
        """Build 4D graph of feasible waypoints"""
        graph = nx.DiGraph()
        
        # Get platform limits
        max_altitude = self._get_max_altitude(platform_type)
        max_speed = self._get_max_speed(platform_type)
        
        # Create grid of waypoints
        x_range = self._get_range(start[0], goal[0])
        y_range = self._get_range(start[1], goal[1])
        z_range = (0, min(max_altitude, max(start[2], goal[2]) + 100))
        t_range = self._get_range(start[3], goal[3])
        
        # Add nodes
        for x in np.arange(x_range[0], x_range[1], self.grid_resolution):
            for y in np.arange(y_range[0], y_range[1], self.grid_resolution):
                for z in np.arange(z_range[0], z_range[1], 20):
                    if z > max_altitude:
                        continue
                    
                    # Get uncertainty at this point
                    uncertainty = self._get_uncertainty_at_point(
                        [x, y, z], uncertainty_map
                    )
                    
                    # Check constraints
                    if not self._check_constraints([x, y, z], constraints):
                        continue
                    
                    # Add node for each time step
                    for t in np.arange(t_range[0], t_range[1], self.time_resolution):
                        node_id = (x, y, z, t)
                        graph.add_node(node_id, 
                                     uncertainty=uncertainty,
                                     risk=self._calculate_point_risk(
                                         [x, y, z], uncertainty, constraints
                                     ))
        
        # Add edges with costs
        for node in graph.nodes():
            neighbors = self._get_neighbors(node, max_speed, platform_type)
            for neighbor in neighbors:
                if neighbor in graph.nodes():
                    cost = self._calculate_edge_cost(
                        node, neighbor, graph, uncertainty_map, platform_type
                    )
                    graph.add_edge(node, neighbor, weight=cost)
        
        return graph
    
    def _find_optimal_path(self, graph: nx.DiGraph, start: List[float],
                          goal: List[float],
                          uncertainty_map: Optional[Dict[str, Any]]) -> List[List[float]]:
        """Find optimal path using A* with risk-aware heuristic"""
        start_node = tuple(start)
        goal_node = tuple(goal)
        
        # Add start and goal to graph if not present
        if start_node not in graph:
            graph.add_node(start_node, uncertainty=0.0, risk=0.0)
        if goal_node not in graph:
            graph.add_node(goal_node, uncertainty=0.0, risk=0.0)
        
        # Connect start and goal to nearest nodes
        self._connect_to_graph(graph, start_node)
        self._connect_to_graph(graph, goal_node)
        
        # A* search with risk-aware cost
        try:
            path = nx.astar_path(
                graph, start_node, goal_node,
                heuristic=lambda u, v: self._heuristic(u, v, uncertainty_map),
                weight='weight'
            )
            return [list(node) for node in path]
        except nx.NetworkXNoPath:
            # Fallback to simple interpolation
            return [start, goal]
    
    def _calculate_edge_cost(self, u: Tuple, v: Tuple, graph: nx.DiGraph,
                            uncertainty_map: Optional[Dict[str, Any]],
                            platform_type: str) -> float:
        """Calculate cost for edge from u to v"""
        # Distance cost
        dist = math.sqrt(
            (u[0] - v[0])**2 + (u[1] - v[1])**2 + (u[2] - v[2])**2
        )
        time_cost = abs(u[3] - v[3])
        
        # Uncertainty cost
        u_uncertainty = graph.nodes[u].get('uncertainty', 0.0)
        v_uncertainty = graph.nodes[v].get('uncertainty', 0.0)
        uncertainty_cost = (u_uncertainty + v_uncertainty) / 2.0
        
        # Risk cost
        u_risk = graph.nodes[u].get('risk', 0.0)
        v_risk = graph.nodes[v].get('risk', 0.0)
        risk_cost = (u_risk + v_risk) / 2.0
        
        # Energy cost (proportional to distance and altitude change)
        altitude_change = abs(u[2] - v[2])
        energy_cost = dist * (1.0 + altitude_change / 100.0)
        
        # Combined cost
        total_cost = (
            self.time_weight * time_cost +
            self.energy_weight * energy_cost +
            self.uncertainty_weight * uncertainty_cost * dist +
            self.risk_weight * risk_cost * dist
        )
        
        return total_cost
    
    def _heuristic(self, u: Tuple, v: Tuple,
                   uncertainty_map: Optional[Dict[str, Any]]) -> float:
        """Heuristic for A* (Euclidean distance with uncertainty penalty)"""
        dist = math.sqrt(
            (u[0] - v[0])**2 + (u[1] - v[1])**2 + (u[2] - v[2])**2
        )
        
        # Add uncertainty penalty
        uncertainty = self._get_uncertainty_at_point(list(u), uncertainty_map)
        uncertainty_penalty = uncertainty * dist * 0.5
        
        return dist + uncertainty_penalty
    
    def _get_uncertainty_at_point(self, point: List[float],
                                 uncertainty_map: Optional[Dict[str, Any]]) -> float:
        """Get uncertainty value at a 3D point"""
        if uncertainty_map is None:
            return 0.0
        
        # Find nearest point in uncertainty map
        points = uncertainty_map.get("points", [])
        uncertainties = uncertainty_map.get("uncertainties", [])
        
        if len(points) == 0:
            return 0.0
        
        # Simple nearest neighbor
        min_dist = float('inf')
        nearest_uncertainty = 0.0
        
        for i, p in enumerate(points):
            dist = math.sqrt(
                (point[0] - p[0])**2 +
                (point[1] - p[1])**2 +
                (point[2] - p[2])**2
            )
            if dist < min_dist:
                min_dist = dist
                if i < len(uncertainties):
                    nearest_uncertainty = uncertainties[i]
        
        return nearest_uncertainty
    
    def _calculate_point_risk(self, point: List[float], uncertainty: float,
                              constraints: Dict[str, Any]) -> float:
        """Calculate risk score for a point"""
        risk = uncertainty
        
        # Add terrain risk
        if point[2] < 50:  # Low altitude
            risk += 0.3
        
        # Add constraint violations
        no_fly_zones = constraints.get("no_fly_zones", [])
        for zone in no_fly_zones:
            if self._point_in_zone(point, zone):
                risk += 1.0
        
        return risk
    
    def _calculate_path_risk(self, path: List[List[float]],
                            uncertainty_map: Optional[Dict[str, Any]]) -> float:
        """Calculate total risk score for path"""
        total_risk = 0.0
        for waypoint in path:
            uncertainty = self._get_uncertainty_at_point(waypoint[:3], uncertainty_map)
            total_risk += uncertainty
        return total_risk / max(len(path), 1)
    
    def _estimate_energy_cost(self, path: List[List[float]],
                             platform_type: str) -> float:
        """Estimate energy cost for path"""
        total_energy = 0.0
        for i in range(len(path) - 1):
            dist = math.sqrt(
                (path[i+1][0] - path[i][0])**2 +
                (path[i+1][1] - path[i][1])**2 +
                (path[i+1][2] - path[i][2])**2
            )
            altitude_change = path[i+1][2] - path[i][2]
            
            # Energy proportional to distance and altitude gain
            energy = dist * (1.0 + max(altitude_change, 0) / 100.0)
            total_energy += energy
        
        return total_energy
    
    def _get_neighbors(self, node: Tuple, max_speed: float,
                      platform_type: str) -> List[Tuple]:
        """Get feasible neighbor nodes"""
        x, y, z, t = node
        neighbors = []
        
        # Generate neighbors within speed limits
        max_step = max_speed * self.time_resolution
        
        for dx in [-max_step, 0, max_step]:
            for dy in [-max_step, 0, max_step]:
                for dz in [-10, 0, 10]:  # Limited vertical movement
                    if dx == 0 and dy == 0 and dz == 0:
                        continue
                    
                    new_x = x + dx
                    new_y = y + dy
                    new_z = max(0, z + dz)
                    new_t = t + self.time_resolution
                    
                    neighbors.append((new_x, new_y, new_z, new_t))
        
        return neighbors
    
    def _check_constraints(self, point: List[float],
                          constraints: Dict[str, Any]) -> bool:
        """Check if point satisfies constraints"""
        # Check no-fly zones
        no_fly_zones = constraints.get("no_fly_zones", [])
        for zone in no_fly_zones:
            if self._point_in_zone(point, zone):
                return False
        
        # Check altitude limits
        min_altitude = constraints.get("min_altitude", 0)
        max_altitude = constraints.get("max_altitude", float('inf'))
        if point[2] < min_altitude or point[2] > max_altitude:
            return False
        
        return True
    
    def _point_in_zone(self, point: List[float], zone: Dict[str, Any]) -> bool:
        """Check if point is in a no-fly zone"""
        # Simple rectangular zone check
        if "bounds" in zone:
            bounds = zone["bounds"]
            return (bounds[0] <= point[0] <= bounds[2] and
                   bounds[1] <= point[1] <= bounds[3] and
                   bounds[4] <= point[2] <= bounds[5])
        return False
    
    def _connect_to_graph(self, graph: nx.DiGraph, node: Tuple):
        """Connect a node to nearest nodes in graph"""
        if node not in graph:
            return
        
        x, y, z, t = node
        max_dist = 100.0
        
        for other_node in graph.nodes():
            if other_node == node:
                continue
            
            dist = math.sqrt(
                (x - other_node[0])**2 +
                (y - other_node[1])**2 +
                (z - other_node[2])**2
            )
            
            if dist < max_dist:
                cost = dist
                graph.add_edge(node, other_node, weight=cost)
                graph.add_edge(other_node, node, weight=cost)
    
    def _get_range(self, start: float, end: float) -> Tuple[float, float]:
        """Get range with padding"""
        padding = abs(end - start) * 0.2
        return (min(start, end) - padding, max(start, end) + padding)
    
    def _get_max_altitude(self, platform_type: str) -> float:
        """Get max altitude for platform"""
        limits = {
            "drone": 120,
            "ga": 3000,
            "hale": 20000
        }
        return limits.get(platform_type, 120)
    
    def _get_max_speed(self, platform_type: str) -> float:
        """Get max speed for platform"""
        limits = {
            "drone": 20,
            "ga": 150,
            "hale": 100
        }
        return limits.get(platform_type, 20)

