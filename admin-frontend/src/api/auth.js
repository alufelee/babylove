import request from '../utils/request'

/**
 * 管理员登录
 */
export function loginAPI(data) {
  return request({
    url: '/auth/login',
    method: 'POST',
    data
  })
}

/**
 * 获取管理员信息
 */
export function getProfileAPI() {
  return request({
    url: '/auth/profile',
    method: 'GET'
  })
}

/**
 * 修改密码
 */
export function changePasswordAPI(data) {
  return request({
    url: '/auth/change-password',
    method: 'POST',
    data
  })
}
