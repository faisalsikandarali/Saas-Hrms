import cv2
import numpy as np
from typing import Optional, Tuple

class CameraService:
    def __init__(self, camera_index: int = 0):
        self.camera_index = camera_index
        self.cap = None
    
    def start_camera(self) -> bool:
        """Start the camera"""
        try:
            self.cap = cv2.VideoCapture(self.camera_index)
            if not self.cap.isOpened():
                print("Error: Could not open camera")
                return False
            return True
        except Exception as e:
            print(f"Error starting camera: {e}")
            return False
    
    def stop_camera(self):
        """Stop the camera"""
        if self.cap is not None:
            self.cap.release()
            self.cap = None
    
    def capture_frame(self) -> Optional[np.ndarray]:
        """Capture a single frame"""
        if self.cap is None or not self.cap.isOpened():
            return None
        
        ret, frame = self.cap.read()
        if not ret:
            return None
        
        return frame
    
    def capture_image(self, save_path: str) -> bool:
        """Capture and save an image"""
        frame = self.capture_frame()
        if frame is None:
            return False
        
        cv2.imwrite(save_path, frame)
        return True
    
    def stream_frames(self):
        """Generator for streaming frames"""
        if self.cap is None or not self.cap.isOpened():
            return
        
        while True:
            frame = self.capture_frame()
            if frame is None:
                break
            
            ret, buffer = cv2.imencode('.jpg', frame)
            frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
    
    def display_camera_with_detection(self, face_locations: list, face_names: list = None):
        """Display camera feed with face detection boxes"""
        if self.cap is None or not self.cap.isOpened():
            return
        
        while True:
            frame = self.capture_frame()
            if frame is None:
                break
            
            # Draw face detection boxes
            for (top, right, bottom, left), name in zip(face_locations, face_names or []):
                cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)
                cv2.putText(frame, name, (left, top - 10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
            
            cv2.imshow('Face Detection', frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        cv2.destroyAllWindows()
