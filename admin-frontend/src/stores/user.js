import { defineStore } from 'pinia'
import { loginAPI, getProfileAPI } from '../api/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    userInfo: null
  }),

  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('admin_token', token)
    },

    clearToken() {
      this.token = ''
      localStorage.removeItem('admin_token')
    },

    async login(credentials) {
      const response = await loginAPI(credentials)
      if (response.success) {
        this.setToken(response.data.token)
        this.userInfo = response.data.user
        return true
      }
      return false
    },

    async fetchProfile() {
      const response = await getProfileAPI()
      if (response.success) {
        this.userInfo = response.data
        return true
      }
      return false
    },

    logout() {
      this.clearToken()
      this.userInfo = null
    }
  }
})
