'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
  // 模拟登录 - 实际项目需对接微信登录
  const openid = `user_${Date.now()}`
  
  const userDB = db.collection('users')
  let userRes = await userDB.where({ openid }).limit(1).get()
  
  let user
  if (userRes.data.length === 0) {
    const newUser = {
      openid,
      nickname: '',
      avatar: '',
      role: 'mom',
      checkin_days: 0,
      consecutive_days: 0,
      badges: [],
      created_at: new Date()
    }
    const res = await userDB.add(newUser)
    user = { _id: res.id, ...newUser }
  } else {
    user = userRes.data[0]
  }
  
  return { code: 0, data: user }
}
