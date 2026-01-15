// growth.ts
// 生长曲线主页
import { growthService } from '../../services/growth-service';
import { babyService } from '../../services/baby-service';
import type { GrowthRecord } from '../../types/growth';
import type { BabyProfile } from '../../types/baby';

Component({
  data: {
    baby: null as BabyProfile | null,
    latestRecord: null as GrowthRecord | null,
    actualAge: null as string,
    correctedAge: null as string,
    isPremature: false,
    loading: true
  },

  lifetimes: {
    attached() {
      this.loadData();
    }
  },

  methods: {
    async loadData() {
      this.setData({ loading: true });

      const baby = await babyService.getCurrent();
      if (!baby) {
        this.setData({ loading: false });
        return;
      }

      const latest = await growthService.getLatest();
      const ageInfo = growthService.calculateAgeInfo(baby);

      this.setData({
        baby,
        latestRecord: latest,
        actualAge: ageInfo.actualAge,
        correctedAge: ageInfo.correctedAge,
        isPremature: ageInfo.isPremature,
        loading: false
      });
    },

    onViewChart() {
      wx.navigateTo({ url: '/pages/growth-chart/growth-chart' });
    },

    onAddRecord() {
      wx.navigateTo({ url: '/pages/growth-input/growth-input' });
    }
  },

  pageLifetimes: {
    show() {
      // 页面显示时重新加载数据
      this.loadData();
    }
  }
});
