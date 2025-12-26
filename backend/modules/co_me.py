"""
Co-Me: Uncertainty-Aware Token Merging Module
Accelerates ViT inference by merging low-uncertainty tokens
"""

import torch
import torch.nn as nn
import numpy as np
from typing import Dict, List, Any, Tuple
import time
from collections import deque


class CoMeTokenMerger:
    """
    Co-Me token merging with uncertainty prediction
    Merges tokens based on confidence/uncertainty scores
    """
    
    def __init__(self, uncertainty_threshold: float = 0.3):
        self.uncertainty_threshold = uncertainty_threshold
        self.latency_history = deque(maxlen=100)
        self.tokens_processed = 0
        self.base_latency_ms = 50.0  # Baseline latency without merging
        
        # Uncertainty prediction head
        self.uncertainty_head = nn.Sequential(
            nn.Linear(768, 256),
            nn.ReLU(),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Linear(128, 1),
            nn.Sigmoid()  # Output uncertainty score [0, 1]
        )
        
        # Token merging network
        self.merge_network = nn.Sequential(
            nn.Linear(768 * 2, 768),
            nn.LayerNorm(768),
            nn.GELU()
        )
    
    def process(self, tokens: np.ndarray, features: np.ndarray, 
                geometry: List[List[float]]) -> Dict[str, Any]:
        """
        Process tokens through Co-Me pipeline
        
        Args:
            tokens: Original tokens [N, D]
            features: Transformer features [N, D]
            geometry: 3D geometry coordinates
        
        Returns:
            Dictionary with merged tokens, uncertainty map, and metrics
        """
        start_time = time.time()
        
        tokens_tensor = torch.from_numpy(tokens).float()
        features_tensor = torch.from_numpy(features).float()
        
        # Predict uncertainty for each token
        with torch.no_grad():
            uncertainty_scores = self.uncertainty_head(features_tensor)
            uncertainty_scores = uncertainty_scores.squeeze(-1).numpy()
        
        # Create uncertainty map aligned with geometry
        uncertainty_map = self._create_uncertainty_map(
            geometry, uncertainty_scores
        )
        
        # Merge low-uncertainty tokens
        merged_result = self._merge_tokens(
            tokens_tensor, features_tensor, uncertainty_scores
        )
        
        merged_tokens = merged_result["tokens"]
        merged_features = merged_result["features"]
        merge_indices = merged_result["merge_indices"]
        
        # Calculate speedup
        original_count = len(tokens)
        merged_count = len(merged_tokens)
        speedup = original_count / max(merged_count, 1)
        
        # Update latency
        latency_ms = (time.time() - start_time) * 1000
        self.latency_history.append(latency_ms)
        self.tokens_processed += original_count
        
        return {
            "tokens": merged_tokens.numpy().tolist(),
            "features": merged_features.numpy().tolist(),
            "uncertainty_map": uncertainty_map,
            "tokens_merged": original_count - merged_count,
            "merge_ratio": merged_count / original_count,
            "speedup": float(speedup),
            "latency_ms": float(latency_ms),
            "original_token_count": original_count,
            "merged_token_count": merged_count
        }
    
    def _create_uncertainty_map(self, geometry: List[List[float]], 
                                uncertainty_scores: np.ndarray) -> Dict[str, Any]:
        """Create uncertainty map aligned with 3D geometry"""
        return {
            "points": geometry,
            "uncertainties": uncertainty_scores.tolist(),
            "high_uncertainty_regions": [
                {
                    "point": geometry[i],
                    "uncertainty": float(uncertainty_scores[i])
                }
                for i in range(len(geometry))
                if uncertainty_scores[i] > self.uncertainty_threshold
            ]
        }
    
    def _merge_tokens(self, tokens: torch.Tensor, features: torch.Tensor,
                     uncertainty_scores: np.ndarray) -> Dict[str, Any]:
        """
        Merge tokens based on uncertainty scores
        Low-uncertainty tokens are merged with neighbors
        """
        # Sort tokens by uncertainty (low to high)
        sorted_indices = np.argsort(uncertainty_scores)
        sorted_tokens = tokens[sorted_indices]
        sorted_features = features[sorted_indices]
        sorted_uncertainties = uncertainty_scores[sorted_indices]
        
        # Keep high-uncertainty tokens (above threshold)
        high_uncertainty_mask = sorted_uncertainties > self.uncertainty_threshold
        high_uncertainty_tokens = sorted_tokens[high_uncertainty_mask]
        high_uncertainty_features = sorted_features[high_uncertainty_mask]
        
        # Merge low-uncertainty tokens
        low_uncertainty_tokens = sorted_tokens[~high_uncertainty_mask]
        low_uncertainty_features = sorted_features[~high_uncertainty_mask]
        
        merged_low_tokens = []
        merged_low_features = []
        merge_indices = []
        
        # Merge low-uncertainty tokens in groups
        merge_group_size = 2
        for i in range(0, len(low_uncertainty_tokens), merge_group_size):
            group_tokens = low_uncertainty_tokens[i:i+merge_group_size]
            group_features = low_uncertainty_features[i:i+merge_group_size]
            
            if len(group_tokens) > 1:
                # Merge by averaging and passing through merge network
                merged_token = torch.mean(group_tokens, dim=0)
                merged_feature = torch.mean(group_features, dim=0)
                
                # Use merge network for better fusion
                if len(group_tokens) == 2:
                    concat = torch.cat([group_tokens[0], group_tokens[1]])
                    merged_token = self.merge_network(concat)
                
                merged_low_tokens.append(merged_token)
                merged_low_features.append(merged_feature)
                merge_indices.append(list(range(i, min(i+merge_group_size, len(low_uncertainty_tokens)))))
            else:
                merged_low_tokens.append(group_tokens[0])
                merged_low_features.append(group_features[0])
        
        # Combine high and merged low tokens
        if len(merged_low_tokens) > 0:
            all_tokens = torch.cat([
                high_uncertainty_tokens,
                torch.stack(merged_low_tokens)
            ], dim=0)
            all_features = torch.cat([
                high_uncertainty_features,
                torch.stack(merged_low_features)
            ], dim=0)
        else:
            all_tokens = high_uncertainty_tokens
            all_features = high_uncertainty_features
        
        return {
            "tokens": all_tokens,
            "features": all_features,
            "merge_indices": merge_indices
        }
    
    def get_current_fps(self) -> float:
        """Get current FPS based on latency history"""
        if len(self.latency_history) == 0:
            return 0.0
        avg_latency = np.mean(self.latency_history)
        return 1000.0 / max(avg_latency, 1.0)
    
    def get_avg_latency(self) -> float:
        """Get average latency in ms"""
        if len(self.latency_history) == 0:
            return 0.0
        return float(np.mean(self.latency_history))
    
    def get_tokens_processed(self) -> int:
        """Get total tokens processed"""
        return self.tokens_processed
    
    def get_speedup(self) -> float:
        """Get average speedup factor"""
        if len(self.latency_history) == 0:
            return 1.0
        avg_latency = np.mean(self.latency_history)
        return self.base_latency_ms / max(avg_latency, 1.0)

