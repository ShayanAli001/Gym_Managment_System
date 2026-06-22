import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
})

export function getApiErrorMessage(error, fallbackMessage = 'Something went wrong.') {
  return error?.response?.data?.message || error?.message || fallbackMessage
}

export function getApiAssetUrl(assetPath) {
  if (!assetPath) {
    return ''
  }

  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath
  }

  if (assetPath.startsWith('blob:')) {
    return assetPath
  }

  if (assetPath.startsWith('/uploads')) {
    return `${API_BASE_URL}${assetPath}`
  }

  if (assetPath.startsWith('/trainer-images')) {
    return assetPath
  }

  return `${API_BASE_URL}/${assetPath.replace(/^\/+/, '')}`
}