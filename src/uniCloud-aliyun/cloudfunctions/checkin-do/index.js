'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
  const today = new Date().toISOString().split('T')[0]
  const checkinDB = db.collection('checkin_records')
  const userDB = db.collection('users')
  
  // 检查今日是否已打卡
  const existing = await checkinDB.where({ date: today }).limit(1).get()
  if (existing.data.length > 0) {
    return { code: 1, message: '今日已打卡' }
  }
  
  // 获取用户信息
  const userRes = await userDB.limit(1).get()
  if (userRes.data.length === 0) {
    return { code: 1, message: '用户不存在' }
  }
  const user = userRes.data[0]
  
  // 计算连续天数
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]
  
  const yesterdayCheck = await checkinDB.where({ date: yesterdayStr }).limit(1).get()
  const wasYesterday = yesterdayCheck.data.length > 0
  
  const newConsecutive = wasYesterday ? (user.consecutive_days || 0) + 1 : 1
  const newTotal = (user.checkin_days || 0) + 1
  
  // 记录打卡
  await checkinDB.add({
    user_id: user._id,
    date: today,
    create_time: new Date()
  })
  
  // 更新用户统计
  await userDB.doc(user._id).update({
    checkin_days: newTotal,
    consecutive_days: newConsecutive
  })
  
  // 检查勋章
  const badges = user.badges || []
  if (newConsecutive >= 7 && !badges.includes('star7')) badges.push('star7')
  if (newConsecutive >= 30 && !badges.includes('star30')) badges.push('star30')
  if (newTotal >= 90 && !badges.includes('star90')) badges.push('star90')
  
  if (badges.length > (user.badges?.length || 0)) {
    await userDB.doc(user._id).update({ badges })
  }
  
  return { 
    code: 0, 
    message: '打卡成功',
    data: { consecutiveDays: newConsecutive, totalDays: newTotal }
  }
}
