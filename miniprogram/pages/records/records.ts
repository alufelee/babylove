// records.ts
// 记录主页 - 今日概览
import { recordService } from '../../services/record-service';
import { getTodayString } from '../../utils/date-util';
import type { DailyRecord } from '../../types/record';

Component({
  data: {
    today: '',
    feedingCount: 0,
    sleepHours: 0,
    diaperPoopCount: 0,
    diaperPeeCount: 0,
    recentRecords: [] as any[],
    loading: true
  },

  lifetimes: {
    attached() {
      const today = getTodayString();
      this.setData({ today });
      this.loadTodayRecords();
    }
  },

  methods: {
    async loadTodayRecords() {
      this.setData({ loading: true });

      const summary = await recordService.getTodaySummary();
      const record = await recordService.getToday();

      if (record) {
        // 合并显示最近的记录
        const recentRecords = [
          ...record.feeding.slice(-3).map(r => ({
            time: r.time,
            detail: `${r.type === 'breast' ? '母乳' : r.type === 'formula' ? '奶粉' : '混合'} ${r.amount ? r.amount + 'ml' : r.duration ? r.duration + '分钟' : ''}`
          })),
          ...record.diaper.slice(-2).map(r => ({
            time: r.time,
            detail: `${r.type === 'poop' ? '便便' : '小便'} ${r.texture || r.amount || ''}`
          }))
        ];

        this.setData({
          recentRecords: recentRecords.sort((a, b) => b.time.localeCompare(a.time)).slice(0, 5)
        });
      }

      this.setData({
        feedingCount: summary?.feedingCount || 0,
        sleepHours: summary?.sleepHours || 0,
        diaperPoopCount: summary?.diaperPoopCount || 0,
        diaperPeeCount: summary?.diaperPeeCount || 0,
        loading: false
      });
    },

    onAddFeeding() {
      wx.navigateTo({
        url: `/pages/record-daily/record-daily?type=feeding&date=${this.data.today}`
      });
    },

    onAddDiaper() {
      wx.navigateTo({
        url: `/pages/record-daily/record-daily?type=diaper&date=${this.data.today}`
      });
    },

    onAddSleep() {
      wx.navigateTo({
        url: `/pages/record-daily/record-daily?type=sleep&date=${this.data.today}`
      });
    },

    onViewHistory() {
      wx.navigateTo({ url: '/pages/record-history/record-history' });
    }
  },

  pageLifetimes: {
    show() {
      // 页面显示时重新加载数据
      this.loadTodayRecords();
    }
  }
});
