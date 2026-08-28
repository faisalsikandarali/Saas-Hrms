from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import io
from PIL import Image
from face_recognition_service import FaceRecognitionService
from camera_service import CameraService
from backend_client import backend_client
import os
import json

app = FastAPI(title="Face Scan Service", version="1.0.0")

# CORS middleware - Allow all origins for network access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for network access
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
face_service = FaceRecognitionService()
camera_service = CameraService()

# Create uploads directory
os.makedirs("uploads", exist_ok=True)
os.makedirs("captured_faces", exist_ok=True)

@app.get("/")
def root():
    return {"message": "Face Scan Service is running"}

@app.post("/api/face/register")
async def register_face(
    employee_id: str = Form(...),
    image: UploadFile = File(...)
):
    """Register face for an employee"""
    try:
        # Verify employee exists in main backend
        if not backend_client.verify_employee(employee_id):
            raise HTTPException(status_code=404, detail="Employee not found in HRMS system")
        
        # Read image file
        contents = await image.read()
        
        # Convert to PIL Image
        pil_image = Image.open(io.BytesIO(contents))
        pil_image = pil_image.convert('RGB')
        
        # Convert to numpy array
        image_array = np.array(pil_image)
        
        # Encode face
        face_encoding = face_service.encode_face_from_array(image_array)
        
        if face_encoding is None:
            raise HTTPException(status_code=400, detail="No face detected in image")
        
        # Register face
        success = face_service.register_face(employee_id, face_encoding)
        
        if success:
            # Save image for reference
            image_path = f"captured_faces/{employee_id}.jpg"
            pil_image.save(image_path)
            
            # Update employee face data in main backend
            face_data_str = json.dumps(face_encoding.tolist())
            backend_client.update_employee_face_data(employee_id, face_data_str)
            
            return {"message": "Face registered successfully", "employee_id": employee_id}
        else:
            raise HTTPException(status_code=500, detail="Failed to register face")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.post("/api/face/recognize")
async def recognize_face(image: UploadFile = File(...)):
    """Recognize face from uploaded image"""
    try:
        # Read image file
        contents = await image.read()
        
        # Convert to PIL Image
        pil_image = Image.open(io.BytesIO(contents))
        pil_image = pil_image.convert('RGB')
        
        # Convert to numpy array
        image_array = np.array(pil_image)
        
        # Encode face
        face_encoding = face_service.encode_face_from_array(image_array)
        
        if face_encoding is None:
            raise HTTPException(status_code=400, detail="No face detected in image")
        
        # Recognize face
        employee_id, distance = face_service.recognize_face(face_encoding)
        
        if employee_id:
            # Mark attendance in main backend
            attendance_result = backend_client.mark_attendance(employee_id, "face_scan")
            
            return {
                "recognized": True,
                "employee_id": employee_id,
                "confidence": 1 - distance,
                "distance": distance,
                "attendance_marked": True if "error" not in attendance_result else False,
                "attendance_result": attendance_result
            }
        else:
            return {
                "recognized": False,
                "employee_id": None,
                "confidence": 0,
                "distance": distance,
                "attendance_marked": False
            }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/camera/start")
def start_camera():
    """Start camera for live face detection"""
    try:
        success = camera_service.start_camera()
        if success:
            return {"message": "Camera started successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to start camera")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/camera/stop")
def stop_camera():
    """Stop camera"""
    try:
        camera_service.stop_camera()
        return {"message": "Camera stopped successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/camera/stream")
def camera_stream():
    """Stream camera feed"""
    return StreamingResponse(
        camera_service.stream_frames(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )

@app.post("/api/face/camera/capture")
def capture_from_camera(employee_id: str = Form(...)):
    """Capture face from camera and register"""
    try:
        if camera_service.cap is None or not camera_service.cap.isOpened():
            camera_service.start_camera()
        
        # Capture frame
        frame = camera_service.capture_frame()
        if frame is None:
            raise HTTPException(status_code=500, detail="Failed to capture frame")
        
        # Encode face
        face_encoding = face_service.encode_face_from_array(frame)
        
        if face_encoding is None:
            raise HTTPException(status_code=400, detail="No face detected in frame")
        
        # Register face
        success = face_service.register_face(employee_id, face_encoding)
        
        if success:
            # Save image
            image_path = f"captured_faces/{employee_id}.jpg"
            cv2.imwrite(image_path, frame)
            
            return {"message": "Face captured and registered successfully", "employee_id": employee_id}
        else:
            raise HTTPException(status_code=500, detail="Failed to register face")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.delete("/api/face/{employee_id}")
def remove_face(employee_id: str):
    """Remove face registration for an employee"""
    try:
        success = face_service.remove_face(employee_id)
        if success:
            # Remove saved image
            image_path = f"captured_faces/{employee_id}.jpg"
            if os.path.exists(image_path):
                os.remove(image_path)
            
            return {"message": "Face removed successfully"}
        else:
            raise HTTPException(status_code=404, detail="Face not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/registered")
def get_registered_faces():
    """Get list of all registered employee IDs"""
    try:
        employee_ids = face_service.get_all_registered_employees()
        return {"employee_ids": employee_ids, "count": len(employee_ids)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
