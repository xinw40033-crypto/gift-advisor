const { STATES, NEEDS } = require('../../data/guides')
const { getFontClass } = require('../../utils/fontSize')

function findState(key) {
  return STATES.find((item) => item.key === key) || STATES[0]
}

function findNeed(key) {
  return NEEDS.find((item) => item.key === key) || NEEDS[0]
}

Page({
  data: {
    states: STATES,
    needs: NEEDS,
    state: 'confused',
    need: 'clarity',
    stateHint: findState('confused').hint,
    needPrompt: findNeed('clarity').prompt,
    fontClass: getFontClass(),
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
    this.setData({ fontClass: getFontClass() })
  },

  selectState(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      state: key,
      stateHint: findState(key).hint,
    })
  },

  selectNeed(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      need: key,
      needPrompt: findNeed(key).prompt,
    })
  },

  onFontChange() {
    this.setData({ fontClass: getFontClass() })
  },

  generate() {
    wx.navigateTo({
      url: `/pages/result/result?state=${this.data.state}&need=${this.data.need}`,
    })
  },
})
