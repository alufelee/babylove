/**
 * 真实 API 服务
 * 连接到后端服务器
 */

import http from '../utils/request';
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

import { calculateActualAge, calculateCorrectedAge, parseDate } from '../utils/date-util';

// ==================== 宝宝 API ====================

export const babyApi = {
  /**
   * 获取所有宝宝
   */
  async getList(): Promise<BabyProfile[]> {
    const response = await http.get('/mp/babies');
    return response.data.map((item: any) => ({
      id: String(item.id),
      name: item.name,
      birthDate: parseDate(item.birth_date),
      dueDate: parseDate(item.due_date),
      gender: item.gender,
      avatar: item.avatar,
      currentBaby: false // 由业务层决定
    }));
  },

  /**
   * 获取当前宝宝
   */
  async getCurrent(): Promise<BabyProfile> {
    const babies = await this.getList();
    const currentId = wx.getStorageSync('current_baby_id');
    const currentBaby = babies.find(b => b.id === currentId) || babies[0];

    if (!currentBaby) {
      throw new Error('没有宝宝数据');
    }

    return { ...currentBaby, currentBaby: true };
  },

  /**
   * 添加宝宝
   */
  async add(params: AddBabyParams): Promise<BabyProfile> {
    const response = await http.post('/mp/babies', {
      name: params.name,
      gender: params.gender,
      birth_date: params.birthDate,
      due_date: params.dueDate,
      avatar: params.avatar
    });

    return {
      id: String(response.data.id),
      name: response.data.name,
      birthDate: parseDate(response.data.birth_date),
      dueDate: parseDate(response.data.due_date),
      gender: response.data.gender,
      avatar: response.data.avatar,
      currentBaby: false
    };
  },

  /**
   * 更新宝宝
   */
  async update(id: string, params: UpdateBabyParams): Promise<void> {
    await http.put(`/mp/babies/${id}`, {}, {
      params: {
        ...params,
        birth_date: params.birthDate,
        due_date: params.dueDate
      }
    });
  },

  /**
   * 删除宝宝
   */
  async delete(id: string): Promise<void> {
    await http.delete(`/mp/babies/${id}`);
  },

  /**
   * 切换当前宝宝
   */
  async switchCurrent(id: string): Promise<void> {
    wx.setStorageSync('current_baby_id', id);
    // 不需要调用后端API，本地存储即可
  }
};

// ==================== 记录 API ====================

