/**
 * 记录 Mock 数据
 */

import type { DailyRecord, FeedingRecord, DiaperRecord, SleepRecord } from '../types/record';

/**
 * 生成今日喝奶记录
 */
function generateTodayFeeding(): FeedingRecord[] {
  return [
    { id: 'f001', time: '08:00', type: 'formula', amount: 150, notes: '' },
    { id: 'f002', time: '12:00', type: 'breast', duration: 20, notes: '' },
    { id: 'f003', time: '15:30', type: 'formula', amount: 120, notes: '' },
    { id: 'f004', time: '19:00', type: 'breast', duration: 15, notes: '' },
    { id: 'f005', time: '21:30', type: 'formula', amount: 180, notes: '睡前奶' }
  ];
}

/**
 * 生成今日便便/小便记录
 */
function generateTodayDiaper(): DiaperRecord[] {
  return [
    { id: 'd001', time: '09:00', type: 'pee', amount: 'normal', notes: '' },
    { id: 'd002', time: '11:00', type: 'poop', texture: '软', color: '黄色', amount: 'normal', notes: '' },
    { id: 'd003', time: '14:00', type: 'pee', amount: 'normal', notes: '' },
    { id: 'd004', time: '17:00', type: 'pee', amount: 'little', notes: '' },
    { id: 'd005', time: '20:00', type: 'poop', texture: '成型', color: '棕色', amount: 'normal', notes: '' },
    { id: 'd006', time: '22:00', type: 'pee', amount: 'normal', notes: '' }
  ];
}

/**
 * 生成今日睡眠记录
 */
function generateTodaySleep(): SleepRecord[] {
  return [
    {
      id: 's001',
      startTime: '09:30',
      endTime: '11:00',
      duration: 90,
      quality: 'good',
      notes: ''
    },
    {
      id: 's002',
      startTime: '13:00',
      endTime: '15:30',
      duration: 150,
      quality: 'good',
      notes: '午睡'
    },
    {
      id: 's003',
      startTime: '18:00',
      endTime: '18:45',
      duration: 45,
      quality: 'normal',
      notes: '小憩'
    }
  ];
}

/**
 * 生成历史日期的记录（过去30天）
 */
function generateHistoricalRecords(babyId: string): DailyRecord[] {
  const records: DailyRecord[] = [];
  const now = new Date();

  for (let i = 1; i <= 30; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    // 随机生成数据
    const feedingCount = Math.floor(Math.random() * 3) + 5; // 5-7次
    const feeding: FeedingRecord[] = [];
    for (let j = 0; j < feedingCount; j++) {
      feeding.push({
        id: `f_${i}_${j}`,
        time: `${String(8 + j * 3).padStart(2, '0')}:00`,
        type: Math.random() > 0.5 ? 'formula' : 'breast',
        amount: Math.floor(Math.random() * 50) + 120,
        notes: ''
      });
    }

    const diaperCount = Math.floor(Math.random() * 3) + 5; // 5-7次
    const diaper: DiaperRecord[] = [];
    for (let j = 0; j < diaperCount; j++) {
      diaper.push({
        id: `d_${i}_${j}`,
        time: `${String(7 + j * 2).padStart(2, '0')}:30`,
        type: Math.random() > 0.3 ? 'pee' : 'poop',
        amount: 'normal',
        notes: ''
      });
    }

    const sleepCount = Math.floor(Math.random() * 2) + 2; // 2-3次
    const sleep: SleepRecord[] = [];
    for (let j = 0; j < sleepCount; j++) {
      const startHour = 9 + j * 5;
      const duration = Math.floor(Math.random() * 90) + 60; // 60-150分钟
      const endHour = startHour + Math.floor(duration / 60);
      const endMinute = (duration % 60);

      sleep.push({
        id: `s_${i}_${j}`,
        startTime: `${String(startHour).padStart(2, '0')}:00`,
        endTime: `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`,
        duration,
        quality: Math.random() > 0.3 ? 'good' : 'normal',
        notes: ''
      });
    }

    records.push({
      id: `record_${dateStr.replace(/-/g, '')}`,
      babyId,
      date: dateStr,
      feeding,
      diaper,
      sleep
    });
  }

  return records;
}

/**
 * 生成所有 Mock 记录数据
 */
export function generateMockRecords(babyId: string): DailyRecord[] {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const todayRecord: DailyRecord = {
    id: `record_${todayStr.replace(/-/g, '')}`,
    babyId,
    date: todayStr,
    feeding: generateTodayFeeding(),
    diaper: generateTodayDiaper(),
    sleep: generateTodaySleep()
  };

  const historicalRecords = generateHistoricalRecords(babyId);

  return [todayRecord, ...historicalRecords];
}

/**
 * Mock 记录数据（按宝宝ID分组）
 */
export const mockRecords: Map<string, DailyRecord[]> = new Map();

// 初始化两个宝宝的记录数据
mockRecords.set('baby_001', generateMockRecords('baby_001'));
mockRecords.set('baby_002', generateMockRecords('baby_002'));

/**
 * 获取指定宝宝的所有记录
 */
export function getMockRecordsByBaby(babyId: string): DailyRecord[] {
  return mockRecords.get(babyId) || [];
}

/**
 * 获取指定日期的记录
 */
export function getMockRecordByDate(babyId: string, date: string): DailyRecord | null {
  const records = getMockRecordsByBaby(babyId);
  return records.find(record => record.date === date) || null;
}

/**
 * 添加记录
 */
export function addMockRecord(record: DailyRecord): void {
  const records = getMockRecordsByBaby(record.babyId);
  records.push(record);
  mockRecords.set(record.babyId, records);
}

/**
 * 更新记录
 */
export function updateMockRecord(recordId: string, data: Partial<DailyRecord>): boolean {
  for (const [babyId, records] of mockRecords.entries()) {
    const index = records.findIndex(r => r.id === recordId);
    if (index !== -1) {
      records[index] = { ...records[index], ...data };
      mockRecords.set(babyId, records);
      return true;
    }
  }
  return false;
}

/**
 * 删除记录
 */
export function deleteMockRecord(recordId: string): boolean {
  for (const [babyId, records] of mockRecords.entries()) {
    const index = records.findIndex(r => r.id === recordId);
    if (index !== -1) {
      records.splice(index, 1);
      mockRecords.set(babyId, records);
      return true;
    }
  }
  return false;
}
