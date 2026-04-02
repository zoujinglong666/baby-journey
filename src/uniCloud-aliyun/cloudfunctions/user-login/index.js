'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
  // 获取微信 code
  const { code } = event
  
  // 实际项目需要通过微信 API 用 code 换取 openid
  // 这里简化处理，用 code 模拟 openid
  const openid = code ? `wx_${code}` : `user_${Date.now()}`
  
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
