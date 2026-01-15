// record-daily.ts
// 日常记录表单页
import { recordService } from '../../services/record-service';
import { getCurrentTime, getTodayString } from '../../utils/date-util';
import type { FeedingRecord, DiaperRecord, SleepRecord } from '../../types/record';

Component({
  data: {
    type: '',           // 'feeding' | 'diaper' | 'sleep'
    date: '',
    formData: {} as any,
    showTimePicker: false,
    timePickerMode: 'start', // 'start' | 'end'
    feedingTypes: [
      { label: '母乳', value: 'breast' },
      { label: '奶粉', value: 'formula' },
      { label: '混合', value: 'mixed' }
    ],
    diaperTypes: [
      { label: '小便', value: 'pee' },
      { label: '便便', value: 'poop' }
    ],
    poopTextures: ['稀', '软', '成型', '硬'],
    poopColors: ['黄色', '绿色', '棕色'],
    amounts: ['少', '正常', '多'],
    sleepQualities: [
      { label: '好', value: 'good' },
      { label: '一般', value: 'normal' },
      { label: '差', value: 'poor' }
    ]
  },

  lifetimes: {
    attached() {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1] as any;
      const options = currentPage.options || {};

      const { type, date } = options;

      this.setData({
        type,
        date: date || getTodayString(),
        formData: {
          time: getCurrentTime(),
          startTime: getCurrentTime(),
          endTime: getCurrentTime()
        }
      });
    }
  },

  methods: {
    onFieldChange(e: any) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;

      this.setData({
        [`formData.${field}`]: value
      });
    },

    onTypeChange(e: any) {
      const value = e.detail.value;
      this.setData({
        'formData.type': value
      });
    },

    onTextureChange(e: any) {
      const index = e.detail.value;
      this.setData({
        'formData.texture': this.data.poopTextures[index]
      });
    },

    onColorChange(e: any) {
      const index = e.detail.value;
      this.setData({
        'formData.color': this.data.poopColors[index]
      });
    },

    onAmountChange(e: any) {
      const index = e.detail.value;
      const amountsMap = ['little', 'normal', 'much'];
      this.setData({
        'formData.amount': amountsMap[index]
      });
    },

    onQualityChange(e: any) {
      const value = e.detail.value;
      this.setData({
        'formData.quality': value
      });
    },

    showStartTimePicker() {
      this.setData({
        showTimePicker: true,
        timePickerMode: 'start'
      });
    },

    showEndTimePicker() {
      this.setData({
        showTimePicker: true,
        timePickerMode: 'end'
      });
    },

    onTimeConfirm(e: any) {
      const time = e.detail;
      if (this.data.timePickerMode === 'start') {
        this.setData({
          'formData.startTime': time,
          showTimePicker: false
        });
      } else {
        this.setData({
          'formData.endTime': time,
          showTimePicker: false
        });
      }
    },

    onTimeCancel() {
      this.setData({
        showTimePicker: false
      });
    },

    async onSave() {
      const { type, date, formData } = this.data;

      if (type === 'feeding') {
        // 验证喝奶记录
        if (!formData.time) {
          wx.showToast({ title: '请选择时间', icon: 'none' });
          return;
        }
        if (!formData.type) {
          wx.showToast({ title: '请选择喂奶类型', icon: 'none' });
          return;
        }

        const feedingData: Omit<FeedingRecord, 'id'> = {
          time: formData.time,
          type: formData.type,
          amount: formData.type === 'formula' || formData.type === 'mixed' ? formData.amount : undefined,
          duration: formData.type === 'breast' || formData.type === 'mixed' ? formData.duration : undefined,
          notes: formData.notes || ''
        };

        await recordService.addFeeding(feedingData);

      } else if (type === 'diaper') {
        // 验证便便/小便记录
        if (!formData.time) {
          wx.showToast({ title: '请选择时间', icon: 'none' });
          return;
        }
        if (!formData.subtype) {
          wx.showToast({ title: '请选择类型', icon: 'none' });
          return;
        }

        const diaperData: Omit<DiaperRecord, 'id'> = {
          time: formData.time,
          type: formData.subtype,
          texture: formData.subtype === 'poop' ? formData.texture : undefined,
          color: formData.subtype === 'poop' ? formData.color : undefined,
          amount: formData.amount,
          notes: formData.notes || ''
        };

        await recordService.addDiaper(diaperData);

      } else if (type === 'sleep') {
        // 验证睡眠记录
        if (!formData.startTime || !formData.endTime) {
          wx.showToast({ title: '请选择时间', icon: 'none' });
          return;
        }

        const sleepData: Omit<SleepRecord, 'id' | 'duration'> = {
          startTime: formData.startTime,
          endTime: formData.endTime,
          quality: formData.quality,
          notes: formData.notes || ''
        };

        await recordService.addSleep(sleepData);
      }

      // 保存成功后返回
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    },

    onCancel() {
      wx.navigateBack();
    }
  }
});
