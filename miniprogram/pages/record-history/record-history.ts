// record-history.ts
// 历史记录列表页
import { recordService } from '../../services/record-service';
import { getTodayString } from '../../utils/date-util';
import type { DailyRecord } from '../../types/record';

Component({
  data: {
    records: [] as DailyRecord[],
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false
  },

  lifetimes: {
    attached() {
      this.loadRecords(true);
    }
  },

  methods: {
    async loadRecords(reset = false) {
      if (this.data.loading) return;

      this.setData({ loading: true });

      if (reset) {
        this.setData({ page: 1, records: [] });
      }

      const records = await recordService.getList(this.data.page, this.data.pageSize);

      const formattedRecords = records.map(record => {
        const summary = recordService.formatRecordForList(record);
        return {
          ...record,
          ...summary
        };
      });

      this.setData({
        records: reset ? formattedRecords : [...this.data.records, ...formattedRecords],
        hasMore: formattedRecords.length === this.data.pageSize,
        page: this.data.page + 1,
        loading: false
      });
    },

    onRecordTap(e: any) {
      const date = e.currentTarget.dataset.date;
      wx.navigateTo({
        url: `/pages/records/records?date=${date}`
      });
    },

    onRefresh() {
      this.loadRecords(true);
    },

    onLoadMore() {
      if (this.data.hasMore && !this.data.loading) {
        this.loadRecords();
      }
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadRecords(true).then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载
  onReachBottom() {
    this.onLoadMore();
  }
});
