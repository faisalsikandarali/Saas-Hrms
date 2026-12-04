import axios from 'axios'

// Get the current hostname (supports localhost, local network IP, custom VITE_API_URL, and production domains)
const getBaseUrl = (defaultPort) => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '')
  }

  const hostname = window.location.hostname
  const protocol = window.location.protocol
  const isIP = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1'

  // If accessing from a tunnel domain (like localtunnel or ngrok),
  // return empty string so relative URLs go through Vite's dev server proxy
  if (!isIP && !isLocalhost) {
    return ''
  }

  return `${protocol}//${hostname}:${defaultPort}`
}

const API_BASE_URL = getBaseUrl(5000)
const NODE_API_BASE_URL = getBaseUrl(5000)
const FACE_API_BASE_URL = getBaseUrl(8001)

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
