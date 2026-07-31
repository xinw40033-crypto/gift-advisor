// data/guides.js
// 前端 UI 元数据：状态 / 需求选项，供 index.js 渲染选择界面使用
// 启示条目本身已迁入云数据库 guides 集合，由 getGuides 云函数查询

const STATES = [
  { key: 'confused', name: '有点迷路', hint: '不是没在努力，而是脑子里同时有太多声音。' },
  { key: 'anxious', name: '压力很满', hint: '事情还没发生，心已经先被拽紧了。' },
  { key: 'tired', name: '快耗干了', hint: '你不是懒，只是一直在硬撑。' },
  { key: 'selfDoubt', name: '开始怀疑自己', hint: '别人都像在往前走，只有自己还在摇摆。' },
  { key: 'stuck', name: '卡住不动', hint: '知道该做什么，却迟迟迈不出那一步。' },
]

const NEEDS = [
  { key: 'clarity', name: '一点清醒', prompt: '帮我把眼前这件事看得更开一点。' },
  { key: 'courage', name: '一点勇气', prompt: '帮我从迟疑里，挪出第一步。' },
  { key: 'comfort', name: '一点松弛', prompt: '先让我从紧绷里退半步。' },
  { key: 'discipline', name: '一点定力', prompt: '让我别再被情绪带着跑。' },
]

function getName(list, key) {
  return list.find((item) => item.key === key) || { name: '' }
}

function getStateName(key) {
  return getName(STATES, key).name
}

function getNeedName(key) {
  return getName(NEEDS, key).name
}

module.exports = {
  STATES,
  NEEDS,
  getStateName,
  getNeedName,
}
