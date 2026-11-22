import { nodeApi } from './api'

export const faceService = {
  registerFace: (employeeId, image, sampleIndex = 0) => {
    if (typeof image === 'string') {
      return nodeApi.post('/api/face/register', {
        employee_id: employeeId,
        image_base64: image,
        sample_index: sampleIndex
      })
    }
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
    if (typeof image === 'string') {
      return nodeApi.post('/api/face/recognize', { image_base64: image })
    }
    const formData = new FormData()
    formData.append('image', image)
    return nodeApi.post('/api/face/recognize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  attendanceCheckIn: (image, employeeId = null, action = null) => {
    if (typeof image === 'string') {
      return nodeApi.post('/api/face/checkin', { 
        image_base64: image,
        employeeId: employeeId,
        targetEmployeeId: employeeId,
        action: action
      })
    }
    const formData = new FormData()
    formData.append('image', image)
    if (employeeId) formData.append('employeeId', employeeId)
    if (action) formData.append('action', action)
    return nodeApi.post('/api/face/checkin', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  verifyFace: (employeeId, image) => {
    if (typeof image === 'string') {
      return nodeApi.post('/api/face/verify', { employee_id: employeeId, image_base64: image })
    }
    const formData = new FormData()
    formData.append('employee_id', employeeId)
    formData.append('image', image)
    return nodeApi.post('/api/face/verify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  startCamera: () => nodeApi.get('/api/face/camera/start'),
  stopCamera: () => nodeApi.get('/api/face/camera/stop'),
  removeFace: (employeeId) => nodeApi.delete(`/api/face/${employeeId}`),
  getRegisteredFaces: () => nodeApi.get('/api/face/registered'),
  getStatus: () => nodeApi.get('/api/face/status'),

  // Self-Service Face Enrollment Link
  generateEnrollmentLink: (employeeId) => nodeApi.post(`/api/face/enrollment-link/${employeeId}`),
  verifyEnrollmentToken: (token) => nodeApi.get(`/api/face/enrollment-link/verify/${token}`),
  selfEnrollFace: (token, payload) => {
    if (typeof payload === 'string') {
      return nodeApi.post(`/api/face/self-enroll/${token}`, { image_base64: payload });
    }
    if (Array.isArray(payload)) {
      return nodeApi.post(`/api/face/self-enroll/${token}`, { samples: payload, isUpdate: true });
    }
    if (payload && typeof payload === 'object' && !(payload instanceof FormData)) {
      return nodeApi.post(`/api/face/self-enroll/${token}`, payload);
    }
    return nodeApi.post(`/api/face/self-enroll/${token}`, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
}
