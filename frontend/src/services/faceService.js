import { nodeApi } from './api'

export const faceService = {
  registerFace: (employeeId, image) => {
    const formData = new FormData()
    formData.append('employee_id', employeeId)
    formData.append('image', image)
    return nodeApi.post('/api/face/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  recognizeFace: (image) => {
    const formData = new FormData()
    formData.append('image', image)
    return nodeApi.post('/api/face/recognize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  startCamera: () => nodeApi.get('/api/face/camera/start'),
  
  stopCamera: () => nodeApi.get('/api/face/camera/stop'),
  
  captureFromCamera: (employeeId) => {
    const formData = new FormData()
    formData.append('employee_id', employeeId)
    return nodeApi.post('/api/face/camera/capture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  removeFace: (employeeId) => nodeApi.delete(`/api/face/${employeeId}`),
  
  getRegisteredFaces: () => nodeApi.get('/api/face/registered')
}
