const { getFontClass } = require('../utils/fontSize')

Component({
  data: {
    selected: 0,
    fontClass: getFontClass(),
    list: [
      { pagePath: '/pages/index/index', text: '指引', icon: '读' },
      { pagePath: '/pages/my/my', text: '摘录', icon: '藏' },
    ],
  },
  pageLifetimes: {
    show() {
      this.setData({ fontClass: getFontClass() })
    },
  },
  methods: {
    switchTab(e) {
      const idx = e.currentTarget.dataset.index
      const item = this.data.list[idx]
      wx.switchTab({ url: item.pagePath })
    },
  },
})
