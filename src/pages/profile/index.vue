<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">编辑资料</text>
        <view class="navbar-placeholder" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 头像 -->
      <view class="avatar-section">
        <view class="avatar-wrap" @click="chooseAvatar">
          <image class="avatar-img" :src="form.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
          <view class="avatar-edit-badge">
            <text class="badge-text">换</text>
          </view>
        </view>
        <text class="avatar-hint">点击更换头像</text>
      </view>

      <!-- 表单 -->
      <view class="form-section">
        <view class="form-item">
          <text class="form-label">昵称</text>
          <input class="form-input" v-model="form.nickname" placeholder="给自己取个名字吧" maxlength="12" />
        </view>

        <view class="form-item">
          <text class="form-label">身份</text>
          <view class="role-selector">
            <view class="role-option" :class="{ active: form.role === 'mom' }" @click="form.role = 'mom'">
              <image class="role-icon" src="/static/icons/avatar-mom.svg" mode="aspectFit" />
              <text class="role-text">准妈妈</text>
            </view>
            <view class="role-option" :class="{ active: form.role === 'dad' }" @click="form.role = 'dad'">
              <image class="role-icon" src="/static/icons/avatar-dad.svg" mode="aspectFit" />
              <text class="role-text">准爸爸</text>
            </view>
          </view>
        </view>

        <view class="form-item">
          <text class="form-label">开始日期</text>
          <picker mode="date" :value="form.startDate" @change="onDatePick">
            <view class="picker-wrap">
              <text class="picker-text">{{ form.startDate || '选择计划开始日期' }}</text>
              <image class="picker-arrow" src="/static/icons/arrow-right.svg" mode="aspectFit" />
            </view>
          </picker>
        </view>
      </view>

      <!-- 保存按钮 -->
      <view class="save-btn" @click="saveProfile">
        <text class="save-text">保存修改</text>
      </view>

      <view class="footer-space" />
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 44,
      form: { nickname: '', avatar: '', role: 'mom', startDate: '' }
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    const cached = uni.getStorageSync('userInfo') || {}
    this.form.nickname = cached.nickname || ''
    this.form.avatar = cached.avatar || ''
    this.form.role = cached.role || 'mom'
    this.form.startDate = cached.startDate || ''
  },
  methods: {
    goBack() { uni.navigateBack() },
    chooseAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => { this.form.avatar = res.tempFilePaths[0] }
      })
    },
    onDatePick(e) { this.form.startDate = e.detail.value },
    async saveProfile() {
      if (!this.form.nickname.trim()) { uni.showToast({ title: '请输入昵称', icon: 'none' }); return }
      uni.showLoading({ title: '保存中...', mask: true })
      try {
        await uniCloud.callFunction({ name: 'user-update', data: this.form })
      } catch (e) {}
      const cached = uni.getStorageSync('userInfo') || {}
      Object.assign(cached, this.form)
      uni.setStorageSync('userInfo', cached)
      uni.hideLoading()
      uni.showToast({ title: '保存成功' })
      setTimeout(() => uni.navigateBack(), 800)
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,249,240,0.95); backdrop-filter: blur(12px); }
.navbar-content { padding: 16px 16px 12px; display: flex; align-items: center; justify-content: space-between; }
.navbar-back { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; }
.back-icon { width: 20px; height: 20px; }
.navbar-title { font-size: 17px; font-weight: 600; color: #4A4A4A; }
.navbar-placeholder { width: 36px; }
.content { min-height: 100vh; padding: 20px; box-sizing: border-box; }

.avatar-section { display: flex; flex-direction: column; align-items: center; margin-bottom: 32px; }
.avatar-wrap { position: relative; width: 88px; height: 88px; }
.avatar-img { width: 88px; height: 88px; border-radius: 44px; background: #FFE8D6; }
.avatar-edit-badge { position: absolute; bottom: 0; right: 0; width: 28px; height: 28px; background: #FF8A5C; border-radius: 14px; display: flex; align-items: center; justify-content: center; border: 2px solid #fff; }
.badge-text { font-size: 12px; color: #fff; font-weight: 500; }
.avatar-hint { font-size: 13px; color: #9B9B9B; margin-top: 10px; }

.form-section { background: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 24px; }
.form-item { padding: 16px 18px; border-bottom: 1px solid #F5F5F5; }
.form-item:last-child { border-bottom: none; }
.form-label { font-size: 14px; color: #9B9B9B; margin-bottom: 10px; display: block; }
.form-input { font-size: 16px; color: #4A4A4A; padding: 0; height: 24px; }

.role-selector { display: flex; gap: 12px; }
.role-option { flex: 1; display: flex; align-items: center; justify-content: center; padding: 12px; border-radius: 12px; border: 2px solid #F0F0F0; gap: 8px; }
.role-option.active { border-color: #FF8A5C; background: rgba(255,138,92,0.06); }
.role-icon { width: 28px; height: 28px; }
.role-text { font-size: 14px; color: #4A4A4A; }

.picker-wrap { display: flex; align-items: center; justify-content: space-between; height: 24px; }
.picker-text { font-size: 16px; color: #4A4A4A; }
.picker-arrow { width: 14px; height: 14px; opacity: 0.4; }

.save-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 14px; margin: 0 20px; text-align: center; box-shadow: 0 6px 16px rgba(255,138,92,0.3); }
.save-text { font-size: 16px; color: #fff; font-weight: 600; }
.footer-space { height: 40px; }
</style>
