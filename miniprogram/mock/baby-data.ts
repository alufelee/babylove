/**
 * 宝宝 Mock 数据
 */

import type { BabyProfile } from '../types/baby';

/**
 * 生成 Mock 宝宝数据
 * 创建 2 个示例宝宝：一个早产儿，一个足月儿
 */
export function generateMockBabies(): BabyProfile[] {
  const now = new Date();
  const sevenMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 7, now.getDate());
  const tenMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 10, now.getDate());

  // 预产期比出生日期早 3 周（早产儿）
  const prematureDueDate = new Date(sevenMonthsAgo);
  prematureDueDate.setDate(prematureDueDate.getDate() - 21);

  return [
    {
      id: 'baby_001',
      name: '小宝',
      birthDate: sevenMonthsAgo,
      dueDate: prematureDueDate,  // 早产儿，预产期晚于出生日期
      gender: 'male',
      avatar: '/assets/baby-boy.png',
      currentBaby: true
    },
    {
      id: 'baby_002',
      name: '小美',
      birthDate: tenMonthsAgo,
      dueDate: tenMonthsAgo,      // 足月儿，预产期等于出生日期
      gender: 'female',
      avatar: '/assets/baby-girl.png',
      currentBaby: false
    }
  ];
}

/**
 * 获取所有宝宝数据
 */
export const mockBabies: BabyProfile[] = generateMockBabies();

/**
 * 根据ID获取宝宝
 */
export function getMockBabyById(id: string): BabyProfile | undefined {
  return mockBabies.find(baby => baby.id === id);
}

/**
 * 获取当前宝宝
 */
export function getMockCurrentBaby(): BabyProfile {
  const currentBaby = mockBabies.find(baby => baby.currentBaby);
  return currentBaby || mockBabies[0];
}
