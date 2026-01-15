// baby-edit.ts
// 添加/编辑宝宝页
import { babyService } from '../../services/baby-service';
import { validateBabyProfile, showValidationErrors } from '../../utils/validator';
import { getTodayString } from '../../utils/date-util';
import type { AddBabyParams } from '../../types/baby';

Component({
  data: {
    babyId: '',
    isEdit: false,
    formData: {
      name: '',
      gender: 'male',
      birthDate: '',
      dueDate: '',
      avatar: ''
    }
  },

  lifetimes: {
    attached() {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1] as any;
      const options = currentPage.options || {};

      if (options.id) {
        this.setData({ babyId: options.id, isEdit: true });
        this.loadBabyData(options.id);
      } else {
        // 设置默认日期为今天
        this.setData({
          'formData.birthDate': getTodayString(),
          'formData.dueDate': getTodayString()
        });
      }
    }
  },

  methods: {
    async loadBabyData(id: string) {
      wx.showLoading({ title: '加载中...' });

      const baby = await babyService.getById(id);
      if (baby) {
        const formatDate = (date: Date) => {
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        };

        this.setData({
          formData: {
            name: baby.name,
            gender: baby.gender,
            birthDate: formatDate(baby.birthDate),
            dueDate: formatDate(baby.dueDate),
            avatar: baby.avatar || ''
          }
        });
      }

      wx.hideLoading();
    },

    onNameChange(e: any) {
      this.setData({
        'formData.name': e.detail.value
      });
    },

    onGenderChange(e: any) {
      this.setData({
        'formData.gender': e.detail.value
      });
    },

    onBirthDateChange(e: any) {
      this.setData({
        'formData.birthDate': e.detail.value
      });
    },

    onDueDateChange(e: any) {
      this.setData({
        'formData.dueDate': e.detail.value
      });
    },

    async onSubmit(e: any) {
      const values = e.detail.value;
      const { name, gender, birthDate, dueDate } = values;

      // 表单验证
      const validation = validateBabyProfile({
        name,
        gender,
        birthDate,
        dueDate
      });

      if (!validation.valid) {
        showValidationErrors(validation);
        return;
      }

      wx.showLoading({ title: '保存中...' });

      const params: AddBabyParams = {
        name,
        gender,
        birthDate,
        dueDate
      };

      let success = false;
      if (this.data.isEdit) {
        success = await babyService.update(this.data.babyId, params);
      } else {
        success = await babyService.add(params);
      }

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
