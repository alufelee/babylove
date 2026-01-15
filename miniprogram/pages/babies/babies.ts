// babies.ts
// 宝宝管理列表页
import { babyService } from '../../services/baby-service';
import { getTodayString, calculateActualAge, calculateCorrectedAge } from '../../utils/date-util';
import type { BabyProfile } from '../../types/baby';

Component({
  data: {
    babies: [] as BabyProfile[],
    currentBabyId: ''
  },

  lifetimes: {
    attached() {
      this.loadBabies();
    }
  },

  methods: {
    async loadBabies() {
      wx.showLoading({ title: '加载中...' });

      const babies = await babyService.getList();
      const currentBaby = await babyService.getCurrent();

      // 为每个宝宝添加月龄信息
      const babiesWithAge = babies.map(baby => {
        const actualAge = calculateActualAge(baby.birthDate, new Date());
        const isPremature = babyService.isPremature(baby);
        let correctedAge = null;

        if (isPremature) {
          correctedAge = calculateCorrectedAge(baby.dueDate, new Date());
        }

        return {
          ...baby,
          actualAgeText: actualAge.displayText,
          correctedAgeText: correctedAge?.displayText,
          isPremature
        };
      });

      this.setData({
        babies: babiesWithAge,
        currentBabyId: currentBaby?.id || ''
      });

      wx.hideLoading();
    },

    async onSwitchBaby(e: any) {
      const babyId = e.currentTarget.dataset.id;
      await babyService.switchCurrent(babyId);
      await this.loadBabies();
    },

    onAddBaby() {
      wx.navigateTo({ url: '/pages/baby-edit/baby-edit' });
    },

    onEditBaby(e: any) {
      const babyId = e.currentTarget.dataset.id;
      wx.navigateTo({
        url: `/pages/baby-edit/baby-edit?id=${babyId}`
      });
    },

    async onDeleteBaby(e: any) {
      const babyId = e.currentTarget.dataset.id;
      const baby = this.data.babies.find(b => b.id === babyId);

      if (!baby) return;

      wx.showModal({
        title: '确认删除',
        content: `确定要删除"${baby.name}"吗？删除后数据无法恢复`,
        confirmColor: '#ff4d4f',
        success: async (res) => {
          if (res.confirm) {
            const success = await babyService.delete(babyId);
            if (success) {
              await this.loadBabies();
            }
          }
        }
      });
    }
  }
});
