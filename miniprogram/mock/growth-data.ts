/**
 * 生长数据 Mock
 */

import type { GrowthRecord } from '../types/growth';
import { calculateActualAge, calculateCorrectedAge } from '../utils/date-util';

/**
 * 生成从出生到现在的生长记录
 * @param babyId 宝宝ID
 * @param birthDate 出生日期
 * @param isPremature 是否早产儿
 * @param dueDate 预产期（早产儿需要）
 */
export function generateMockGrowthRecords(
  babyId: string,
  birthDate: Date,
  isPremature: boolean,
  dueDate?: Date
): GrowthRecord[] {
  const records: GrowthRecord[] = [];
  const now = new Date();

  // 计算月龄（最大12个月或到当前）
  const ageInMonths = Math.min(
    (now.getFullYear() - birthDate.getFullYear()) * 12 + (now.getMonth() - birthDate.getMonth()),
    12
  );

  // 初始数据（出生时）
  records.push({
    id: `growth_${babyId}_0`,
    babyId,
    recordDate: birthDate,
    height: 50,
    weight: 3.2,
    headCircumference: 33,
    ageInMonths: 0,
    correctedAgeInMonths: 0
  });

  // 每个月生成一条记录
  for (let month = 1; month <= ageInMonths; month++) {
    const recordDate = new Date(birthDate);
    recordDate.setMonth(recordDate.getMonth() + month);

    // 如果超过了当前日期，不生成
    if (recordDate > now) {
      break;
    }

    // 计算实际月龄
    const actualAge = calculateActualAge(birthDate, recordDate);
    const ageMonths = actualAge.totalMonths;

    // 计算纠正月龄（早产儿）
    let correctedAgeMonths: number | undefined;
    if (isPremature && dueDate) {
      const correctedAge = calculateCorrectedAge(dueDate, recordDate);
      correctedAgeMonths = correctedAge.totalMonths;
    }

    // 根据月龄生成合理的生长数据（基于 WHO 标准）
    const height = calculateHeight(month);
    const weight = calculateWeight(month);
    const headCircumference = calculateHeadCircumference(month);

    records.push({
      id: `growth_${babyId}_${month}`,
      babyId,
      recordDate,
      height,
      weight,
      headCircumference,
      ageInMonths: ageMonths,
      correctedAgeInMonths: correctedAgeMonths
    });
  }

  return records;
}

/**
 * 根据月龄计算身高（基于 WHO 女童标准中位数）
 */
function calculateHeight(months: number): number {
  // WHO 女童身高中位数（cm）
  const whoStandards = [50, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7];

  if (months <= 12) {
    // 线性插值
    const index = Math.floor(months);
    const nextIndex = Math.min(index + 1, 12);
    const fraction = months - index;

    const base = whoStandards[index];
    const next = whoStandards[nextIndex];

    return Math.round((base + (next - base) * fraction) * 10) / 10;
  }

  return whoStandards[12];
}

/**
 * 根据月龄计算体重（基于 WHO 女童标准中位数）
 */
function calculateWeight(months: number): number {
  // WHO 女童体重中位数（kg）
  const whoStandards = [3.2, 4.5, 5.7, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6];

  if (months <= 12) {
    const index = Math.floor(months);
    const nextIndex = Math.min(index + 1, 12);
    const fraction = months - index;

    const base = whoStandards[index];
    const next = whoStandards[nextIndex];

    return Math.round((base + (next - base) * fraction) * 10) / 10;
  }

  return whoStandards[12];
}

/**
 * 根据月龄计算头围（基于 WHO 女童标准中位数）
 */
function calculateHeadCircumference(months: number): number {
  // WHO 女童头围中位数（cm）
  const whoStandards = [33.9, 36.2, 38.3, 39.8, 41.0, 41.9, 42.6, 43.2, 43.7, 44.1, 44.5, 44.8, 45.1];

  if (months <= 12) {
    const index = Math.floor(months);
    const nextIndex = Math.min(index + 1, 12);
    const fraction = months - index;

    const base = whoStandards[index];
    const next = whoStandards[nextIndex];

    return Math.round((base + (next - base) * fraction) * 10) / 10;
  }

  return whoStandards[12];
}

/**
 * Mock 生长数据（按宝宝ID分组）
 */
export const mockGrowthRecords: Map<string, GrowthRecord[]> = new Map();

// 初始化两个宝宝的生长数据
const baby1BirthDate = new Date();
baby1BirthDate.setMonth(baby1BirthDate.getMonth() - 7);
const baby1DueDate = new Date(baby1BirthDate);
baby1DueDate.setDate(baby1DueDate.getDate() - 21); // 早产3周

const baby2BirthDate = new Date();
baby2BirthDate.setMonth(baby2BirthDate.getMonth() - 10);

mockGrowthRecords.set(
  'baby_001',
  generateMockGrowthRecords('baby_001', baby1BirthDate, true, baby1DueDate)
);

mockGrowthRecords.set(
  'baby_002',
  generateMockGrowthRecords('baby_002', baby2BirthDate, false)
);

/**
 * 获取指定宝宝的所有生长记录
 */
export function getMockGrowthRecordsByBaby(babyId: string): GrowthRecord[] {
  return mockGrowthRecords.get(babyId) || [];
}

/**
 * 获取最新生长记录
 */
export function getMockLatestGrowthRecord(babyId: string): GrowthRecord | null {
  const records = getMockGrowthRecordsByBaby(babyId);
  if (records.length === 0) {
    return null;
  }
  return records[records.length - 1];
}

/**
 * 添加生长记录
 */
export function addMockGrowthRecord(record: GrowthRecord): void {
  const records = getMockGrowthRecordsByBaby(record.babyId);
  records.push(record);
  mockGrowthRecords.set(record.babyId, records);
}

/**
 * 更新生长记录
 */
export function updateMockGrowthRecord(recordId: string, data: Partial<GrowthRecord>): boolean {
  for (const [babyId, records] of mockGrowthRecords.entries()) {
    const index = records.findIndex(r => r.id === recordId);
    if (index !== -1) {
      records[index] = { ...records[index], ...data };
      mockGrowthRecords.set(babyId, records);
      return true;
    }
  }
  return false;
}

/**
 * 删除生长记录
 */
export function deleteMockGrowthRecord(recordId: string): boolean {
  for (const [babyId, records] of mockGrowthRecords.entries()) {
    const index = records.findIndex(r => r.id === recordId);
    if (index !== -1) {
      records.splice(index, 1);
      mockGrowthRecords.set(babyId, records);
      return true;
    }
  }
  return false;
}
