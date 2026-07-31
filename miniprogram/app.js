App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      // 使用默认绑定的云环境；如需指定，替换为实际环境 ID
      env: 'cloud1-d0gi1d07o3dfbc1b7',
      traceUser: true,
    })
  },
})
