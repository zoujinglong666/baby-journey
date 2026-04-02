'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
  const checkinDB = db.collection('checkin_records')
  
  // 获取所有打卡记录
  const res = await checkinDB.orderBy('date', 'desc').limit(90).get()
  const records = res.data || []
  
  const totalDays = records.length
  
  // 计算连续天数
  let consecutiveDays = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i <= 90; i++) {
    const checkDate = new Date(today)
    checkDate.setDate(checkDate.getDate() - i)
    const dateStr = checkDate.toISOString().split('T')[0]
    
    if (records.some(r => r.date === dateStr)) {
      consecutiveDays++
    } else if (i > 0) {
      break
    }
  }
  
  // 计算漏打天数
  const startDate = records.length > 0 ? new Date(records[records.length - 1].date) : new Date()
  const daysSinceStart = Math.floor((today - startDate) / 86400000) + 1
  const missedDays = Math.max(0, daysSinceStart - totalDays)
  
  return {
    code: 0,
    data: {
      totalDays,
      consecutiveDays,
      missedDays,
      records
    }
  }
}
