from fastapi import FastAPI, File, UploadFile, HTTPException, Form, Request
from fastapi.responses import StreamingResponse, HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from typing import Optional
import cv2
import numpy as np
import io
import base64
from PIL import Image
from face_recognition_service import FaceRecognitionService
from camera_service import CameraService
import os
import json

app = FastAPI(title="Face Scan Service", version="2.0.0")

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

# ----- TEST HTML PAGE -----
@app.get("/", response_class=HTMLResponse)
def test_page():
    """Serve the face recognition test page"""
    html_path = os.path.join(os.path.dirname(__file__), "templates", "test.html")
    if os.path.exists(html_path):
        with open(html_path, 'r', encoding='utf-8') as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse(content="<h1>Face Scan Service is running</h1><p>Template not found.</p>")

@app.get("/api/status")
@app.get("/api/face/status")
def status():
    return {
        "status": "running",
        "registered_faces": len(face_service.get_all_registered_employees()),
        "face_recognition_library": getattr(face_service, 'is_deep_learning_active', True),
        "model": "OpenCV YuNet + SFace (128-d DNN)",
        "deep_learning_active": getattr(face_service, 'is_deep_learning_active', False),
        "threshold_l2": getattr(face_service, 'NORM_L2_THRESHOLD', 1.05),
        "threshold_cosine": getattr(face_service, 'COSINE_THRESHOLD', 0.40)
    }

