// cloudfunctions/getGuides/index.js
// 按 state + need 查询 guides 集合，匹配不足时自动放宽兜底
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// djb2 哈希：比字符码求和分布均匀得多
function djb2(str) {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0x7fffffff
  }
  return hash
}

// 按日期 + 组合算偏移，同一天同一组合固定返回相同顺序
function getDaySeed(stateKey, needKey) {
  const today = new Date()
  const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`
  return djb2(`${stateKey}|${needKey}|${dayKey}`)
}

function applyRotation(list, stateKey, needKey) {
  if (!list.length) return []
  const offset = getDaySeed(stateKey, needKey) % list.length
  const rotated = []
  for (let i = 0; i < list.length; i++) {
    rotated.push(list[(offset + i) % list.length])
  }
  return rotated
}

// 兼容处理：确保 states/needs 字段是数组（防止导入格式问题导致查询失效）
function normalize(record) {
  const r = { ...record }
  if (typeof r.states === 'string') r.states = r.states.split(/[\s,，]+/).filter(Boolean)
  if (typeof r.needs === 'string') r.needs = r.needs.split(/[\s,，]+/).filter(Boolean)
  return r
}

function matchFilter(record, scene, need) {
  const r = normalize(record)
  return Array.isArray(r.states) && r.states.includes(scene) &&
         Array.isArray(r.needs) && r.needs.includes(need)
}

function matchScene(record, scene) {
  const r = normalize(record)
  return Array.isArray(r.states) && r.states.includes(scene)
}

exports.main = async (event) => {
  const { scene = 'confused', need = 'clarity' } = event

  // 拉取所有 enabled 记录（总量小，全量拉取可接受）
  const allRes = await db.collection('guides').where({ enabled: true }).get()
  const allGuides = allRes.data

  // 第一优先级：states + needs 都匹配
  let exact = allGuides.filter((g) => matchFilter(g, scene, need))
  if (exact.length >= 4) {
    console.log('[getGuides] exact match:', exact.length, 'scene:', scene, 'need:', need)
    return applyRotation(exact, scene, need)
  }

  // 第二优先级：states 匹配（放宽 need）
  if (exact.length > 0) {
    const partial = allGuides.filter((g) => matchScene(g, scene))
    const seen = new Set(exact.map((g) => g._id))
    partial.forEach((g) => {
      if (!seen.has(g._id)) exact.push(g)
    })
    if (exact.length >= 4) {
      console.log('[getGuides] partial match:', exact.length, 'scene:', scene)
      return applyRotation(exact, scene, need)
    }
  }

  // 兜底：全量返回
  console.log('[getGuides] fallback to all:', allGuides.length)
  return applyRotation(allGuides, scene, need)
}
