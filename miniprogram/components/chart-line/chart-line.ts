// chart-line.ts
// 折线图组件
import { convertToChartData, extractDataByType, calculateDataRange } from '../../utils/chart-util';
import type { GrowthRecord, ChartType, AgeType } from '../../types/growth';

Component({
  properties: {
    // 生长数据
    data: {
      type: Array,
      value: []
    },
    // 图表类型
    chartType: {
      type: String,
      value: 'height' // 'height' | 'weight' | 'headCircumference'
    },
    // 月龄类型
    ageType: {
      type: String,
      value: 'actual' // 'actual' | 'corrected'
    }
  },

  data: {
    canvasId: 'growth-chart',
    chartWidth: 0,
    chartHeight: 0
  },

  lifetimes: {
    attached() {
      this.initChart();
    }
  },

  observers: {
    'data': function() {
      this.initChart();
    },
    'chartType': function() {
      this.initChart();
    },
    'ageType': function() {
      this.initChart();
    }
  },

  methods: {
    async initChart() {
      if (!this.properties.data || this.properties.data.length === 0) {
        return;
      }

      // 获取Canvas尺寸
      const query = this.createSelectorQuery();
      query.select('#canvas-container')
        .boundingClientRect()
        .exec((res: any) => {
          if (res && res[0]) {
            this.setData({
              chartWidth: res[0].width,
              chartHeight: res[0].height
            });
            this.drawChart();
          }
        });
    },

    drawChart() {
      const { data, chartType, ageType } = this.properties;
      const { chartWidth, chartHeight, canvasId } = this.data;

      if (!chartWidth || !chartHeight || !data || data.length === 0) {
        return;
      }

      const ctx = wx.createCanvasContext(canvasId, this);

      // 清空画布
      ctx.clearRect(0, 0, chartWidth, chartHeight);

      // 转换数据
      const chartData = convertToChartData(data as GrowthRecord[], {
        type: chartType as ChartType,
        ageType: ageType as AgeType,
        showStandard: false
      });

      // 提取Y轴数据
      const yValues = extractDataByType(chartData, chartType as ChartType);

      // 计算Y轴范围
      const yRange = calculateDataRange(yValues, 0.1);

      // 绘制坐标轴
      this.drawAxes(ctx, chartWidth, chartHeight, yRange);

      // 绘制数据线
      this.drawLine(ctx, chartData, chartWidth, chartHeight, yRange);

      // 绘制数据点
      this.drawPoints(ctx, chartData, chartWidth, chartHeight, yRange);

      ctx.draw();
    },

    drawAxes(
      ctx: WechatMiniprogram.CanvasContext,
      width: number,
      height: number,
      yRange: { min: number; max: number }
    ) {
      const padding = { left: 60, right: 30, top: 30, bottom: 60 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;

      // 绘制Y轴
      ctx.setStrokeStyle('#e0e0e0');
      ctx.setLineWidth(1);
      ctx.beginPath();
      ctx.moveTo(padding.left, padding.top);
      ctx.lineTo(padding.left, height - padding.bottom);
      ctx.stroke();

      // 绘制X轴
      ctx.beginPath();
      ctx.moveTo(padding.left, height - padding.bottom);
      ctx.lineTo(width - padding.right, height - padding.bottom);
      ctx.stroke();

      // 绘制Y轴刻度（5个刻度）
      ctx.setFillStyle('#999');
      ctx.setFontSize(20);
      ctx.setTextAlign('right');

      for (let i = 0; i <= 5; i++) {
        const value = yRange.min + (yRange.max - yRange.min) * (i / 5);
        const y = height - padding.bottom - (chartHeight * i / 5);

        // 刻度线
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        // 刻度值
        ctx.fillText(value.toFixed(1), padding.left - 10, y + 6);
      }
    },

    drawLine(
      ctx: WechatMiniprogram.CanvasContext,
      data: any[],
      width: number,
      height: number,
      yRange: { min: number; max: number }
    ) {
      const padding = { left: 60, right: 30, top: 30, bottom: 60 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;
      const { chartType } = this.properties;

      // 设置线条样式
      ctx.setStrokeStyle('#667eea');
      ctx.setLineWidth(3);
      ctx.setLineCap('round');
      ctx.setLineJoin('round');

      ctx.beginPath();

      data.forEach((point, index) => {
        const x = padding.left + (chartWidth * index / (data.length - 1 || 1));

        let yValue = 0;
        switch (chartType) {
          case 'height':
            yValue = point.height;
            break;
          case 'weight':
            yValue = point.weight;
            break;
          case 'headCircumference':
            yValue = point.headCircumference || 0;
            break;
        }

        const y = height - padding.bottom - ((yValue - yRange.min) / (yRange.max - yRange.min) * chartHeight);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    },

    drawPoints(
      ctx: WechatMiniprogram.CanvasContext,
      data: any[],
      width: number,
      height: number,
      yRange: { min: number; max: number }
    ) {
      const padding = { left: 60, right: 30, top: 30, bottom: 60 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;
      const { chartType } = this.properties;

      data.forEach((point, index) => {
        const x = padding.left + (chartWidth * index / (data.length - 1 || 1));

        let yValue = 0;
        switch (chartType) {
          case 'height':
            yValue = point.height;
            break;
          case 'weight':
            yValue = point.weight;
            break;
          case 'headCircumference':
            yValue = point.headCircumference || 0;
            break;
        }

        const y = height - padding.bottom - ((yValue - yRange.min) / (yRange.max - yRange.min) * chartHeight);

        // 绘制数据点
        ctx.setFillStyle('#fff');
        ctx.setStrokeStyle('#667eea');
        ctx.setLineWidth(2);
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // 绘制X轴标签（月龄）
        if (data.length <= 10 || index % 2 === 0) {
          ctx.setFillStyle('#999');
          ctx.setFontSize(18);
          ctx.setTextAlign('center');
          const label = point.ageInMonths < 12 ? `${point.ageInMonths}月` : `${Math.floor(point.ageInMonths / 12)}岁`;
          ctx.fillText(label, x, height - padding.bottom + 25);
        }
      });
    }
  }
});
