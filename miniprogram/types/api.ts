/**
 * API 接口相关类型定义
 */

/**
 * API 响应格式
 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

/**
 * 分页参数
 */
export interface PageParams {
  page: number;
  pageSize: number;
}

/**
 * 分页响应
 */
export interface PageResult<T> {
  list: T[];
  total: number;
  hasMore: boolean;
}

/**
 * 接口状态码
 */
export enum ResponseCode {
  SUCCESS = 0,
  ERROR = -1,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
  SERVER_ERROR = 500
}

/**
 * 宝宝 API
 */
export interface BabyAPI {
  // 获取所有宝宝
  getList(): Promise<BabyProfile[]>;

  // 获取当前宝宝
  getCurrent(): Promise<BabyProfile>;

  // 添加宝宝
  add(data: AddBabyParams): Promise<BabyProfile>;

  // 更新宝宝
  update(id: string, data: UpdateBabyParams): Promise<void>;

  // 删除宝宝
  delete(id: string): Promise<void>;

  // 切换当前宝宝
  switchCurrent(id: string): Promise<void>;
}

/**
 * 记录 API
 */
export interface RecordAPI {
  // 获取指定日期的记录
  getByDate(babyId: string, date: string): Promise<DailyRecord>;

  // 获取记录列表（分页）
  getList(babyId: string, params: PageParams): Promise<PageResult<DailyRecord>>;

  // 添加记录
  add(data: AddRecordParams): Promise<DailyRecord>;

  // 更新记录
  update(id: string, data: Partial<DailyRecord>): Promise<void>;

  // 删除记录
  delete(id: string): Promise<void>;

  // 获取今日统计
  getTodaySummary(babyId: string, date: string): Promise<TodaySummary>;
}

/**
 * 生长数据 API
 */
export interface GrowthAPI {
  // 获取所有生长记录
  getList(babyId: string): Promise<GrowthRecord[]>;

  // 添加记录
  add(data: AddGrowthParams): Promise<GrowthRecord>;

  // 更新记录
  update(id: string, data: Partial<GrowthRecord>): Promise<void>;

  // 删除记录
  delete(id: string): Promise<void>;

  // 获取曲线数据
  getChartData(babyId: string, type: ChartType, ageType: AgeType): Promise<ChartDataPoint[]>;

  // 获取最新记录
  getLatest(babyId: string): Promise<GrowthRecord | null>;
}

// 导入其他类型
import type {
  BabyProfile,
  AddBabyParams,
  UpdateBabyParams
} from './baby';

import type {
  DailyRecord,
  TodaySummary,
  AddRecordParams
} from './record';

import type {
  GrowthRecord,
  ChartDataPoint,
  AddGrowthParams,
  ChartType,
  AgeType
} from './growth';
