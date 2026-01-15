/**
 * 本地存储工具函数
 * 封装微信小程序存储 API，提供类型安全
 */

// 存储键名常量
export const STORAGE_KEYS = {
  CURRENT_BABY_ID: 'current_baby_id',
  BABIES: 'babies',
  RECORDS: 'records',
  GROWTH_RECORDS: 'growth_records',
  USER_INFO: 'user_info'
} as const;

/**
 * 获取当前选中的宝宝 ID
 * @returns 宝宝 ID，如果不存在则返回 null
 */
export function getCurrentBabyId(): string | null {
  try {
    const babyId = wx.getStorageSync(STORAGE_KEYS.CURRENT_BABY_ID);
    return babyId || null;
  } catch (error) {
    console.error('获取当前宝宝 ID 失败:', error);
    return null;
  }
}

/**
 * 设置当前选中的宝宝 ID
 * @param babyId 宝宝 ID
 */
export function setCurrentBabyId(babyId: string): void {
  try {
    wx.setStorageSync(STORAGE_KEYS.CURRENT_BABY_ID, babyId);
  } catch (error) {
    console.error('设置当前宝宝 ID 失败:', error);
    wx.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
}

/**
 * 通用存储封装 - 设置数据
 * @param key 键名
 * @param value 值
 */
export function setItem<T>(key: string, value: T): void {
  try {
    wx.setStorageSync(key, value);
  } catch (error) {
    console.error(`存储数据失败 [${key}]:`, error);
    wx.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
}

/**
 * 通用存储封装 - 获取数据
 * @param key 键名
 * @returns 值，如果不存在则返回 null
 */
export function getItem<T>(key: string): T | null {
  try {
    const value = wx.getStorageSync(key);
    return value !== '' ? value : null;
  } catch (error) {
    console.error(`获取数据失败 [${key}]:`, error);
    return null;
  }
}

/**
 * 删除数据
 * @param key 键名
 */
export function removeItem(key: string): void {
  try {
    wx.removeStorageSync(key);
  } catch (error) {
    console.error(`删除数据失败 [${key}]:`, error);
  }
}

/**
 * 清空所有数据
 * @warning 慎用，会清除所有本地存储
 */
export function clearAll(): void {
  try {
    wx.clearStorageSync();
  } catch (error) {
    console.error('清空存储失败:', error);
    wx.showToast({
      title: '清空失败',
      icon: 'none'
    });
  }
}

/**
 * 获取存储信息
 * @returns 存储信息
 */
export function getStorageInfo(): WechatMiniprogram.GetStorageInfoSyncCallbackResult {
  try {
    return wx.getStorageInfoSync();
  } catch (error) {
    console.error('获取存储信息失败:', error);
    return {
      keys: [],
      currentSize: 0,
      limitSize: 10 * 1024 * 1024 // 10MB
    };
  }
}

/**
 * 异步存储数据
 * @param key 键名
 * @param value 值
 */
export async function setItemAsync<T>(key: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.setStorage({
      key,
      data: value,
      success: () => resolve(),
      fail: (error) => {
        console.error(`异步存储失败 [${key}]:`, error);
        reject(error);
      }
    });
  });
}

/**
 * 异步获取数据
 * @param key 键名
 * @returns 值
 */
export async function getItemAsync<T>(key: string): Promise<T | null> {
  return new Promise((resolve, reject) => {
    wx.getStorage({
      key,
      success: (res) => resolve(res.data as T),
      fail: (error) => {
        if (error.errMsg.includes('data not found')) {
          resolve(null);
        } else {
          console.error(`异步获取失败 [${key}]:`, error);
          reject(error);
        }
      }
    });
  });
}

/**
 * 检查存储空间是否充足
 * @param estimatedSize 预估需要存储的大小（字节）
 * @returns 是否有足够空间
 */
export function hasEnoughSpace(estimatedSize: number): boolean {
  try {
    const info = getStorageInfo();
    const availableSpace = info.limitSize - info.currentSize;
    return availableSpace >= estimatedSize;
  } catch (error) {
    console.error('检查存储空间失败:', error);
    return false;
  }
}

/**
 * 导出所有数据（用于备份）
 * @returns 所有存储的数据
 */
export function exportAllData(): Record<string, any> {
  try {
    const info = getStorageInfo();
    const data: Record<string, any> = {};

    info.keys.forEach(key => {
      data[key] = getItem(key);
    });

    return data;
  } catch (error) {
    console.error('导出数据失败:', error);
    return {};
  }
}

/**
 * 导入数据（用于恢复）
 * @param data 要导入的数据
 */
export function importData(data: Record<string, any>): void {
  try {
    Object.keys(data).forEach(key => {
      setItem(key, data[key]);
    });
    wx.showToast({
      title: '导入成功',
      icon: 'success'
    });
  } catch (error) {
    console.error('导入数据失败:', error);
    wx.showToast({
      title: '导入失败',
      icon: 'none'
    });
  }
}
