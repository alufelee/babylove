// growth-chart.ts
// 生长曲线图表页
import { growthService } from '../../services/growth-service';
import { babyService } from '../../services/baby-service';
import type { GrowthRecord, ChartType, AgeType } from '../../types/growth';

Component({
  data: {
    chartType: 'height' as ChartType,
    ageType: 'actual' as AgeType,
    growthData: [] as GrowthRecord[],
    chartTypes: [
      { label: '身高', value: 'height' },
      { label: '体重', value: 'weight' },
      { label: '头围', value: 'headCircumference' }
    ],
    ageTypes: [
      { label: '实际月龄', value: 'actual' },
      { label: '纠正月龄', value: 'corrected' }
    ],
    currentChartLabel: '身高',
    currentAgeLabel: '实际月龄',
    showStandard: false,
    isPremature: false
  },

  lifetimes: {
    attached() {
      this.loadData();
    }
  },

  methods: {
    async loadData() {
      wx.showLoading({ title: '加载中...' });

      const growthData = await growthService.getList();
      const baby = await babyService.getCurrent();

      // 为每条记录添加日期字符串
      const formattedData = growthData.map(record => {
        const date = new Date(record.recordDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return {
          ...record,
          recordDateStr: `${year}-${month}-${day}`
        };
      });

      this.setData({
        growthData: formattedData,
        isPremature: baby ? babyService.isPremature(baby) : false
      });

      wx.hideLoading();
    },

    onChartTypeChange(e: any) {
      const index = e.detail.value;
      this.setData({
        chartType: this.data.chartTypes[index].value,
        currentChartLabel: this.data.chartTypes[index].label
      });
    },

    onAgeTypeChange(e: any) {
      const index = e.detail.value;
      this.setData({
        ageType: this.data.ageTypes[index].value,
        currentAgeLabel: this.data.ageTypes[index].label
      });
    },

    toggleStandard() {
      this.setData({
        showStandard: !this.data.showStandard
      });
    },

    onAddRecord() {
      wx.navigateTo({ url: '/pages/growth-input/growth-input' });
    }
  }
});
