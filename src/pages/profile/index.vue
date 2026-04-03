<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">编辑资料</text>
        <view style="width: 32px;" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 100) + 'px' }">
      <!-- 头像 -->
      <view class="avatar-section" @click="changeAvatar">
        <view class="avatar-wrap">
          <image class="avatar" :src="form.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
          <view class="avatar-edit">
            <image class="camera-icon" src="/static/icons/check.svg" mode="aspectFit" />
          </view>
        </view>
        <text class="avatar-hint">点击更换头像</text>
      </view>

      <!-- 表单 -->
      <view class="form-section">
        <view class="form-item">
          <text class="form-label">昵称</text>
          <input class="form-input" v-model="form.nickname" placeholder="请输入昵称" maxlength="20" />
        </view>

        <view class="form-item">
          <text class="form-label">角色</text>
          <view class="role-selector">
            <view class="role-opt" :class="{ active: form.role === 'mom' }" @click="form.role = 'mom'">
              <text>准妈妈</text>
            </view>
            <view class="role-opt" :class="{ active: form.role === 'dad' }" @click="form.role = 'dad'">
              <text>准爸爸</text>
            </view>
          </view>
        </view>

        <view class="form-item">
          <text class="form-label">备孕开始日期</text>
          <picker mode="date" :value="form.startDate" @change="form.startDate = $event.detail.value">
            <view class="form-picker">
              <text class="picker-text">{{ form.startDate || '请选择' }}</text>
              <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
            </view>
          </picker>
        </view>
      </view>

      <!-- 保存按钮 -->
      <view class="save-btn" @click="saveProfile">
        <text class="save-text">保存修改</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 44,
      form: {
        nickname: '',
        avatar: '',
        role: 'mom',
        startDate: ''
      }
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    const cached = uni.getStorageSync('userInfo')
    if (cached) {
      this.form.nickname = cached.nickname || ''
      this.form.avatar = cached.avatar || ''
      this.form.role = cached.role || 'mom'
      this.form.startDate = cached.startDate || ''
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    changeAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        success: (res) => {
          this.form.avatar = res.tempFilePaths[0]
        }
      })
    },
    async saveProfile() {
      if (!this.form.nickname.trim()) {
        uni.showToast({ title: '请输入昵称', icon: 'none' })
        return
      }
      try {
        await uniCloud.callFunction({
          name: 'user-update',
          data: this.form
        })
      } catch (e) {}
      uni.setStorageSync('userInfo', { ...this.form })
      uni.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 500)
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,249,240,0.95); backdrop-filter: blur(12px); }
.navbar-content { padding: 14px 20px 12px; display: flex; align-items: center; justify-content: space-between; }
.navbar-title { font-size: 18px; font-weight: 600; color: #4A4A4A; }
.navbar-back { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; }
.back-icon { width: 20px; height: 20px; }
.content { min-height: 100vh; padding: 20px; box-sizing: border-box; }

/* 头像 */
.avatar-section { display: flex; flex-direction: column; align-items: center; padding: 20px 0 30px; }
.avatar-wrap { position: relative; }
.avatar { width: 80px; height: 80px; border-radius: 40px; background: #FFE8D6; }
.avatar-edit { position: absolute; bottom: 0; right: 0; width: 28px; height: 28px; background: #FF8A5C; border-radius: 14px; display: flex; align-items: center; justify-content: center; border: 2px solid #fff; }
.camera-icon { width: 14px; height: 14px; }
.avatar-hint { font-size: 12px; color: #9B9B9B; margin-top: 10px; }

/* 表单 */
.form-section { background: #FFFFFF; border-radius: 18px; padding: 0 20px; margin-bottom: 30px; }
.form-item { padding: 16px 0; border-bottom: 1px solid #F5F5F5; }
.form-item:last-child { border-bottom: none; }
.form-label { font-size: 13px; color: #9B9B9B; margin-bottom: 8px; display: block; }
.form-input { font-size: 16px; color: #4A4A4A; width: 100%; }
.role-selector { display: flex; gap: 12px; }
.role-opt { flex: 1; text-align: center; padding: 10px; border-radius: 12px; border: 2px solid #F0F0F0; font-size: 14px; color: #9B9B9B; }
.role-opt.active { border-color: #FF8A5C; background: rgba(255,138,92,0.08); color: #FF8A5C; font-weight: 500; }
.form-picker { display: flex; justify-content: space-between; align-items: center; }
.picker-text { font-size: 16px; color: #4A4A4A; }
.arrow-icon { width: 14px; height: 14px; opacity: 0.4; }

/* 保存 */
.save-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 14px; text-align: center; }
.save-text { font-size: 16px; color: #FFFFFF; font-weight: 500; }
</style>
