/**
 * 微信小程序网络请求工具
 * 支持请求拦截、响应拦截、错误处理
 */

/**
 * API基础配置
 */
const CONFIG = {
  // 开发环境使用本地服务器
  baseURL: 'http://localhost:3000/api',
  // 生产环境需要配置实际服务器地址
  // baseURL: 'https://your-domain.com/api',

  // 超时时间
  timeout: 10000,

  // 家庭ID（每个家庭唯一的标识，用于数据隔离）
  // 在实际应用中，这应该从用户登录信息或配置中获取
  familyId: wx.getStorageSync('family_id') || 'default_family'
};

/**
 * 请求拦截器
 */
function requestInterceptor(config: any): any {
  // 添加family_id到请求参数
  if (!config.data) {
    config.data = {};
  }

  // 对于GET请求，family_id放在params中
  if (config.method === 'GET' && config.params) {
    config.params.family_id = CONFIG.familyId;
  } else if (config.method === 'GET') {
    config.params = { family_id: CONFIG.familyId };
  } else {
    // 对于POST/PUT/DELETE请求，family_id放在请求体中
    config.data.family_id = CONFIG.familyId;
  }

  // 添加时间戳防止缓存
  if (config.method === 'GET') {
    config.params = {
      ...config.params,
      _t: Date.now()
    };
  }

  console.log(`[请求] ${config.method} ${config.url}`, config.params || config.data);
  return config;
}

/**
 * 响应拦截器
 */
function responseInterceptor(response: any): any {
  const { statusCode, data } = response;

  console.log(`[响应] ${statusCode}`, data);

  // HTTP状态码检查
  if (statusCode >= 200 && statusCode < 300) {
    // 业务状态码检查
    if (data.success === false) {
      showError(data.message || '请求失败');
      return Promise.reject(data);
    }
    return data;
  } else {
    showError('网络请求失败');
    return Promise.reject({ statusCode, data });
  }
}

/**
 * 错误拦截器
 */
function errorInterceptor(error: any): any {
  console.error('[请求错误]', error);

  let message = '网络错误，请稍后重试';

  if (error.errMsg) {
    if (error.errMsg.includes('timeout')) {
      message = '请求超时，请检查网络连接';
    } else if (error.errMsg.includes('fail')) {
      message = '网络连接失败';
    }
  }

  showError(message);
  return Promise.reject(error);
}

/**
 * 显示错误提示
 */
function showError(message: string): void {
  wx.showToast({
    title: message,
    icon: 'none',
    duration: 2000
  });
}

/**
 * 封装wx.request
 */
function request(options: any): Promise<any> {
  return new Promise((resolve, reject) => {
    // 请求拦截
    const config = requestInterceptor({
      url: `${CONFIG.baseURL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      params: options.params || {},
      header: {
        'content-type': 'application/json',
        ...options.header
      },
      timeout: options.timeout || CONFIG.timeout
    });

    // 发起请求
    wx.request({
      url: config.url,
      method: config.method,
      data: config.method === 'GET' ? config.params : config.data,
      header: config.header,
      timeout: config.timeout,
      success: (res) => {
        responseInterceptor(res).then(resolve).catch(reject);
      },
      fail: (err) => {
        errorInterceptor(err).catch(reject);
      }
    });
  });
}

/**
 * 快捷方法
 */
const http = {
  get(url: string, params?: any, options?: any): Promise<any> {
    return request({
      url,
      method: 'GET',
      params,
      ...options
    });
  },

  post(url: string, data?: any, options?: any): Promise<any> {
    return request({
      url,
      method: 'POST',
      data,
      ...options
    });
  },

  put(url: string, data?: any, options?: any): Promise<any> {
    return request({
      url,
      method: 'PUT',
      data,
      ...options
    });
  },

  delete(url: string, params?: any, options?: any): Promise<any> {
    return request({
      url,
      method: 'DELETE',
      params,
      ...options
    });
  },

  /**
   * 设置家庭ID
   */
  setFamilyId(familyId: string): void {
    CONFIG.familyId = familyId;
    wx.setStorageSync('family_id', familyId);
    console.log('[配置] 家庭ID已设置:', familyId);
  },

  /**
   * 获取当前家庭ID
   */
  getFamilyId(): string {
    return CONFIG.familyId;
  },

  /**
   * 设置API基础URL
   */
  setBaseURL(url: string): void {
    CONFIG.baseURL = url;
    console.log('[配置] API地址已更新:', url);
  }
};

export default http;
