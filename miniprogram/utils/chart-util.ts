/**
 * 图表数据处理工具函数
 * 用于处理生长曲线图表的数据
 */

import type { ChartDataPoint, GrowthRecord, ChartType, AgeType } from '../types/growth';

/**
 * 图表配置
 */
export interface ChartConfig {
  type: ChartType;           // 图表类型
  ageType: AgeType;          // 月龄类型
  showStandard: boolean;     // 是否显示标准参考线
}

/**
 * 坐标轴范围
 */
export interface AxisRange {
  min: number;
  max: number;
}

/**
 * 将生长记录转换为图表数据点
 * @param records 生长记录列表
 * @param config 图表配置
 * @returns 图表数据点数组
 */
export function convertToChartData(
  records: GrowthRecord[],
  config: ChartConfig
): ChartDataPoint[] {
  return records
    .sort((a, b) => a.recordDate.getTime() - b.recordDate.getTime())
    .map(record => {
      const dateStr = formatDate(record.recordDate);
      const ageInMonths = record.ageInMonths;
      const correctedAgeInMonths = record.correctedAgeInMonths;

      return {
        date: dateStr,
        actualAge: formatAge(ageInMonths),
        correctedAge: correctedAgeInMonths ? formatAge(correctedAgeInMonths) : undefined,
        height: record.height,
        weight: record.weight,
        headCircumference: record.headCircumference,
        ageInMonths,
        correctedAgeInMonths
      };
    });
}

/**
 * 根据图表类型提取数据点
 * @param data 图表数据
 * @param type 图表类型
 * @returns 数据值数组
 */
export function extractDataByType(data: ChartDataPoint[], type: ChartType): number[] {
  return data.map(point => {
    switch (type) {
      case 'height':
        return point.height;
      case 'weight':
        return point.weight;
      case 'headCircumference':
        return point.headCircumference || 0;
      default:
        return 0;
    }
  });
}

/**
 * 计算数据范围
 * @param data 数据数组
 * @param padding 边距（百分比）
 * @returns 数据范围
 */
export function calculateDataRange(data: number[], padding: number = 0.1): AxisRange {
  if (data.length === 0) {
    return { min: 0, max: 100 };
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  const paddingValue = range * padding;

  return {
    min: Math.max(0, min - paddingValue),
    max: max + paddingValue
  };
}

/**
 * 生成 Y 轴刻度
 * @param range 数据范围
 * @param steps 刻度数量
 * @returns 刻度值数组
 */
export function generateYAxisTicks(range: AxisRange, steps: number = 5): number[] {
  const ticks: number[] = [];
  const stepValue = (range.max - range.min) / steps;

  for (let i = 0; i <= steps; i++) {
    const value = range.min + stepValue * i;
    ticks.push(Math.round(value * 10) / 10); // 保留一位小数
  }

  return ticks;
}

/**
 * 将数据值转换为 Y 轴坐标
 * @param value 数据值
 * @param range 数据范围
 * @param height 图表高度
 * @returns Y 轴坐标
 */
export function valueToYCoord(
  value: number,
  range: AxisRange,
  height: number
): number {
  const ratio = (value - range.min) / (range.max - range.min);
  return height - ratio * height;
}

/**
 * 将索引转换为 X 轴坐标
 * @param index 数据索引
 * @param totalCount 数据总数
 * @param width 图表宽度
 * @param padding 左右边距
 * @returns X 轴坐标
 */
export function indexToXCoord(
  index: number,
  totalCount: number,
  width: number,
  padding: number = 40
): number {
  const availableWidth = width - padding * 2;
  const step = availableWidth / (totalCount - 1 || 1);
  return padding + step * index;
}

/**
 * 格式化月龄显示
 * @param months 月龄
 * @returns 格式化的月龄文本
 */
function formatAge(months: number): string {
  if (months < 1) {
    return '新生儿';
  } else if (months < 12) {
    return `${months}个月`;
  } else {
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    return remainingMonths > 0 ? `${years}岁${remainingMonths}个月` : `${years}岁`;
  }
}

/**
 * 格式化日期
 * @param date 日期对象
 * @returns 格式化的日期字符串
 */
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 计算图表数据的统计信息
 * @param data 图表数据
 * @param type 图表类型
 * @returns 统计信息
 */
export function calculateStats(
  data: ChartDataPoint[],
  type: ChartType
): {
  min: number;
  max: number;
  avg: number;
  trend: 'up' | 'down' | 'stable';
} {
  const values = extractDataByType(data, type);

  if (values.length === 0) {
    return { min: 0, max: 0, avg: 0, trend: 'stable' };
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const sum = values.reduce((acc, val) => acc + val, 0);
  const avg = sum / values.length;

  // 计算趋势（比较最近3次和前3次的平均值）
  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (values.length >= 6) {
    const recentAvg = values.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const previousAvg = values.slice(-6, -3).reduce((a, b) => a + b, 0) / 3;
    const diff = recentAvg - previousAvg;
    const threshold = avg * 0.02; // 2% 的阈值

    if (diff > threshold) {
      trend = 'up';
    } else if (diff < -threshold) {
      trend = 'down';
    }
  }

  return { min, max, avg, trend };
}

/**
 * 生成图表标签
 * @param data 图表数据
 * @param type 图表类型
 * @returns 标签数组
 */
export function generateLabels(data: ChartDataPoint[], type: ChartType): string[] {
  return data.map(point => {
    // 根据数据密度选择显示日期或月龄
    if (data.length > 20) {
      // 数据点较多，每隔几个显示一个
      return point.ageInMonths % 3 === 0 ? point.actualAge : '';
    } else {
      // 数据点较少，显示日期
      return point.date.substring(5); // 只显示 MM-DD
    }
  });
}

/**
 * 平滑数据（移动平均）
 * @param data 原始数据
 * @param window 窗口大小
 * @returns 平滑后的数据
 */
export function smoothData(data: number[], window: number = 3): number[] {
  if (data.length < window) {
    return data;
  }

  const smoothed: number[] = [];

  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - Math.floor(window / 2));
    const end = Math.min(data.length, i + Math.ceil(window / 2));
    const slice = data.slice(start, end);
    const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
    smoothed.push(avg);
  }

  return smoothed;
}
