// 悬浮字体调节按钮：可拖拽、点击展开调节面板（增大/减小/重置）、闲置自动收起
const { FONT_SIZES, DEFAULT_KEY, getFontSizeKey, setFontSizeKey } = require('../../utils/fontSize')

const POS_KEY = 'philosophy-font-fab-pos'
const IDLE_TIMEOUT = 4000 // 面板闲置自动收起时间（毫秒）
const DRAG_THRESHOLD = 8 // 超过该位移视为拖拽而非点击（px）
const TIP_DURATION = 2000 // 提示信息展示时长（毫秒）

Component({
  data: {
    x: 0,
    y: 0,
    dragging: false,
    expanded: false,
    tipVisible: false,
    sizeKey: DEFAULT_KEY,
    sizeName: '中',
    canIncrease: true,
    canDecrease: true,
  },

  lifetimes: {
    attached() {
      const win = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
      this._winWidth = win.windowWidth
      this._winHeight = win.windowHeight
      // rpx 转 px，保证不同屏宽下视觉一致
      this._rpx = (rpx) => (rpx / 750) * win.windowWidth
      this._size = this._rpx(96) // 按钮尺寸
      this._margin = this._rpx(24) // 距屏幕边缘间距
      this._bottomSafe = this._rpx(220) // 避开底部 tabBar

      const fallback = {
        x: win.windowWidth - this._size - this._margin,
        y: win.windowHeight - this._size - this._bottomSafe,
      }
      const saved = wx.getStorageSync(POS_KEY)
      const pos = saved && typeof saved.x === 'number' && typeof saved.y === 'number' ? saved : fallback
      this.setData({ x: pos.x, y: pos.y, sizeKey: getFontSizeKey() })
      this._syncSizeState()
    },
  },

  pageLifetimes: {
    show() {
      // 其他入口可能改了档位，回到页面时同步一次
      this.setData({ sizeKey: getFontSizeKey() })
      this._syncSizeState()
    },
    hide() {
      this._collapse()
    },
  },

  methods: {
    onTouchStart(e) {
      const t = e.touches[0]
      this._startX = t.clientX
      this._startY = t.clientY
      this._originX = this.data.x
      this._originY = this.data.y
      this._moved = false
      this.setData({ dragging: true })
    },

    onTouchMove(e) {
      const t = e.touches[0]
      const dx = t.clientX - this._startX
      const dy = t.clientY - this._startY
      if (!this._moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        this._moved = true
      }
      if (!this._moved) return
      this.setData({
        x: this._clampX(this._originX + dx),
        y: this._clampY(this._originY + dy),
      })
    },

    onTouchEnd() {
      this.setData({ dragging: false })
      if (this._moved) {
        // 松手后吸附到最近的左右边缘，并记住位置
        const x = this._snapX(this.data.x)
        const y = this._clampY(this.data.y)
        this.setData({ x, y })
        wx.setStorageSync(POS_KEY, { x, y })
        return
      }
      this._togglePanel()
    },

    showTip() {
      // 长按展示提示（触屏无 hover，以长按代替悬停提示）
      this.setData({ tipVisible: true })
      clearTimeout(this._tipTimer)
      this._tipTimer = setTimeout(() => this.setData({ tipVisible: false }), TIP_DURATION)
    },

    increase() {
      this._step(1)
    },

    decrease() {
      this._step(-1)
    },

    reset() {
      this._apply(DEFAULT_KEY)
    },

    _step(delta) {
      const keys = FONT_SIZES.map((item) => item.key)
      const idx = keys.indexOf(this.data.sizeKey)
      const next = keys[idx + delta]
      if (!next) return
      this._apply(next)
    },

    _apply(key) {
      setFontSizeKey(key)
      this.setData({ sizeKey: key })
      this._syncSizeState()
      this.triggerEvent('change', { key })
      this._resetIdleTimer()
    },

    _syncSizeState() {
      const keys = FONT_SIZES.map((item) => item.key)
      const idx = keys.indexOf(this.data.sizeKey)
      const current = FONT_SIZES[idx] || FONT_SIZES[1]
      this.setData({
        sizeName: current.name,
        canIncrease: idx < keys.length - 1,
        canDecrease: idx > 0,
      })
    },

    _togglePanel() {
      this.setData({ expanded: !this.data.expanded })
      if (this.data.expanded) {
        // 面板向上展开约 340rpx，按钮太靠上时先下移，避免面板超出屏幕顶部
        const needTop = this._rpx(340)
        if (this.data.y < needTop) {
          const maxY = this._winHeight - this._size - this._bottomSafe
          this.setData({ y: Math.min(needTop, maxY) })
        }
        this._resetIdleTimer()
      } else {
        clearTimeout(this._idleTimer)
      }
    },

    _collapse() {
      if (!this.data.expanded) return
      this.setData({ expanded: false })
      clearTimeout(this._idleTimer)
    },

    _resetIdleTimer() {
      clearTimeout(this._idleTimer)
      this._idleTimer = setTimeout(() => this._collapse(), IDLE_TIMEOUT)
    },

    _clampX(x) {
      return Math.max(this._margin, Math.min(x, this._winWidth - this._size - this._margin))
    },

    _clampY(y) {
      const min = this._margin
      const max = this._winHeight - this._size - this._bottomSafe
      return Math.max(min, Math.min(y, max))
    },

    _snapX(x) {
      const center = x + this._size / 2
      return center < this._winWidth / 2
        ? this._margin
        : this._winWidth - this._size - this._margin
    },
  },
})
