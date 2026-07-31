// pages/result/result.js
const { getStateName, getNeedName } = require('../../data/guides')
const { isFavorite, toggleFavorite: toggleFavoriteGuide } = require('../../utils/favorites')
const { call } = require('../../utils/cloud')
const { getFontClass } = require('../../utils/fontSize')

Page({
  data: {
    state: '',
    need: '',
    stateName: '',
    needName: '',
    deck: [],
    cursor: 0,
    guide: null,
    alternatives: [],
    favorited: false,
    loading: true,
    fontClass: getFontClass(),
  },

  async onLoad(options) {
    const state = options.state || 'confused'
    const need = options.need || 'clarity'

    this.setData({
      state,
      need,
      stateName: getStateName(state),
      needName: getNeedName(need),
      fontClass: getFontClass(),
    })

    try {
      const deck = await call('getGuides', { scene: state, need })
      this.setData({ deck, loading: false })
      this.applyGuide(0)
    } catch (err) {
      console.error('getGuides failed:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
    }
  },

  applyGuide(cursor) {
    const { deck } = this.data
    if (!deck.length) return

    const guide = deck[cursor]
    this.setData({
      cursor,
      guide,
      alternatives: deck.filter((item) => item._id !== guide._id).slice(0, 2),
      favorited: isFavorite(guide._id || guide.id),
    })
  },

  refreshGuide() {
    const { deck, cursor } = this.data
    if (!deck.length) return
    this.applyGuide((cursor + 1) % deck.length)
  },

  handleFavorite() {
    const { guide, stateName, needName } = this.data
    if (!guide) return
    // 兼容云数据库记录（无 id 字段）：用 _id 作为本地收藏标识
    const guideForFav = { ...guide, id: guide._id || guide.id }
    const result = toggleFavoriteGuide(guideForFav, { stateName, needName })
    this.setData({ favorited: result.favorited })
    wx.showToast({
      title: result.favorited ? '已加入摘录' : '已从摘录移除',
      icon: 'none',
    })
  },

  onFontChange() {
    this.setData({ fontClass: getFontClass() })
  },

  goBack() {
    if (getCurrentPages().length > 1) {
      wx.navigateBack()
      return
    }
    wx.switchTab({ url: '/pages/index/index' })
  },

  onShareAppMessage() {
    const { guide, state, need } = this.data
    if (!guide) {
      return {
        title: '送你一点今天的启示',
        path: '/pages/index/index',
      }
    }
    return {
      title: `${guide.quote}｜送你一点今天的启示`,
      path: `/pages/result/result?state=${state}&need=${need}`,
    }
  },

  onShareTimeline() {
    if (!this.data.guide) {
      return {
        title: '哲学梗',
        query: '',
      }
    }
    return {
      title: `${this.data.guide.quote}｜哲学梗`,
      query: `state=${this.data.state}&need=${this.data.need}`,
    }
  },
})
