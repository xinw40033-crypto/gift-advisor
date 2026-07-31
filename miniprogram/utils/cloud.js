// utils/cloud.js —— 云函数调用封装
// 所有服务端数据访问统一走云函数，避免前端直连数据库带来的安全规则与字段暴露问题。

const call = (name, data = {}) => {
  return new Promise((resolve, reject) => {
    wx.cloud
      .callFunction({ name, data })
      .then((res) => resolve(res.result))
      .catch((err) => reject(err))
  })
}

module.exports = { call }
