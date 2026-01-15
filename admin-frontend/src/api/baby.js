import request from '../utils/request'

/**
 * 获取宝宝列表
 */
export function getBabiesAPI() {
  return request({
    url: '/babies',
    method: 'GET'
  })
}

/**
 * 添加宝宝
 */
export function addBabyAPI(data) {
  return request({
    url: '/babies',
    method: 'POST',
    data
  })
}

/**
 * 更新宝宝信息
 */
export function updateBabyAPI(id, data) {
  return request({
    url: `/babies/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除宝宝
 */
export function deleteBabyAPI(id) {
  return request({
    url: `/babies/${id}`,
    method: 'DELETE'
  })
}
