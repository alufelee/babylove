/**
 * 宝宝相关类型定义
 */

/**
 * 宝宝信息
 */
export interface BabyProfile {
  id: string;
  name: string;
  birthDate: Date;
  dueDate: Date;           // 预产期（用于纠正月龄）
  gender: 'male' | 'female';
  avatar?: string;
  currentBaby: boolean;
}

/**
 * 月龄计算结果
 */
export interface AgeResult {
  years: number;
  months: number;
  days: number;
  displayText: string;     // "2岁3个月" 或 "8个月"
  isPremature: boolean;    // 是否早产儿
  totalMonths: number;     // 总月龄（用于计算）
}

/**
 * 添加宝宝参数
 */
export interface AddBabyParams {
  name: string;
  birthDate: string;       // YYYY-MM-DD
  dueDate: string;         // YYYY-MM-DD
  gender: 'male' | 'female';
  avatar?: string;
}

/**
 * 更新宝宝参数
 */
export interface UpdateBabyParams {
  name?: string;
  birthDate?: string;
  dueDate?: string;
  gender?: 'male' | 'female';
  avatar?: string;
}
