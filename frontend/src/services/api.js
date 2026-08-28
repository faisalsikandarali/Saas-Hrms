import axios from 'axios'

// Get the current hostname (supports both localhost and network access)
const getBaseUrl = (defaultPort) => {
  const hostname = window.location.hostname
  const protocol = window.location.protocol
  // If accessing from network, use the same hostname but different port
  // If localhost, use localhost
  return `${protocol}//${hostname}:${defaultPort}`
}

const API_BASE_URL = getBaseUrl(5000)
const NODE_API_BASE_URL = getBaseUrl(5000)
const FACE_API_BASE_URL = getBaseUrl(5000)

// Python Backend API
const pythonApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Node.js Backend API
const nodeApi = axios.create({
  baseURL: NODE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Face Recognition API
const faceApi = axios.create({
  baseURL: FACE_API_BASE_URL,
  headers: {
    'Content-Type': 'multipart/form-data'
  }
})

// Add token to requests
const addToken = (config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}

pythonApi.interceptors.request.use(addToken)
nodeApi.interceptors.request.use(addToken)

export { pythonApi, nodeApi, faceApi }
