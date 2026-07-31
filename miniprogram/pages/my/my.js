const { getFavorites, removeFavorite } = require('../../utils/favorites')
const { getFontClass } = require('../../utils/fontSize')

Page({
  data: {
    favorites: [],
    fontClass: getFontClass(),
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
    this.setData({ fontClass: getFontClass() })
    this.refresh()
  },

  onFontChange() {
    this.setData({ fontClass: getFontClass() })
  },

  refresh() {
    this.setData({ favorites: getFavorites() })
  },

  removeItem(e) {
    removeFavorite(e.currentTarget.dataset.id)
    this.refresh()
    wx.showToast({ title: '已移除', icon: 'none' })
  },
})
