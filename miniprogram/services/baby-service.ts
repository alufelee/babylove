/**
 * 宝宝数据服务
 * 封装宝宝相关的业务逻辑
 */

import { api } from './mock-api';
import { setCurrentBabyId, getCurrentBabyId } from '../utils/storage';
import { calculateActualAge, calculateCorrectedAge } from '../utils/date-util';
import type { BabyProfile, AddBabyParams, UpdateBabyParams, AgeResult } from '../types/baby';

/**
 * 宝宝服务类
 */
class BabyService {
  /**
   * 获取所有宝宝列表
   */
  async getList(): Promise<BabyProfile[]> {
    try {
      const babies = await api.baby.getList();
      return babies;
    } catch (error) {
      console.error('获取宝宝列表失败:', error);
      wx.showToast({
        title: '获取数据失败',
        icon: 'none'
      });
      return [];
    }
  }

  /**
   * 获取当前选中的宝宝
   */
  async getCurrent(): Promise<BabyProfile | null> {
    try {
      // 先从本地存储获取当前宝宝ID
      let currentBabyId = getCurrentBabyId();

      if (!currentBabyId) {
        // 如果没有，从服务器获取列表并设置第一个为当前宝宝
        const babies = await this.getList();
        if (babies.length > 0) {
          const currentBaby = babies.find(b => b.currentBaby) || babies[0];
          currentBabyId = currentBaby.id;
          setCurrentBabyId(currentBabyId);
          return currentBaby;
        }
        return null;
      }

      // 从服务器获取完整的宝宝信息
      const babies = await this.getList();
      const currentBaby = babies.find(b => b.id === currentBabyId) || babies[0];

      if (currentBaby) {
        return currentBaby;
      }

      return null;
    } catch (error) {
      console.error('获取当前宝宝失败:', error);
      return null;
    }
  }

  /**
   * 根据ID获取宝宝
   */
  async getById(id: string): Promise<BabyProfile | null> {
    try {
      const babies = await this.getList();
      return babies.find(b => b.id === id) || null;
    } catch (error) {
      console.error('获取宝宝信息失败:', error);
      return null;
    }
  }

  /**
   * 添加宝宝
   */
  async add(params: AddBabyParams): Promise<boolean> {
    try {
      await api.baby.add(params);
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('添加宝宝失败:', error);
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 更新宝宝信息
   */
  async update(id: string, params: UpdateBabyParams): Promise<boolean> {
    try {
      await api.baby.update(id, params);
      wx.showToast({
        title: '更新成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('更新宝宝信息失败:', error);
      wx.showToast({
        title: '更新失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 删除宝宝
   */
  async delete(id: string): Promise<boolean> {
    try {
      await api.baby.delete(id);

      // 如果删除的是当前宝宝，清除本地存储
      const currentBabyId = getCurrentBabyId();
      if (currentBabyId === id) {
        setCurrentBabyId('');
      }

      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('删除宝宝失败:', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 切换当前宝宝
   */
  async switchCurrent(id: string): Promise<boolean> {
    try {
      await api.baby.switchCurrent(id);
      setCurrentBabyId(id);
      wx.showToast({
        title: '已切换',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('切换宝宝失败:', error);
      wx.showToast({
        title: '切换失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 计算宝宝的实际月龄
   */
  getActualAge(baby: BabyProfile): AgeResult {
    const now = new Date();
    return calculateActualAge(baby.birthDate, now);
  }

  /**
   * 计算宝宝的纠正月龄（早产儿）
   */
  getCorrectedAge(baby: BabyProfile): AgeResult | null {
    // 如果预产期晚于出生日期，说明是早产儿
    if (baby.dueDate > baby.birthDate) {
      const now = new Date();
      return calculateCorrectedAge(baby.dueDate, now);
    }
    return null;
  }

  /**
   * 判断是否为早产儿
   */
  isPremature(baby: BabyProfile): boolean {
    return baby.dueDate > baby.birthDate;
  }

  /**
   * 获取宝宝显示名称
   */
  getDisplayName(baby: BabyProfile): string {
    return baby.name || '宝宝';
  }

  /**
   * 获取宝宝头像URL
   */
  getAvatarUrl(baby: BabyProfile): string {
    if (baby.avatar) {
      return baby.avatar;
    }
    // 根据性别返回默认头像
    return baby.gender === 'male'
      ? '/assets/default-baby-boy.png'
      : '/assets/default-baby-girl.png';
  }
}

// 导出单例
export const babyService = new BabyService();
