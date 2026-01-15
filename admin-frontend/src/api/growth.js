import request from '../utils/request'

/**
 * 获取成长数据列表
 */
export function getGrowthListAPI(params) {
  return request({
    url: '/growth',
    method: 'GET',
    params
  })
}

/**
 * 获取成长数据详情
 */
export function getGrowthDetailAPI(id) {
  return request({
    url: `/growth/${id}`,
    method: 'GET'
  })
}

/**
 * 添加成长数据
 */
export function addGrowthAPI(data) {
  return request({
    url: '/growth',
    method: 'POST',
    data
  })
}

/**
 * 更新成长数据
 */
export function updateGrowthAPI(id, data) {
  return request({
    url: `/growth/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除成长数据
 */
export function deleteGrowthAPI(id) {
  return request({
    url: `/growth/${id}`,
    method: 'DELETE'
  })
}
