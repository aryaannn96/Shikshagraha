import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('sg_token')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

// Only redirect on 401 if we actually have a token (i.e. it expired)
// Don't redirect on initial page load race conditions
api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    const token = localStorage.getItem('sg_token')
    if (token) {
      // Token exists but server rejected it — it's expired, clear and redirect
      localStorage.removeItem('sg_token')
      localStorage.removeItem('sg_user')
      window.location.href = '/'
    }
  }
  return Promise.reject(err)
})

export const authAPI = {
  login:    d => api.post('/auth/login', d),
  register: d => api.post('/auth/register', d),
  me:       () => api.get('/auth/me'),
}

export const gameAPI = {
  getQuestions:   (subject = 'All', difficulty = 'All', count = 8) =>
    api.get(`/game/questions?subject=${encodeURIComponent(subject)}&difficulty=${encodeURIComponent(difficulty)}&count=${count}`),
  validateAnswer: d  => api.post('/game/validate', d),
  saveSession:    d  => api.post('/game/session', d),
  getSessions:    () => api.get('/game/sessions'),
  getLeaderboard: () => api.get('/game/leaderboard'),
}

export const analyticsAPI = {
  getMyPerf: () => api.get('/analytics/my'),
}

export const adminAPI = {
  getQuestions:   ()       => api.get('/admin/questions'),
  addQuestion:    d        => api.post('/admin/questions', d),
  updateQuestion: (id, d)  => api.put(`/admin/questions/${id}`, d),
  deleteQuestion: id       => api.delete(`/admin/questions/${id}`),
  getStudents:    ()       => api.get('/admin/students'),
  getStudentPerf: id       => api.get(`/admin/students/${id}/performance`),
  getLeaderboard: ()       => api.get('/admin/leaderboard'),
}

export default api
