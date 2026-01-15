/**
 * 记录数据服务
 * 封装记录相关的业务逻辑
 */

import { api } from './mock-api';
import { getCurrentBabyId } from '../utils/storage';
import { getTodayString, getRelativeDateDesc, formatDuration } from '../utils/date-util';
import type {
  DailyRecord,
  FeedingRecord,
  DiaperRecord,
  SleepRecord,
  PageParams,
  TodaySummary
} from '../types/record';

/**
 * 记录服务类
 */
class RecordService {
  /**
   * 获取指定日期的记录
   */
  async getByDate(date: string = getTodayString()): Promise<DailyRecord | null> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return null;
      }

      const record = await api.record.getByDate(babyId, date);
      return record;
    } catch (error) {
      console.error('获取记录失败:', error);
      return null;
    }
  }

  /**
   * 获取今日记录
   */
  async getToday(): Promise<DailyRecord | null> {
    return this.getByDate(getTodayString());
  }

  /**
   * 获取记录列表（分页）
   */
  async getList(page: number = 1, pageSize: number = 20): Promise<DailyRecord[]> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return [];
      }

      const result = await api.record.getList(babyId, { page, pageSize });
      return result.list;
    } catch (error) {
      console.error('获取记录列表失败:', error);
      return [];
    }
  }

  /**
   * 获取今日统计摘要
   */
  async getTodaySummary(): Promise<TodaySummary | null> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        return null;
      }

      const summary = await api.record.getTodaySummary(babyId, getTodayString());
      return summary;
    } catch (error) {
      console.error('获取今日统计失败:', error);
      return null;
    }
  }

  /**
   * 添加喝奶记录
   */
  async addFeeding(data: Omit<FeedingRecord, 'id'>): Promise<boolean> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        wx.showToast({ title: '请先选择宝宝', icon: 'none' });
        return false;
      }

      await api.record.add({
        babyId,
        date: getTodayString(),
        type: 'feeding',
        recordData: data as any
      });

      wx.showToast({
        title: '记录成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('添加喝奶记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 添加便便/小便记录
   */
  async addDiaper(data: Omit<DiaperRecord, 'id'>): Promise<boolean> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        wx.showToast({ title: '请先选择宝宝', icon: 'none' });
        return false;
      }

      await api.record.add({
        babyId,
        date: getTodayString(),
        type: 'diaper',
        recordData: data as any
      });

      wx.showToast({
        title: '记录成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('添加便便记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 添加睡眠记录
   */
  async addSleep(data: Omit<SleepRecord, 'id' | 'duration'>): Promise<boolean> {
    try {
      const babyId = getCurrentBabyId();
      if (!babyId) {
        wx.showToast({ title: '请先选择宝宝', icon: 'none' });
        return false;
      }

      // 计算睡眠时长
      const duration = this.calculateSleepDuration(data.startTime, data.endTime);

      await api.record.add({
        babyId,
        date: getTodayString(),
        type: 'sleep',
        recordData: { ...data, duration } as any
      });

      wx.showToast({
        title: '记录成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('添加睡眠记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 计算睡眠时长
   */
  calculateSleepDuration(startTime: string, endTime: string): number {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    return endMinutes - startMinutes;
  }

  /**
   * 格式化睡眠时长
   */
  formatSleepDuration(minutes: number): string {
    return formatDuration(minutes);
  }

  /**
   * 更新记录
   */
  async update(id: string, data: Partial<DailyRecord>): Promise<boolean> {
    try {
      await api.record.update(id, data);
      wx.showToast({
        title: '更新成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('更新记录失败:', error);
      wx.showToast({
        title: '更新失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 删除记录
   */
  async delete(id: string): Promise<boolean> {
    try {
      await api.record.delete(id);
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      return true;
    } catch (error) {
      console.error('删除记录失败:', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
      return false;
    }
  }

  /**
   * 获取相对日期描述
   */
  getRelativeDateDesc(dateStr: string): string {
    return getRelativeDateDesc(dateStr);
  }

  /**
   * 格式化记录列表显示
   */
  formatRecordForList(record: DailyRecord): {
    date: string;
    relativeDesc: string;
    feedingCount: number;
    sleepHours: string;
    diaperPoopCount: number;
    diaperPeeCount: number;
  } {
    const feedingCount = record.feeding.length;
    const sleepMinutes = record.sleep.reduce((sum, s) => sum + s.duration, 0);
    const sleepHours = this.formatSleepDuration(sleepMinutes);
    const diaperPoopCount = record.diaper.filter(d => d.type === 'poop').length;
    const diaperPeeCount = record.diaper.filter(d => d.type === 'pee').length;

    return {
      date: record.date,
      relativeDesc: this.getRelativeDateDesc(record.date),
      feedingCount,
      sleepHours,
      diaperPoopCount,
      diaperPeeCount
    };
  }
}

// 导出单例
export const recordService = new RecordService();
