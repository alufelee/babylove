/**
 * 日期工具函数
 * 用于日期格式化、月龄计算等
 */

import type { AgeResult } from '../types/baby';

/**
 * 计算实际月龄
 * @param birthDate 出生日期
 * @param currentDate 当前日期
 * @returns 月龄信息
 */
export function calculateActualAge(birthDate: Date, currentDate: Date): AgeResult {
  let years = currentDate.getFullYear() - birthDate.getFullYear();
  let months = currentDate.getMonth() - birthDate.getMonth();
  let days = currentDate.getDate() - birthDate.getDate();

  // 调整天数和月数
  if (days < 0) {
    months--;
    const lastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    days += lastMonth.getDate();
  }

  // 调整月数和年数
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalMonths = years * 12 + months;
  const displayText = formatAgeDisplay(years, months, days);
  const isPremature = false; // 实际月龄不考虑早产

  return {
    years,
    months,
    days,
    displayText,
    isPremature,
    totalMonths
  };
}

/**
 * 计算纠正月龄（早产儿）
 * @param dueDate 预产期
 * @param currentDate 当前日期
 * @returns 纠正月龄信息
 */
export function calculateCorrectedAge(dueDate: Date, currentDate: Date): AgeResult {
  let years = currentDate.getFullYear() - dueDate.getFullYear();
  let months = currentDate.getMonth() - dueDate.getMonth();
  let days = currentDate.getDate() - dueDate.getDate();

  // 调整天数和月数
  if (days < 0) {
    months--;
    const lastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    days += lastMonth.getDate();
  }

  // 调整月数和年数
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalMonths = years * 12 + months;
  const displayText = formatAgeDisplay(years, months, days);
  const isPremature = true; // 标记为纠正月龄

  return {
    years,
    months,
    days,
    displayText,
    isPremature,
    totalMonths
  };
}

/**
 * 格式化年龄显示文本
 * @param years 年
 * @param months 月
 * @param days 日
 * @returns 格式化的年龄文本
 */
function formatAgeDisplay(years: number, months: number, days: number): string {
  if (years > 0) {
    return `${years}岁${months}个月`;
  } else if (months > 0) {
    return `${months}个月${days > 0 ? `${days}天` : ''}`;
  } else {
    return `${days}天`;
  }
}

/**
 * 格式化日期显示
 * @param date 日期对象
 * @param format 格式模板
 * @returns 格式化字符串
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
}

/**
 * 获取今日日期字符串 YYYY-MM-DD
 * @returns 今日日期字符串
 */
export function getTodayString(): string {
  return formatDate(new Date(), 'YYYY-MM-DD');
}

/**
 * 获取当前时间字符串 HH:mm
 * @returns 当前时间字符串
 */
export function getCurrentTime(): string {
  return formatDate(new Date(), 'HH:mm');
}

/**
 * 解析日期字符串为 Date 对象
 * @param dateStr 日期字符串 YYYY-MM-DD
 * @returns Date 对象
 */
export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * 计算两个时间之间的时长（分钟）
 * @param startTime 开始时间 HH:mm
 * @param endTime 结束时间 HH:mm
 * @returns 时长（分钟）
 */
export function calculateDuration(startTime: string, endTime: string): number {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  return endMinutes - startMinutes;
}

/**
 * 格式化时长显示
 * @param minutes 分钟数
 * @returns 格式化的时长文本
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}小时${mins > 0 ? `${mins}分钟` : ''}`;
  } else {
    return `${mins}分钟`;
  }
}

/**
 * 获取日期范围内的所有日期
 * @param startDate 开始日期
 * @param endDate 结束日期
 * @returns 日期数组
 */
export function getDateRange(startDate: Date, endDate: Date): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    dates.push(formatDate(current, 'YYYY-MM-DD'));
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

/**
 * 判断是否为今天
 * @param date 日期对象
 * @returns 是否为今天
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

/**
 * 获取相对日期描述
 * @param dateStr 日期字符串
 * @returns 相对日期描述（今天、昨天、N天前等）
 */
export function getRelativeDateDesc(dateStr: string): string {
  const date = parseDate(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (isToday(date)) {
    return '今天';
  } else if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return '昨天';
  } else {
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays}天前`;
  }
}
