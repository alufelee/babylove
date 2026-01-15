// date-picker.ts
// 日期选择器组件
Component({
  properties: {
    // 当前日期
    value: {
      type: String,
      value: ''
    },
    // 占位符
    placeholder: {
      type: String,
      value: '请选择日期'
    }
  },

  methods: {
    onDateChange(e: any) {
      const date = e.detail.value;
      this.triggerEvent('change', { date });
    }
  }
});
