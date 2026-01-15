import request from '../utils/request'

/**
 * 获取每日记录列表
 */
export function getRecordsAPI(params) {
  return request({
    url: '/records',
    method: 'GET',
    params
  })
}

/**
 * 获取记录详情
 */
export function getRecordDetailAPI(id) {
  return request({
    url: `/records/${id}`,
    method: 'GET'
  })
}

/**
 * 添加每日记录
 */
export function addRecordAPI(data) {
  return request({
    url: '/records',
    method: 'POST',
    data
  })
}

/**
 * 更新每日记录
 */
export function updateRecordAPI(id, data) {
  return request({
    url: `/records/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除每日记录
 */
export function deleteRecordAPI(id) {
  return request({
    url: `/records/${id}`,
    method: 'DELETE'
  })
}
