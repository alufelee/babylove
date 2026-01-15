/**
 * 表单验证工具函数
 */

import type { BabyProfile, AddBabyParams } from '../types/baby';
import type { GrowthRecord, AddGrowthParams } from '../types/growth';

/**
 * 验证结果
 */
interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * 验证宝宝信息
 * @param data 宝宝信息
 * @returns 验证结果
 */
export function validateBabyProfile(data: Partial<AddBabyParams>): ValidationResult {
  const errors: string[] = [];

  // 验证名字
  if (!data.name || data.name.trim() === '') {
    errors.push('请输入宝宝名字');
  } else if (data.name.length > 20) {
    errors.push('宝宝名字不能超过20个字符');
  }

  // 验证性别
  if (!data.gender) {
    errors.push('请选择宝宝性别');
  }

  // 验证出生日期
  if (!data.birthDate) {
    errors.push('请选择出生日期');
  } else if (!isValidDate(data.birthDate)) {
    errors.push('出生日期格式不正确');
  } else if (isFutureDate(data.birthDate)) {
    errors.push('出生日期不能是未来时间');
  }

  // 验证预产期
  if (!data.dueDate) {
    errors.push('请选择预产期');
  } else if (!isValidDate(data.dueDate)) {
    errors.push('预产期格式不正确');
  } else if (isFutureDate(data.dueDate, true)) {
    errors.push('预产期不能是未来时间（允许今天）');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * 验证生长数据
 * @param data 生长数据
 * @returns 验证结果
 */
export function validateGrowthData(data: Partial<AddGrowthParams>): ValidationResult {
  const errors: string[] = [];

  // 验证日期
  if (!data.recordDate) {
    errors.push('请选择记录日期');
  } else if (!isValidDate(data.recordDate)) {
    errors.push('日期格式不正确');
  } else if (isFutureDate(data.recordDate, true)) {
    errors.push('记录日期不能是未来时间');
  }

  // 验证身高
  if (!data.height || data.height <= 0) {
    errors.push('请输入有效的身高');
  } else if (data.height < 30 || data.height > 150) {
    errors.push('身高范围应在 30-150 cm 之间');
  }

  // 验证体重
  if (!data.weight || data.weight <= 0) {
    errors.push('请输入有效的体重');
  } else if (data.weight < 1 || data.weight > 50) {
    errors.push('体重范围应在 1-50 kg 之间');
  }

  // 验证头围（可选）
  if (data.headCircumference !== undefined) {
    if (data.headCircumference <= 0) {
      errors.push('请输入有效的头围');
    } else if (data.headCircumference < 20 || data.headCircumference > 60) {
      errors.push('头围范围应在 20-60 cm 之间');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * 验证日期格式 YYYY-MM-DD
 * @param dateStr 日期字符串
 * @returns 是否有效
 */
export function isValidDate(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);

  // 检查月份和日期的合理性
  if (month < 1 || month > 12) {
    return false;
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) {
    return false;
  }

  // 检查年份范围（1900-当前年份+1）
  const currentYear = new Date().getFullYear();
  if (year < 1900 || year > currentYear + 1) {
    return false;
  }

  return true;
}

/**
 * 判断是否为未来日期
 * @param dateStr 日期字符串
 * @param allowToday 是否允许今天
 * @returns 是否为未来日期
 */
export function isFutureDate(dateStr: string, allowToday: boolean = false): boolean {
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (allowToday) {
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return date >= tomorrow;
  } else {
    return date > today;
  }
}

/**
 * 验证手机号
 * @param phone 手机号
 * @returns 是否有效
 */
export function isValidPhone(phone: string): boolean {
  const regex = /^1[3-9]\d{9}$/;
  return regex.test(phone);
}

/**
 * 验证邮箱
 * @param email 邮箱
 * @returns 是否有效
 */
export function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * 验证数字范围
 * @param value 值
 * @param min 最小值
 * @param max 最大值
 * @returns 是否在范围内
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * 验证必填字段
 * @param value 值
 * @param fieldName 字段名称
 * @returns 错误信息，如果有效则返回空字符串
 */
export function validateRequired(value: any, fieldName: string): string {
  if (value === undefined || value === null || value === '') {
    return `请输入${fieldName}`;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return `请输入${fieldName}`;
  }
  return '';
}

/**
 * 验证字符串长度
 * @param value 值
 * @param minLength 最小长度
 * @param maxLength 最大长度
 * @param fieldName 字段名称
 * @returns 错误信息，如果有效则返回空字符串
 */
export function validateLength(
  value: string,
  minLength: number,
  maxLength: number,
  fieldName: string
): string {
  if (value.length < minLength) {
    return `${fieldName}不能少于${minLength}个字符`;
  }
  if (value.length > maxLength) {
    return `${fieldName}不能超过${maxLength}个字符`;
  }
  return '';
}

/**
 * 显示验证错误
 * @param result 验证结果
 */
export function showValidationErrors(result: ValidationResult): void {
  if (!result.valid && result.errors.length > 0) {
    wx.showToast({
      title: result.errors[0],
      icon: 'none',
      duration: 2000
    });
  }
}
