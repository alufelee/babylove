import request from '../utils/request'

/**
 * 获取统计数据
 */
export function getStatsAPI() {
  return request({
    url: '/stats',
    method: 'GET'
  })
}
