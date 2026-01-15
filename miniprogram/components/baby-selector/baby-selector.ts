// baby-selector.ts
// 宝宝切换组件
import { babyService } from '../../services/baby-service';
import type { BabyProfile } from '../../types/baby';

Component({
  properties: {
    // 是否显示下拉箭头
    showArrow: {
      type: Boolean,
      value: true
    }
  },

  data: {
    currentBaby: null as BabyProfile | null,
    babies: [] as BabyProfile[],
    showModal: false
  },

  lifetimes: {
    attached() {
      this.loadData();
    }
  },

  methods: {
    async loadData() {
      const baby = await babyService.getCurrent();
      const babies = await babyService.getList();

      this.setData({
        currentBaby: baby,
        babies
      });
    },

    onSelectorTap() {
      this.setData({ showModal: true });
    },

    onModalClose() {
      this.setData({ showModal: false });
    },

    async onBabySelect(e: any) {
      const babyId = e.currentTarget.dataset.id;
      await babyService.switchCurrent(babyId);

      // 重新加载数据
      await this.loadData();

      // 触发切换事件
      this.triggerEvent('change', { babyId });

      this.setData({ showModal: false });
    },

    onAddBaby() {
      this.setData({ showModal: false });
      wx.navigateTo({ url: '/pages/baby-edit/baby-edit' });
    }
  }
});
