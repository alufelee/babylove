/**
 * 记录相关类型定义
 */

/**
 * 喂奶类型
 */
export type FeedingType = 'breast' | 'formula' | 'mixed';

/**
 * 便便/小便类型
 */
export type DiaperType = 'poop' | 'pee';

/**
 * 便便性状
 */
export type PoopTexture = '稀' | '软' | '成型' | '硬';

/**
 * 便便/小便量
 */
export type DiaperAmount = 'little' | 'normal' | 'much';

/**
 * 睡眠质量
 */
export type SleepQuality = 'good' | 'normal' | 'poor';

/**
 * 喝奶记录
 */
export interface FeedingRecord {
  id: string;
  time: string;            // HH:mm
  type: FeedingType;
  amount?: number;         // ml（奶粉）
  duration?: number;       // 分钟（母乳）
  notes?: string;
}

/**
 * 便便/小便记录
 */
export interface DiaperRecord {
  id: string;
  time: string;
  type: DiaperType;
  texture?: PoopTexture;
  color?: string;
  amount?: DiaperAmount;
  notes?: string;
}

/**
 * 睡眠记录
 */
export interface SleepRecord {
  id: string;
  startTime: string;       // HH:mm
  endTime: string;         // HH:mm
  duration: number;        // 分钟
  quality?: SleepQuality;
  notes?: string;
}

/**
 * 每日记录汇总
 */
export interface DailyRecord {
  id: string;
  babyId: string;
  date: string;            // YYYY-MM-DD
  feeding: FeedingRecord[];
  diaper: DiaperRecord[];
  sleep: SleepRecord[];
}

/**
 * 今日统计摘要
 */
export interface TodaySummary {
  feedingCount: number;
  sleepHours: number;
  diaperPoopCount: number;
  diaperPeeCount: number;
}

/**
 * 添加记录参数
 */
export interface AddRecordParams {
  babyId: string;
  date: string;
  type: 'feeding' | 'diaper' | 'sleep';
  recordData: FeedingRecord | DiaperRecord | SleepRecord;
}
