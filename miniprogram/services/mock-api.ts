/**
 * Mock API 服务
 * 提供统一的数据接口，便于后期切换到真实后端
 */

import type {
  BabyProfile,
  AddBabyParams,
  UpdateBabyParams
} from '../types/baby';

import type {
  DailyRecord,
  PageParams,
  PageResult,
  TodaySummary,
  AddRecordParams
} from '../types/record';

import type {
  GrowthRecord,
  ChartDataPoint,
  AddGrowthParams,
  ChartType,
  AgeType
} from '../types/growth';

import type {
  ApiResponse
} from '../types/api';

import {
  mockBabies,
  getMockBabyById,
  getMockCurrentBaby
} from '../mock/baby-data';

import {
  getMockRecordsByBaby,
  getMockRecordByDate,
  addMockRecord,
  updateMockRecord,
  deleteMockRecord
} from '../mock/record-data';

import {
  getMockGrowthRecordsByBaby,
  getMockLatestGrowthRecord,
  addMockGrowthRecord,
  updateMockGrowthRecord,
  deleteMockGrowthRecord
} from '../mock/growth-data';

import { calculateActualAge, calculateCorrectedAge, getTodayString, parseDate } from '../utils/date-util';

/**
 * 模拟网络延迟
 */
async function mockDelay(ms: number = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成唯一ID
 */
function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== 宝宝 API ====================

export const babyApi = {
  /**
   * 获取所有宝宝
   */
  async getList(): Promise<BabyProfile[]> {
    await mockDelay();
    return [...mockBabies];
  },

  /**
   * 获取当前宝宝
   */
  async getCurrent(): Promise<BabyProfile> {
    await mockDelay();
    return getMockCurrentBaby();
  },

  /**
   * 添加宝宝
   */
  async add(params: AddBabyParams): Promise<BabyProfile> {
    await mockDelay();

    const newBaby: BabyProfile = {
      id: generateId(),
      name: params.name,
      birthDate: parseDate(params.birthDate),
      dueDate: parseDate(params.dueDate),
      gender: params.gender,
      avatar: params.avatar,
      currentBaby: false
    };

    mockBabies.push(newBaby);
    return newBaby;
  },

  /**
   * 更新宝宝
   */
  async update(id: string, params: UpdateBabyParams): Promise<void> {
    await mockDelay();

    const baby = getMockBabyById(id);
    if (!baby) {
      throw new Error('宝宝不存在');
    }

    if (params.name !== undefined) baby.name = params.name;
    if (params.birthDate !== undefined) baby.birthDate = parseDate(params.birthDate);
    if (params.dueDate !== undefined) baby.dueDate = parseDate(params.dueDate);
    if (params.gender !== undefined) baby.gender = params.gender;
    if (params.avatar !== undefined) baby.avatar = params.avatar;
  },

  /**
   * 删除宝宝
   */
  async delete(id: string): Promise<void> {
    await mockDelay();

    const index = mockBabies.findIndex(b => b.id === id);
    if (index === -1) {
      throw new Error('宝宝不存在');
    }

    mockBabies.splice(index, 1);
  },

  /**
   * 切换当前宝宝
   */
  async switchCurrent(id: string): Promise<void> {
    await mockDelay();

    mockBabies.forEach(baby => {
      baby.currentBaby = baby.id === id;
    });
  }
};

// ==================== 记录 API ====================

export const recordApi = {
  /**
   * 获取指定日期的记录
   */
  async getByDate(babyId: string, date: string): Promise<DailyRecord> {
    await mockDelay();

    let record = getMockRecordByDate(babyId, date);

    // 如果该日期没有记录，创建空记录
    if (!record) {
      record = {
        id: generateId(),
        babyId,
        date,
        feeding: [],
        diaper: [],
        sleep: []
      };
    }

    return record;
  },

  /**
   * 获取记录列表（分页）
   */
  async getList(babyId: string, params: PageParams): Promise<PageResult<DailyRecord>> {
    await mockDelay();

    const allRecords = getMockRecordsByBaby(babyId);
    const start = (params.page - 1) * params.pageSize;
    const end = start + params.pageSize;
    const list = allRecords.slice(start, end);

    return {
      list,
      total: allRecords.length,
      hasMore: end < allRecords.length
    };
  },

  /**
   * 添加记录
   */
  async add(params: AddRecordParams): Promise<DailyRecord> {
    await mockDelay();

    // 获取当日现有记录
    let record = getMockRecordByDate(params.babyId, params.date);

    if (!record) {
      // 创建新记录
      record = {
        id: generateId(),
        babyId: params.babyId,
        date: params.date,
        feeding: [],
        diaper: [],
        sleep: []
      };
    }

    // 根据类型添加记录
    switch (params.type) {
      case 'feeding':
        record.feeding.push({
          id: generateId(),
          ...params.recordData as any
        });
        break;
      case 'diaper':
        record.diaper.push({
          id: generateId(),
          ...params.recordData as any
        });
        break;
      case 'sleep':
        record.sleep.push({
          id: generateId(),
          ...params.recordData as any
        });
        break;
    }

    addMockRecord(record);
    return record;
  },

  /**
   * 更新记录
   */
  async update(id: string, data: Partial<DailyRecord>): Promise<void> {
    await mockDelay();
    updateMockRecord(id, data);
  },

  /**
   * 删除记录
   */
  async delete(id: string): Promise<void> {
    await mockDelay();
    deleteMockRecord(id);
  },

  /**
   * 获取今日统计
   */
  async getTodaySummary(babyId: string, date: string): Promise<TodaySummary> {
    await mockDelay();

    const record = await this.getByDate(babyId, date);

    const feedingCount = record.feeding.length;
    const sleepMinutes = record.sleep.reduce((sum, s) => sum + s.duration, 0);
    const sleepHours = Math.round((sleepMinutes / 60) * 10) / 10;
    const diaperPoopCount = record.diaper.filter(d => d.type === 'poop').length;
    const diaperPeeCount = record.diaper.filter(d => d.type === 'pee').length;

    return {
      feedingCount,
      sleepHours,
      diaperPoopCount,
      diaperPeeCount
    };
  }
};

// ==================== 生长数据 API ====================

export const growthApi = {
  /**
   * 获取所有生长记录
   */
  async getList(babyId: string): Promise<GrowthRecord[]> {
    await mockDelay();
    return getMockGrowthRecordsByBaby(babyId);
  },

  /**
   * 添加记录
   */
  async add(params: AddGrowthParams): Promise<GrowthRecord> {
    await mockDelay();

    // 获取宝宝信息计算月龄
    const baby = await babyApi.getCurrent();
    const recordDate = parseDate(params.recordDate);

    const actualAge = calculateActualAge(baby.birthDate, recordDate);
    const ageInMonths = actualAge.totalMonths;

    let correctedAgeInMonths: number | undefined;
    if (baby.birthDate < baby.dueDate) {
      const correctedAge = calculateCorrectedAge(baby.dueDate, recordDate);
      correctedAgeInMonths = correctedAge.totalMonths;
    }

    const record: GrowthRecord = {
      id: generateId(),
      babyId: params.babyId,
      recordDate,
      height: params.height,
      weight: params.weight,
      headCircumference: params.headCircumference,
      ageInMonths,
      correctedAgeInMonths
    };

    addMockGrowthRecord(record);
    return record;
  },

  /**
   * 更新记录
   */
  async update(id: string, data: Partial<GrowthRecord>): Promise<void> {
    await mockDelay();
    updateMockGrowthRecord(id, data);
  },

  /**
   * 删除记录
   */
  async delete(id: string): Promise<void> {
    await mockDelay();
    deleteMockGrowthRecord(id);
  },

  /**
   * 获取曲线数据
   */
  async getChartData(babyId: string, type: ChartType, ageType: AgeType): Promise<ChartDataPoint[]> {
    await mockDelay();

    const records = getMockGrowthRecordsByBaby(babyId);

    return records.map(record => {
      const dateStr = `${record.recordDate.getFullYear()}-${String(record.recordDate.getMonth() + 1).padStart(2, '0')}-${String(record.recordDate.getDate()).padStart(2, '0')}`;

      const ageInMonths = record.ageInMonths;
      const actualAgeText = ageInMonths < 12
        ? `${ageInMonths}个月`
        : `${Math.floor(ageInMonths / 12)}岁${ageInMonths % 12}个月`;

      let correctedAgeText: string | undefined;
      if (record.correctedAgeInMonths !== undefined) {
        const correctedMonths = record.correctedAgeInMonths;
        correctedAgeText = correctedMonths < 12
          ? `${correctedMonths}个月`
          : `${Math.floor(correctedMonths / 12)}岁${correctedMonths % 12}个月`;
      }

      return {
        date: dateStr,
        actualAge: actualAgeText,
        correctedAge: correctedAgeText,
        height: record.height,
        weight: record.weight,
        headCircumference: record.headCircumference,
        ageInMonths,
        correctedAgeInMonths: record.correctedAgeInMonths
      };
    });
  },

  /**
   * 获取最新记录
   */
  async getLatest(babyId: string): Promise<GrowthRecord | null> {
    await mockDelay();
    return getMockLatestGrowthRecord(babyId);
  }
};

/**
 * 真实 API 切换开关（后期使用）
 */
export const USE_REAL_API = false;

/**
 * 切换到真实 API
 * @warning 切换前确保已配置真实后端地址
 */
export function switchToRealAPI(baseUrl: string): void {
  console.warn('正在切换到真实 API:', baseUrl);
  console.warn('请确保已实现真实的 API 调用逻辑');
  // TODO: 实现真实的 API 切换逻辑
}

/**
 * 导出所有 API
 */
export const api = {
  baby: babyApi,
  record: recordApi,
  growth: growthApi
};
