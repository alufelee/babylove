/**
 * 生长数据服务
 * 封装生长曲线相关的业务逻辑
 */

import { api } from './mock-api';
import { getCurrentBabyId } from '../utils/storage';
import { calculateActualAge, calculateCorrectedAge } from '../utils/date-util';
import type {
  GrowthRecord,
  ChartDataPoint,
  AddGrowthParams,
  ChartType,
  AgeType
} from '../types/growth';
import type { BabyProfile } from '../types/baby';

/**
 * 生长服务类
 */
class GrowthService {
  /**
   * 获取所有生长记录
   */
  async getList(): Promise<GrowthRecord[]> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return [];
      }

      const records = await api.growth.getList(babyId);
      return records;
    } catch (error) {
      console.error('获取生长记录失败:', error);
      return [];
    }
  }

  /**
   * 获取最新生长记录
   */
  async getLatest(): Promise<GrowthRecord | null> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return null;
      }

      const record = await api.growth.getLatest(babyId);
      return record;
    } catch (error) {
      console.error('获取最新生长记录失败:', error);
      return null;
    }
  }

  /**
   * 添加生长记录
   */
  async add(params: AddGrowthParams): Promise<boolean> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        wx.showToast({ title: '请先选择宝宝', icon: 'none' });
        return false;
      }

      await api.growth.add({
        ...params,
        babyId
      });

      wx.showToast({
        title: '记录成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('添加生长记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 更新生长记录
   */
  async update(id: string, data: Partial<GrowthRecord>): Promise<boolean> {
    try {
      await api.growth.update(id, data);
      wx.showToast({
        title: '更新成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('更新生长记录失败:', error);
      wx.showToast({
        title: '更新失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 删除生长记录
   */
  async delete(id: string): Promise<boolean> {
    try {
      await api.growth.delete(id);
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('删除生长记录失败:', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 获取曲线图表数据
   */
  async getChartData(
    type: ChartType = 'height',
    ageType: AgeType = 'actual'
  ): Promise<ChartDataPoint[]> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return [];
      }

      const data = await api.growth.getChartData(babyId, type, ageType);
      return data;
    } catch (error) {
      console.error('获取图表数据失败:', error);
      return [];
    }
  }

  /**
   * 计算宝宝当前月龄信息
   */
  calculateAgeInfo(baby: BabyProfile, recordDate?: Date): {
    actualAge: string;
    correctedAge?: string;
    isPremature: boolean;
  } {
    const date = recordDate || new Date();

    const actualAge = calculateActualAge(baby.birthDate, date);
    const isPremature = baby.dueDate > baby.birthDate;

    let correctedAge: string | undefined;
    if (isPremature) {
      const correctedAgeObj = calculateCorrectedAge(baby.dueDate, date);
      correctedAge = correctedAgeObj.displayText;
    }

    return {
      actualAge: actualAge.displayText,
      correctedAge,
      isPremature
    };
  }

  /**
   * 获取生长数据单位
   */
  getUnit(type: ChartType): string {
    switch (type) {
      case 'height':
      case 'headCircumference':
        return 'cm';
      case 'weight':
        return 'kg';
      default:
        return '';
    }
  }

  /**
   * 获取图表类型名称
   */
  getTypeName(type: ChartType): string {
    switch (type) {
      case 'height':
        return '身高';
      case 'weight':
        return '体重';
      case 'headCircumference':
        return '头围';
      default:
        return '';
    }
  }

  /**
   * 格式化生长数据显示
   */
  formatGrowthValue(type: ChartType, value: number): string {
    const unit = this.getUnit(type);
    return `${value}${unit}`;
  }

  /**
   * 判断生长数据是否正常（简单判断）
   * @warning 实际应使用 WHO 标准曲线对比
   */
  isGrowthNormal(type: ChartType, ageInMonths: number, value: number): boolean {
    // 简单范围判断（非精确，仅供参考）
    switch (type) {
      case 'height':
        // 身高范围：45-100cm
        return value >= 45 && value <= 100;
      case 'weight':
        // 体重范围：2-20kg
        return value >= 2 && value <= 20;
      case 'headCircumference':
        // 头围范围：30-50cm
        return value >= 30 && value <= 50;
      default:
        return true;
    }
  }
}

// 导出单例
export const growthService = new GrowthService();
