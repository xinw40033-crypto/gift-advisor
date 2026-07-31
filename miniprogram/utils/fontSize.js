// 字体大小档位管理：通过 wx.setStorageSync 持久化（小程序中等同 localStorage 的能力）
const FONT_SIZE_KEY = 'philosophy-font-size'

const FONT_SIZES = [
  { key: 'small', name: '小', glyphSize: 26, desc: '排版紧凑，一屏看更多' },
  { key: 'medium', name: '中', glyphSize: 34, desc: '默认字号，适合大多数人' },
  { key: 'large', name: '大', glyphSize: 44, desc: '字号更大，阅读更省力' },
]

const DEFAULT_KEY = 'medium'

function isValidKey(key) {
  return FONT_SIZES.some((item) => item.key === key)
}

// 读取用户保存的档位，未设置或数据异常时回退到默认档
function getFontSizeKey() {
  const key = wx.getStorageSync(FONT_SIZE_KEY)
  return isValidKey(key) ? key : DEFAULT_KEY
}

function setFontSizeKey(key) {
  if (!isValidKey(key)) return
  wx.setStorageSync(FONT_SIZE_KEY, key)
}

// 页面根节点使用的 class，配合 app.wxss 中的 .font-* 档位变量
function getFontClass(key) {
  return `font-${key || getFontSizeKey()}`
}

module.exports = {
  FONT_SIZES,
  DEFAULT_KEY,
  getFontSizeKey,
  setFontSizeKey,
  getFontClass,
}