# ----- FACE REGISTRATION (supports JSON, Form, and File Upload) -----
@app.post("/api/face/register")
async def register_face(
    request: Request,
    employee_id: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    image_base64: Optional[str] = Form(None)
):
    """Register face for an employee - accepts file upload, base64 form, or JSON body"""
    try:
        content_type = request.headers.get("content-type", "")
        if "application/json" in content_type:
            try:
                body = await request.json()
                if not employee_id:
                    employee_id = body.get("employee_id") or body.get("employeeId")
                if not image_base64:
                    image_base64 = body.get("image_base64") or body.get("image")
            except Exception:
                pass

        if not employee_id:
            raise HTTPException(status_code=400, detail="Employee ID is required")

        pil_image = None
        if image and image.filename:
            contents = await image.read()
            pil_image = Image.open(io.BytesIO(contents))
        elif image_base64:
            if ',' in image_base64:
                image_base64 = image_base64.split(',')[1]
            image_data = base64.b64decode(image_base64)
            pil_image = Image.open(io.BytesIO(image_data))
        else:
            raise HTTPException(status_code=400, detail="No image provided")
        
        pil_image = pil_image.convert('RGB')
        image_array = np.array(pil_image)
        
        # Encode face using YuNet + SFace Deep Learning
        face_encoding = face_service.encode_face_from_array(image_array)
        
        if face_encoding is None:
            raise HTTPException(status_code=400, detail="No face detected in image. Make sure your face is clearly visible and well-lit.")
        
        # Register face in persistent store
        success = face_service.register_face(employee_id.strip().upper(), face_encoding)
        
        if success:
            image_path = f"captured_faces/{employee_id.strip().upper()}.jpg"
            pil_image.save(image_path)
            
            encoding_count = face_service.get_encoding_count(employee_id.strip().upper())
            
            return {
                "message": "Face registered successfully",
                "employee_id": employee_id.strip().upper(),
                "encoding_count": encoding_count
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to register face")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.post("/api/face/recognize")
async def recognize_face(
    request: Request,
    image: Optional[UploadFile] = File(None),
    image_base64: Optional[str] = Form(None)
):
    """Recognize face - accepts file upload, base64 form, or JSON body"""
    try:
        content_type = request.headers.get("content-type", "")
        if "application/json" in content_type:
            try:
                body = await request.json()
                if not image_base64:
                    image_base64 = body.get("image_base64") or body.get("image")
            except Exception:
                pass

        pil_image = None
        if image and image.filename:
            contents = await image.read()
            pil_image = Image.open(io.BytesIO(contents))
        elif image_base64:
            if ',' in image_base64:
                image_base64 = image_base64.split(',')[1]
            image_data = base64.b64decode(image_base64)
            pil_image = Image.open(io.BytesIO(image_data))
        else:
            raise HTTPException(status_code=400, detail="No image provided")
        
        pil_image = pil_image.convert('RGB')
        image_array = np.array(pil_image)
        
        # Encode face using YuNet + SFace
        face_encoding = face_service.encode_face_from_array(image_array)
        
        if face_encoding is None:
            return {
                "recognized": False,
                "employee_id": None,
                "confidence": 0,
                "distance": None,
                "message": "No face detected in image"
            }
        
        # Recognize face with deep neural network
        result = face_service.recognize_face(face_encoding)
        if len(result) == 4:
            employee_id, distance, confidence, cosine_sim = result
        else:
            employee_id, distance, confidence = result
            cosine_sim = 0.0
        
        threshold_l2 = getattr(face_service, 'NORM_L2_THRESHOLD', 1.05)
        threshold_cos = getattr(face_service, 'COSINE_THRESHOLD', 0.40)

        if employee_id:
            return {
                "recognized": True,
                "status": "PASS",
                "employee_id": employee_id,
                "confidence": round(confidence, 1),
                "distance": round(distance, 4),
                "cosine_similarity": round(cosine_sim, 4),
                "threshold_l2": threshold_l2,
                "threshold_cosine": threshold_cos,
                "model": "OpenCV YuNet + SFace (128-d DNN)",
                "message": f"Biometric Match Verified: {employee_id} ({confidence}% confidence)"
            }
        else:
            return {
                "recognized": False,
                "status": "FAIL",
                "employee_id": None,
                "confidence": round(confidence, 1) if confidence else 0,
                "distance": round(distance, 4) if distance and distance != float('inf') else None,
                "cosine_similarity": round(cosine_sim, 4),
                "threshold_l2": threshold_l2,
                "threshold_cosine": threshold_cos,
                "model": "OpenCV YuNet + SFace (128-d DNN)",
                "message": "Face not recognized in registered directory"
            }
            
    except HTTPException:
        raise
    except Exception as e:
        return {
            "recognized": False,
            "status": "ERROR",
            "employee_id": None,
            "confidence": 0,
            "message": f"Error: {str(e)}"
        }

@app.post("/api/face/detect")
async def detect_faces(
    image_base64: str = Form(...)
):
    """Detect faces in image and return locations (for real-time overlay)"""
    try:
        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]
        image_data = base64.b64decode(image_base64)
        pil_image = Image.open(io.BytesIO(image_data))
        pil_image = pil_image.convert('RGB')
        image_array = np.array(pil_image)
        
        # Detect faces
        locations = face_service.detect_faces(image_array)
        
        # Try to recognize each detected face
        results = []
        for loc in locations:
            top, right, bottom, left = loc
            # Get encoding for this face region
            face_encoding = face_service.encode_face_from_array(image_array)
            if face_encoding is not None:
                employee_id, distance, confidence = face_service.recognize_face(face_encoding)
                results.append({
                    "location": {"top": top, "right": right, "bottom": bottom, "left": left},
                    "recognized": employee_id is not None,
                    "employee_id": employee_id,
                    "confidence": round(confidence, 1)
                })
            else:
                results.append({
                    "location": {"top": top, "right": right, "bottom": bottom, "left": left},
                    "recognized": False,
                    "employee_id": None,
                    "confidence": 0
                })
        
        return {"faces": results, "count": len(results)}
        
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
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/registered")
def get_registered_faces():
    """Get list of all registered employee IDs"""
    try:
        employee_ids = face_service.get_all_registered_employees()
        faces_info = []
        for eid in employee_ids:
            count = face_service.get_encoding_count(eid)
            has_image = os.path.exists(f"captured_faces/{eid}.jpg")
            faces_info.append({
                "employee_id": eid,
                "encoding_count": count,
                "has_image": has_image
            })
        return {"faces": faces_info, "count": len(faces_info)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/api/face/image/{employee_id}")
def get_face_image(employee_id: str):
    """Get saved face image for an employee"""
    image_path = f"captured_faces/{employee_id}.jpg"
    if os.path.exists(image_path):
        with open(image_path, 'rb') as f:
            return StreamingResponse(io.BytesIO(f.read()), media_type="image/jpeg")
    raise HTTPException(status_code=404, detail="Image not found")

# ----- Camera Endpoints (server-side camera) -----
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

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Face Scan Service on http://0.0.0.0:8001")
    print("📱 Open http://localhost:8001 in your browser to test")
    uvicorn.run(app, host="0.0.0.0", port=8001)
