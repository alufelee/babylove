/**
 * 生长数据相关类型定义
 */

/**
 * 生长记录
 */
export interface GrowthRecord {
  id: string;
  babyId: string;
  recordDate: Date;
  height: number;          // cm
  weight: number;          // kg
  headCircumference?: number;  // 头围（可选）
  ageInMonths: number;     // 记录时的月龄
  correctedAgeInMonths?: number; // 纠正月龄（早产儿）
}

/**
 * 生长曲线数据点
 */
export interface ChartDataPoint {
  date: string;            // YYYY-MM-DD
  actualAge: string;       // "3个月"
  correctedAge?: string;   // "2个月"（早产儿）
  height: number;
  weight: number;
  headCircumference?: number;
  ageInMonths: number;
  correctedAgeInMonths?: number;
}

/**
 * 图表类型
 */
export type ChartType = 'height' | 'weight' | 'headCircumference';

/**
 * 月龄类型
 */
export type AgeType = 'actual' | 'corrected';

/**
 * 添加生长记录参数
 */
export interface AddGrowthParams {
  babyId: string;
  recordDate: string;      // YYYY-MM-DD
  height: number;
  weight: number;
  headCircumference?: number;
}

/**
 * 生长标准参考数据（WHO）
 */
export interface GrowthStandard {
  ageInMonths: number;
  heightP3: number;        // 身高第3百分位
  heightP15: number;       // 身高第15百分位
  heightP50: number;       // 身高第50百分位（中位数）
  heightP85: number;       // 身高第85百分位
  heightP97: number;       // 身高第97百分位
  weightP3: number;
  weightP15: number;
  weightP50: number;
  weightP85: number;
  weightP97: number;
}
