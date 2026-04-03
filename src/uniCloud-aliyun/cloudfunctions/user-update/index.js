'use strict';
const db = uniCloud.database()

exports.main = async (event, context) => {
  const { nickname, avatar, role, startDate } = event
  const openid = event.openid || 'anonymous'

  try {
    const userDB = db.collection('users')
    const res = await userDB.where({ openid }).limit(1).get()

    if (res.data.length > 0) {
      const updateData = {}
      if (nickname !== undefined) updateData.nickname = nickname
      if (avatar !== undefined) updateData.avatar = avatar
      if (role !== undefined) updateData.role = role
      if (startDate !== undefined) updateData.startDate = startDate
      updateData.updated_at = new Date()

      await userDB.doc(res.data[0]._id).update(updateData)
      return { code: 0, message: '更新成功' }
    } else {
      return { code: 1, message: '用户不存在' }
    }
  } catch (e) {
    return { code: 1, message: '更新失败', error: e.message }
  }
}
