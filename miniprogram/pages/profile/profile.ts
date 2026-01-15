// profile.ts
// 个人中心页
Component({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: '微信用户'
    }
  },

  methods: {
    onLoad() {
      this.loadUserInfo();
    },

    loadUserInfo() {
      // TODO: 加载用户信息
      console.log('Loading user info...');
    },

    onManageBabies() {
      wx.navigateTo({ url: '/pages/babies/babies' });
    },

    onManageData() {
      wx.showToast({
        title: '功能开发中',
        icon: 'none'
      });
    },

    onSettings() {
      wx.showToast({
        title: '功能开发中',
        icon: 'none'
      });
    },

    onAbout() {
      wx.showModal({
        title: '关于我们',
        content: '宝宝助手 v1.0.0\n帮助家长科学记录宝宝成长',
        showCancel: false
      });
    }
  }
});
