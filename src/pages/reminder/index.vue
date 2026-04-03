<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">打卡提醒</text>
        <view class="navbar-placeholder" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 提醒开关 -->
      <view class="switch-card">
        <view class="switch-info">
          <text class="switch-title">每日提醒</text>
          <text class="switch-desc">每天定时提醒你补充叶酸</text>
        </view>
        <switch class="remind-switch" :checked="reminderEnabled" color="#FF8A5C" @change="onSwitchChange" />
      </view>

      <!-- 时间选择 -->
      <view class="time-card" :class="{ disabled: !reminderEnabled }">
        <text class="time-label">提醒时间</text>
        <picker mode="time" :value="reminderTime" :disabled="!reminderEnabled" @change="onTimeChange">
          <view class="time-picker">
            <text class="time-value">{{ reminderTime }}</text>
            <image class="time-arrow" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </picker>
      </view>

      <!-- 提醒说明 -->
      <view class="tips-card">
        <text class="tips-title">温馨提醒</text>
        <view class="tip-item">
          <view class="tip-dot" />
          <text class="tip-text">建议每天在同一时间服用叶酸，效果更佳</text>
        </view>
        <view class="tip-item">
          <view class="tip-dot" />
          <text class="tip-text">叶酸补充建议从备孕前3个月开始</text>
        </view>
        <view class="tip-item">
          <view class="tip-dot" />
          <text class="tip-text">怀孕后前3个月也应继续补充叶酸</text>
        </view>
      </view>

      <!-- 保存按钮 -->
      <view class="save-btn" @click="saveReminder">
        <text class="save-text">保存设置</text>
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
      reminderEnabled: false,
      reminderTime: '20:00'
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    // 从本地存储读取设置
    const settings = uni.getStorageSync('reminderSettings')
    if (settings) {
      this.reminderEnabled = settings.enabled || false
      this.reminderTime = settings.time || '20:00'
    }
  },
  methods: {
    goBack() { uni.navigateBack() },
    onSwitchChange(e) {
      this.reminderEnabled = e.detail.value
      if (this.reminderEnabled) {
        // 首次开启时请求通知权限
        this.requestNotifyPermission()
      }
    },
    onTimeChange(e) {
      this.reminderTime = e.detail.value
    },
    requestNotifyPermission() {
      // 微信小程序不支持订阅消息，这里做占位
      uni.showToast({ title: '已开启每日提醒', icon: 'none' })
    },
    saveReminder() {
      uni.setStorageSync('reminderSettings', {
        enabled: this.reminderEnabled,
        time: this.reminderTime
      })
      uni.showToast({ title: '设置已保存' })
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

.switch-card { background: #FFFFFF; border-radius: 16px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 16px; }
.switch-info {}
.switch-title { font-size: 16px; font-weight: 600; color: #4A4A4A; display: block; }
.switch-desc { font-size: 13px; color: #9B9B9B; margin-top: 4px; display: block; }
.remind-switch { transform: scale(0.85); }

.time-card { background: #FFFFFF; border-radius: 16px; padding: 18px 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 20px; }
.time-card.disabled { opacity: 0.5; }
.time-label { font-size: 14px; color: #9B9B9B; margin-bottom: 10px; display: block; }
.time-picker { display: flex; justify-content: space-between; align-items: center; }
.time-value { font-size: 32px; font-weight: 700; color: #FF8A5C; font-family: -apple-system, sans-serif; }
.time-arrow { width: 16px; height: 16px; opacity: 0.4; }

.tips-card { background: #FFFFFF; border-radius: 16px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 24px; }
.tips-title { font-size: 15px; font-weight: 600; color: #4A4A4A; margin-bottom: 14px; display: block; }
.tip-item { display: flex; align-items: flex-start; margin-bottom: 10px; }
.tip-item:last-child { margin-bottom: 0; }
.tip-dot { width: 6px; height: 6px; border-radius: 3px; background: #FF8A5C; margin-right: 10px; margin-top: 6px; flex-shrink: 0; }
.tip-text { font-size: 14px; color: #666; line-height: 1.6; flex: 1; }

.save-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 14px; text-align: center; box-shadow: 0 6px 16px rgba(255,138,92,0.3); }
.save-text { font-size: 16px; color: #fff; font-weight: 600; }
.footer-space { height: 40px; }
</style>
