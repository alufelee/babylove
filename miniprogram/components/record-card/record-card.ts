// record-card.ts
// 记录卡片组件
Component({
  properties: {
    // 记录类型
    type: {
      type: String,
      value: 'feeding' // 'feeding' | 'diaper' | 'sleep'
    },
    // 日期
    date: {
      type: String,
      value: ''
    },
    // 统计数据
    summary: {
      type: Object,
      value: null
    }
  },

  data: {
    icons: {
      feeding: '🍼',
      diaper: '💩',
      sleep: '💤'
    },
    labels: {
      feeding: '喝奶',
      diaper: '便便',
      sleep: '睡眠'
    }
  },

  methods: {
    onViewDetail() {
      this.triggerEvent('view', { type: this.properties.type });
    },

    onAddRecord() {
      this.triggerEvent('add', { type: this.properties.type });
    }
  }
});
