// growth-input.ts
// 生长数据录入页
import { growthService } from '../../services/growth-service';
import { babyService } from '../../services/baby-service';
import { validateGrowthData, showValidationErrors } from '../../utils/validator';
import { getTodayString } from '../../utils/date-util';
import type { AddGrowthParams } from '../../types/growth';

Component({
  data: {
    formData: {
      recordDate: getTodayString(),
      height: '',
      weight: '',
      headCircumference: ''
    },
    ageInfo: {
      actualAge: '',
      correctedAge: ''
    },
    isPremature: false
  },

  lifetimes: {
    attached() {
      this.updateAgeInfo();
    }
  },

  methods: {
    async updateAgeInfo() {
      const baby = await babyService.getCurrent();
      if (!baby) return;

      const ageInfo = growthService.calculateAgeInfo(
        baby,
        new Date(this.data.formData.recordDate)
      );

      this.setData({
        ageInfo: {
          actualAge: ageInfo.actualAge,
          correctedAge: ageInfo.correctedAge || ''
        },
        isPremature: ageInfo.isPremature
      });
    },

    onDateChange(e: any) {
      const recordDate = e.detail.value;
      this.setData({
        'formData.recordDate': recordDate
      });
      this.updateAgeInfo();
    },

    onFieldChange(e: any) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;
      this.setData({
        [`formData.${field}`]: value
      });
    },

    async onSubmit() {
      const { formData } = this.data;

      // 表单验证
      const validation = validateGrowthData({
        recordDate: formData.recordDate,
        height: Number(formData.height),
        weight: Number(formData.weight),
        headCircumference: formData.headCircumference ? Number(formData.headCircumference) : undefined
      });

      if (!validation.valid) {
        showValidationErrors(validation);
        return;
      }

      wx.showLoading({ title: '保存中...' });

      const params: AddGrowthParams = {
        babyId: '', // 会在service中自动填充
        recordDate: formData.recordDate,
        height: Number(formData.height),
        weight: Number(formData.weight),
        headCircumference: formData.headCircumference ? Number(formData.headCircumference) : undefined
      };

      const success = await growthService.add(params);

      wx.hideLoading();

      if (success) {
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    },

    onCancel() {
      wx.navigateBack();
    }
  }
});
