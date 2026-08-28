import numpy as np
import json
import os
from typing import Optional, Tuple

class FaceRecognitionService:
    """Simplified face recognition service (placeholder for actual face recognition)"""
    
    def __init__(self):
        self.face_database = {}
        self.database_file = "face_database.json"
        self._load_database()
    
    def _load_database(self):
        """Load face database from file"""
        if os.path.exists(self.database_file):
            try:
                with open(self.database_file, 'r') as f:
                    self.face_database = json.load(f)
            except Exception as e:
                print(f"Error loading face database: {e}")
                self.face_database = {}
    
    def _save_database(self):
        """Save face database to file"""
        try:
            with open(self.database_file, 'w') as f:
                json.dump(self.face_database, f)
        except Exception as e:
            print(f"Error saving face database: {e}")
    
    def encode_face_from_array(self, image_array: np.ndarray) -> Optional[np.ndarray]:
        """
        Encode face from image array (placeholder implementation)
        In production, this would use actual face recognition library
        """
        try:
            # This is a placeholder - in production, use face_recognition.face_encodings()
            # For now, we'll create a simple hash-based encoding
            import hashlib
            image_bytes = image_array.tobytes()
            hash_obj = hashlib.sha256(image_bytes)
            hash_hex = hash_obj.hexdigest()
            
            # Convert hash to numeric array
            encoding = np.array([int(hash_hex[i:i+2], 16) for i in range(0, min(len(hash_hex), 128), 2)])
            
            # Pad or truncate to fixed length
            if len(encoding) < 128:
                encoding = np.pad(encoding, (0, 128 - len(encoding)))
            else:
                encoding = encoding[:128]
            
            return encoding.astype(np.float64)
            
        except Exception as e:
            print(f"Error encoding face: {e}")
            return None
    
    def register_face(self, employee_id: str, face_encoding: np.ndarray) -> bool:
        """Register face for an employee"""
        try:
            # Convert numpy array to list for JSON serialization
            encoding_list = face_encoding.tolist()
            self.face_database[employee_id] = encoding_list
            self._save_database()
            return True
        except Exception as e:
            print(f"Error registering face: {e}")
            return False
    
    def recognize_face(self, face_encoding: np.ndarray) -> Tuple[Optional[str], float]:
        """
        Recognize face from encoding (placeholder implementation)
        Returns (employee_id, distance)
        """
        try:
            best_match = None
            best_distance = float('inf')
            
            encoding_list = face_encoding.tolist()
            
            for employee_id, stored_encoding in self.face_database.items():
                # Simple Euclidean distance as placeholder
                distance = np.linalg.norm(np.array(encoding_list) - np.array(stored_encoding))
                
                if distance < best_distance:
                    best_distance = distance
                    best_match = employee_id
            
            # Threshold for recognition (placeholder value)
            threshold = 50.0
            
            if best_distance < threshold:
                return best_match, best_distance
            else:
                return None, best_distance
                
        except Exception as e:
            print(f"Error recognizing face: {e}")
            return None, float('inf')
    
    def remove_face(self, employee_id: str) -> bool:
        """Remove face registration for an employee"""
        try:
            if employee_id in self.face_database:
                del self.face_database[employee_id]
                self._save_database()
                return True
            return False
        except Exception as e:
            print(f"Error removing face: {e}")
            return False
    
    def get_all_registered_employees(self) -> list:
        """Get list of all registered employee IDs"""
        return list(self.face_database.keys())
