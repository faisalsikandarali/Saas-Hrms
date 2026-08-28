import { useState, useRef } from 'react'
import { Camera, Upload, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { faceService } from '../services/faceService'
import './FaceRegistration.css'

const FaceRegistration = () => {
  const [employeeId, setEmployeeId] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [useCamera, setUseCamera] = useState(false)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
      setResult(null)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setUseCamera(true)
      }
    } catch (error) {
      console.error('Error accessing camera:', error)
      alert('Could not access camera. Please check permissions.')
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setUseCamera(false)
  }

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current
      const video = videoRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      
      canvas.toBlob((blob) => {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
        setImage(file)
        setPreview(URL.createObjectURL(file))
        stopCamera()
      }, 'image/jpeg')
    }
  }

  const handleRegister = async () => {
    if (!employeeId || !image) {
      alert('Please provide employee ID and image')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await faceService.registerFace(employeeId, image)

      setResult({ success: true, message: response.data.message })
      setImage(null)
      setPreview(null)
      setEmployeeId('')
    } catch (error) {
      setResult({ 
        success: false, 
        message: error.response?.data?.detail || 'Registration failed' 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRecognize = async () => {
    if (!image) {
      alert('Please provide an image')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await faceService.recognizeFace(image)

      if (response.data.recognized) {
        setResult({ 
          success: true, 
          message: `Face recognized! Employee ID: ${response.data.employee_id}`,
          employeeId: response.data.employee_id,
          confidence: (response.data.confidence * 100).toFixed(2)
        })
      } else {
        setResult({ 
          success: false, 
          message: 'Face not recognized in database' 
        })
      }
    } catch (error) {
      setResult({ 
        success: false, 
        message: error.response?.data?.detail || 'Recognition failed' 
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Face Registration</h1>
        <p className="text-gray-600">Register employee faces for biometric attendance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registration Form */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee ID
            </label>
            <input
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Enter employee ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Face Image
            </label>
            
            {!useCamera ? (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-400 mt-1">PNG, JPG up to 10MB</p>
                  </label>
                </div>

                <button
                  onClick={startCamera}
                  className="w-full flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Camera className="w-5 h-5" />
                  <span>Use Camera</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    className="w-full rounded-lg"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={captureImage}
                    className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Capture</span>
                  </button>
                  <button
                    onClick={stopCamera}
                    className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full rounded-lg"
              />
              <button
                onClick={() => {
                  setImage(null)
                  setPreview(null)
                  setResult(null)
                }}
                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex space-x-2">
            <button
              onClick={handleRegister}
              disabled={loading || !employeeId || !image}
              className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Register Face</span>
                </>
              )}
            </button>
            <button
              onClick={handleRecognize}
              disabled={loading || !image}
              className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5" />
                  <span>Recognize Face</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Result Panel */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Result</h2>
          
          {result ? (
            <div className={`p-4 rounded-lg ${
              result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start space-x-3">
                {result.success ? (
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                    {result.success ? 'Success' : 'Error'}
                  </p>
                  <p className={`text-sm mt-1 ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                    {result.message}
                  </p>
                  {result.confidence && (
                    <p className="text-sm mt-2 text-green-700">
                      Confidence: {result.confidence}%
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Camera className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Register or recognize a face to see results</p>
            </div>
          )}

          {/* Registered Employees */}
          <div className="mt-6">
            <h3 className="font-medium text-gray-800 mb-3">Registered Employees</h3>
            <div className="text-sm text-gray-600">
              <p>Use the face scan service to register employee faces for biometric attendance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FaceRegistration