export const recordApi = {
  /**
   * 获取指定日期的记录
   */
  async getByDate(babyId: string, date: string): Promise<DailyRecord> {
    const response = await http.get('/mp/records/by-date', {
      baby_id: babyId,
      date
    });

    if (!response.data) {
      // 返回空记录
      return {
        id: '',
        babyId,
        date,
        feeding: [],
        diaper: [],
        sleep: []
      };
    }

    // 转换数据格式
    const record: DailyRecord = {
      id: String(response.data.id),
      babyId,
      date,
      feeding: (response.data.feeding_records || []).map((r: any) => ({
        id: String(r.id),
        time: r.time,
        type: r.type,
        amount: r.amount,
        duration: r.duration
      })),
      diaper: (response.data.diaper_records || []).map((r: any) => ({
        id: String(r.id),
        time: r.time,
        type: r.type,
        texture: r.texture,
        color: r.color,
        amount: r.amount
      })),
      sleep: (response.data.sleep_records || []).map((r: any) => ({
        id: String(r.id),
        startTime: r.start_time,
        endTime: r.end_time,
        duration: r.duration,
        type: r.type,
        quality: r.quality
      }))
    };

    return record;
  },

  /**
   * 获取记录列表（分页）
   */
  async getList(babyId: string, params: PageParams): Promise<PageResult<DailyRecord>> {
    const response = await http.get('/mp/records', {
      baby_id: babyId,
      page: params.page,
      pageSize: params.pageSize
    });

    const list = response.data.records.map((item: any) => ({
      id: String(item.id),
      babyId,
      date: item.record_date,
      feeding: [],
      diaper: [],
      sleep: []
    }));

    return {
      list,
      total: response.data.total,
      hasMore: list.length < response.data.total
    };
  },

  /**
   * 添加喂养记录
   */
  async addFeeding(babyId: string, date: string, recordData: any): Promise<void> {
    await http.post('/mp/records/feeding', {
      baby_id: babyId,
      record_date: date,
      ...recordData
    });
  },

  /**
   * 添加尿布记录
   */
  async addDiaper(babyId: string, date: string, recordData: any): Promise<void> {
    await http.post('/mp/records/diaper', {
      baby_id: babyId,
      record_date: date,
      ...recordData
    });
  },

  /**
   * 添加睡眠记录
   */
  async addSleep(babyId: string, date: string, recordData: any): Promise<void> {
    await http.post('/mp/records/sleep', {
      baby_id: babyId,
      record_date: date,
      ...recordData
    });
  },

  /**
   * 更新记录
   */
  async update(id: string, data: Partial<DailyRecord>): Promise<void> {
    // 暂不支持
    console.warn('更新记录功能暂未实现');
  },

  /**
   * 删除记录
   */
  async delete(id: string): Promise<void> {
    // 暂不支持
    console.warn('删除记录功能暂未实现');
  },

  /**
   * 获取今日统计
   */
  async getTodaySummary(babyId: string, date: string): Promise<TodaySummary> {
    const response = await http.get('/mp/records/today-summary', {
      baby_id: babyId,
      date
    });

    return {
      feedingCount: response.data.feeding_count || 0,
      sleepHours: Math.round((response.data.sleep_duration || 0) / 60 * 10) / 10,
      diaperPoopCount: response.data.diaper_poop_count || 0,
      diaperPeeCount: response.data.diaper_pee_count || 0
    };
  }
};

// ==================== 生长数据 API ====================

export const growthApi = {
  /**
   * 获取所有生长记录
   */
  async getList(babyId: string): Promise<GrowthRecord[]> {
    const response = await http.get('/mp/growth', {
      baby_id: babyId,
      pageSize: 100 // 获取所有记录
    });

    return response.data.records.map((item: any) => ({
      id: String(item.id),
      babyId,
      recordDate: parseDate(item.record_date),
      height: item.height,
      weight: item.weight,
      headCircumference: item.head_circumference,
      ageInMonths: item.age_in_months,
      correctedAgeInMonths: item.corrected_age_in_months
    }));
  },

  /**
   * 添加记录
   */
  async add(params: AddGrowthParams): Promise<GrowthRecord> {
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

    const response = await http.post('/mp/growth', {
      baby_id: params.babyId,
      record_date: params.recordDate,
      height: params.height,
      weight: params.weight,
      head_circumference: params.headCircumference,
      notes: params.notes
    });

    return {
      id: String(response.data.id),
      babyId: params.babyId,
      recordDate,
      height: params.height,
      weight: params.weight,
      headCircumference: params.headCircumference,
      ageInMonths,
      correctedAgeInMonths
    };
  },

  /**
   * 更新记录
   */
  async update(id: string, data: Partial<GrowthRecord>): Promise<void> {
    await http.put(`/mp/growth/${id}`, {}, {
      params: data
    });
  },

  /**
   * 删除记录
   */
  async delete(id: string): Promise<void> {
    await http.delete(`/mp/growth/${id}`);
  },

  /**
   * 获取曲线数据
   */
  async getChartData(babyId: string, type: ChartType, ageType: AgeType): Promise<ChartDataPoint[]> {
    const records = await this.getList(babyId);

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
    const response = await http.get('/mp/growth/latest', {
      baby_id: babyId
    });

    if (!response.data) {
      return null;
    }

    return {
      id: String(response.data.id),
      babyId,
      recordDate: parseDate(response.data.record_date),
      height: response.data.height,
      weight: response.data.weight,
      headCircumference: response.data.head_circumference,
      ageInMonths: response.data.age_in_months,
      correctedAgeInMonths: response.data.corrected_age_in_months
    };
  }
};

/**
 * 导出所有 API
 */
export const api = {
  baby: babyApi,
  record: recordApi,
  growth: growthApi
};
