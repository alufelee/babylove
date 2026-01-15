// home.ts
// 首页 - 宝宝卡片 + 快捷入口
import { babyService } from '../../services/baby-service';
import { recordService } from '../../services/record-service';
import { calculateActualAge, calculateCorrectedAge } from '../../utils/date-util';
import type { BabyProfile } from '../../types/baby';

Component({
  data: {
    baby: null as BabyProfile | null,
    ageInfo: {
      actualAge: '',
      correctedAge: '',
      isPremature: false
    },
    todaySummary: {
      feedingCount: 0,
      sleepHours: 0,
      diaperPoopCount: 0,
      diaperPeeCount: 0
    },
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

      // 计算月龄
      const actualAge = calculateActualAge(baby.birthDate, new Date());
      const isPremature = babyService.isPremature(baby);
      let correctedAge = null;

      if (isPremature) {
        correctedAge = calculateCorrectedAge(baby.dueDate, new Date());
      }

      // 获取今日统计
      const summary = await recordService.getTodaySummary();

      this.setData({
        baby,
        ageInfo: {
          actualAge: actualAge.displayText,
          correctedAge: correctedAge?.displayText || '',
          isPremature
        },
        todaySummary: summary || {
          feedingCount: 0,
          sleepHours: 0,
          diaperPoopCount: 0,
          diaperPeeCount: 0
        },
        loading: false
      });
    },

    onNavigateTo(e: any) {
      const url = e.currentTarget.dataset.url;
      wx.navigateTo({ url });
    },

    onQuickAdd() {
      wx.navigateTo({ url: '/pages/records/records' });
    },

    onSwitchBaby() {
      wx.navigateTo({ url: '/pages/babies/babies' });
    }
  },

  pageLifetimes: {
    show() {
      // 页面显示时重新加载数据
      this.loadData();
    }
  }
});
