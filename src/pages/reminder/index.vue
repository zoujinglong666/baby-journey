<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">打卡提醒</text>
        <view style="width: 32px;" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 100) + 'px' }">
      <!-- 提醒开关 -->
      <view class="switch-card">
        <view class="switch-left">
          <image class="switch-icon" src="/static/icons/bell.svg" mode="aspectFit" />
          <view class="switch-info">
            <text class="switch-title">开启提醒</text>
            <text class="switch-desc">每天定时提醒你打卡</text>
          </view>
        </view>
        <switch :checked="enabled" @change="toggleEnabled" color="#FF8A5C" />
      </view>

      <!-- 提醒时间 -->
      <view class="time-section" v-if="enabled">
        <text class="section-title">提醒时间</text>
        <view class="time-picker-wrap">
          <picker-view class="time-picker" :value="[hourIndex, minuteIndex]" @change="onTimeChange">
            <picker-view-column>
              <view v-for="h in hours" :key="h" class="picker-item">{{ h }}</view>
            </picker-view-column>
            <picker-view-column>
              <view v-for="m in minutes" :key="m" class="picker-item">{{ m }}</view>
            </picker-view-column>
          </picker-view>
          <view class="time-labels">
            <text class="time-label">时</text>
            <text class="time-label">分</text>
          </view>
        </view>
        <text class="time-preview">{{ selectedTime }}</text>
      </view>

      <!-- 提醒说明 -->
      <view class="tips-card">
        <text class="tips-title">温馨提示</text>
        <text class="tips-text">• 建议每天固定时间服用叶酸，养成习惯</text>
        <text class="tips-text">• 最佳服用时间：早餐后30分钟</text>
        <text class="tips-text">• 如遇特殊情况漏服，可在当天补服</text>
      </view>

      <!-- 保存按钮 -->
      <view class="save-btn" @click="saveReminder">
        <text class="save-text">保存设置</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 44,
      enabled: false,
      hourIndex: 8,
      minuteIndex: 0,
      hours: Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
      minutes: Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
    }
  },
  computed: {
    selectedTime() {
      const h = this.hours[this.hourIndex]
      const m = this.minutes[this.minuteIndex]
      return `${h}:${m}`
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    const saved = uni.getStorageSync('reminderTime')
    if (saved) {
      this.enabled = true
      const [h, m] = saved.split(':')
      this.hourIndex = parseInt(h)
      this.minuteIndex = parseInt(m)
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    toggleEnabled(e) {
      this.enabled = e.detail.value
    },
    onTimeChange(e) {
      this.hourIndex = e.detail.value[0]
      this.minuteIndex = e.detail.value[1]
    },
    saveReminder() {
      if (this.enabled) {
        uni.setStorageSync('reminderTime', this.selectedTime)
        // 设置本地通知（需配合 uni-notify 或原生实现）
        uni.showToast({ title: `已设置 ${this.selectedTime} 提醒`, icon: 'success' })
      } else {
        uni.removeStorageSync('reminderTime')
        uni.showToast({ title: '已关闭提醒', icon: 'success' })
      }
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

/* 开关 */
.switch-card { background: #FFFFFF; border-radius: 18px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.switch-left { display: flex; align-items: center; }
.switch-icon { width: 24px; height: 24px; margin-right: 14px; }
.switch-info { }
.switch-title { font-size: 16px; font-weight: 500; color: #4A4A4A; display: block; }
.switch-desc { font-size: 12px; color: #9B9B9B; margin-top: 2px; display: block; }

/* 时间选择 */
.time-section { background: #FFFFFF; border-radius: 18px; padding: 20px; margin-bottom: 20px; }
.section-title { font-size: 15px; font-weight: 500; color: #4A4A4A; margin-bottom: 16px; display: block; }
.time-picker-wrap { position: relative; }
.time-picker { height: 180px; }
.picker-item { display: flex; align-items: center; justify-content: center; font-size: 24px; color: #4A4A4A; font-weight: 500; }
.time-labels { display: flex; justify-content: space-around; padding: 0 60px; margin-top: -90px; pointer-events: none; }
.time-label { font-size: 14px; color: #9B9B9B; }
.time-preview { text-align: center; font-size: 32px; font-weight: 700; color: #FF8A5C; margin-top: 20px; display: block; }

/* 提示 */
.tips-card { background: rgba(255,138,92,0.08); border-radius: 16px; padding: 18px 20px; margin-bottom: 30px; }
.tips-title { font-size: 14px; font-weight: 500; color: #FF8A5C; margin-bottom: 10px; display: block; }
.tips-text { font-size: 13px; color: #4A4A4A; line-height: 1.8; display: block; }

/* 保存 */
.save-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 14px; text-align: center; }
.save-text { font-size: 16px; color: #FFFFFF; font-weight: 500; }
</style>
