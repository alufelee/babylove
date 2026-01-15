/**
 * API配置管理
 * 支持Mock API和真实API的切换
 */

import { api as mockApi, USE_REAL_API, switchToRealAPI } from '../services/mock-api';
import { api as realApi } from '../services/real-api';
import http from '../utils/request';

/**
 * API模式
 */
export enum ApiMode {
  Mock = 'mock',      // 使用Mock数据
  Real = 'real'       // 使用真实后端API
}

/**
 * API配置
 */
const API_CONFIG = {
  // 当前模式（默认使用Mock）
  mode: ApiMode.Mock,

  // 后端服务器地址
  baseURL: 'http://localhost:3000/api',

  // 家庭ID（用于数据隔离）
  familyId: 'default_family',

  /**
   * 设置API模式
   */
  setMode(mode: ApiMode): void {
    this.mode = mode;

    if (mode === ApiMode.Real) {
      // 配置真实API
      http.setBaseURL(this.baseURL);
      http.setFamilyId(this.familyId);
      console.log('[API] 切换到真实API模式');
    } else {
      console.log('[API] 切换到Mock API模式');
    }

    // 保存配置
    wx.setStorageSync('api_mode', mode);
  },

  /**
   * 获取当前模式
   */
  getMode(): ApiMode {
    const savedMode = wx.getStorageSync('api_mode');
    return savedMode || this.mode;
  },

  /**
   * 设置后端服务器地址
   */
  setBaseURL(url: string): void {
    this.baseURL = url;
    if (this.getMode() === ApiMode.Real) {
      http.setBaseURL(url);
    }
    wx.setStorageSync('api_base_url', url);
  },

  /**
   * 设置家庭ID
   */
  setFamilyId(familyId: string): void {
    this.familyId = familyId;
    http.setFamilyId(familyId);
    wx.setStorageSync('family_id', familyId);
  }
};

/**
 * 导出的API（根据模式自动切换）
 */
export const api = {
  /**
   * 宝宝API
   */
  get baby() {
    return API_CONFIG.getMode() === ApiMode.Real ? realApi.baby : mockApi.baby;
  },

  /**
   * 记录API
   */
  get record() {
    return API_CONFIG.getMode() === ApiMode.Real ? realApi.record : mockApi.record;
  },

  /**
   * 成长API
   */
  get growth() {
    return API_CONFIG.getMode() === ApiMode.Real ? realApi.growth : mockApi.growth;
  }
};

/**
 * API配置管理器
 */
export const apiConfig = {
  /**
   * 初始化API配置
   */
  init(): void {
    // 读取保存的配置
    const savedMode = wx.getStorageSync('api_mode');
    if (savedMode) {
      API_CONFIG.setMode(savedMode as ApiMode);
    }

    const savedBaseURL = wx.getStorageSync('api_base_url');
    if (savedBaseURL) {
      API_CONFIG.setBaseURL(savedBaseURL);
    }

    const savedFamilyId = wx.getStorageSync('family_id');
    if (savedFamilyId) {
      API_CONFIG.setFamilyId(savedFamilyId);
    }
  },

  /**
   * 切换到Mock模式
   */
  useMock(): void {
    API_CONFIG.setMode(ApiMode.Mock);
  },

  /**
   * 切换到真实API模式
   */
  useReal(baseURL?: string, familyId?: string): void {
    if (baseURL) {
      API_CONFIG.setBaseURL(baseURL);
    }
    if (familyId) {
      API_CONFIG.setFamilyId(familyId);
    }
    API_CONFIG.setMode(ApiMode.Real);
  },

  /**
   * 获取当前模式
   */
  getCurrentMode(): ApiMode {
    return API_CONFIG.getMode();
  },

  /**
   * 获取当前配置
   */
  getConfig(): {
    mode: ApiMode;
    baseURL: string;
    familyId: string;
  } {
    return {
      mode: API_CONFIG.getMode(),
      baseURL: API_CONFIG.baseURL,
      familyId: API_CONFIG.familyId
    };
  }
};

// 自动初始化
apiConfig.init();

export default apiConfig;
