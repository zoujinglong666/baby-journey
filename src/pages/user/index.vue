<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">我的</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 用户卡片 -->
      <view class="user-card">
        <view class="user-left">
          <image class="avatar" :src="form.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
          <view class="user-info">
            <text class="nickname">{{ form.nickname || '备孕中' }}</text>
            <view class="role-tag">
              <image class="role-tag-icon" :src="form.role === 'dad' ? '/static/icons/avatar-dad.svg' : '/static/icons/avatar-mom.svg'" mode="aspectFit" />
              <text class="role-tag-text">{{ roleText }}</text>
            </view>
          </view>
        </view>
        <view class="edit-btn" @click="goProfile">
          <text class="edit-text">编辑</text>
        </view>
      </view>

      <!-- 统计卡片 -->
      <view class="stats-card">
        <view class="stat-item" @click="goBadges">
          <text class="stat-value">{{ checkinDays }}</text>
          <text class="stat-label">打卡天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item">
          <text class="stat-value">{{ consecutiveDays }}</text>
          <text class="stat-label">连续天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item" @click="goBadges">
          <text class="stat-value">{{ earnedBadgeCount }}</text>
          <text class="stat-label">获得勋章</text>
        </view>
      </view>

      <!-- 勋章预览 -->
      <view class="badge-preview" @click="goBadges">
        <view class="badge-row">
          <view v-for="badge in previewBadges" :key="badge.id" class="badge-dot" :style="{ background: badge.gradient }">
            <image class="badge-dot-icon" :src="badge.icon" mode="aspectFit" />
          </view>
          <view v-for="n in (5 - previewBadges.length)" :key="'empty'+n" class="badge-dot empty-dot" />
        </view>
        <view class="badge-info">
          <text class="badge-info-text">{{ checkinDays >= 7 ? '已获得 ' + earnedBadgeCount + ' 枚勋章' : '打卡满7天获得第一枚勋章' }}</text>
          <text class="badge-arrow">查看全部 →</text>
        </view>
      </view>

      <!-- 功能菜单 -->
      <view class="menu-section">
        <view class="menu-item" @click="goProfile">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/info.svg" mode="aspectFit" />
            <text class="menu-label">编辑资料</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>

        <view class="menu-item" @click="goReminder">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/bell.svg" mode="aspectFit" />
            <text class="menu-label">打卡提醒</text>
          </view>
          <view class="menu-right">
            <text class="menu-value">{{ reminderTime }}</text>
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </view>

        <view class="menu-item" @click="goBadges">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/medal.svg" mode="aspectFit" />
            <text class="menu-label">勋章墙</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>
      </view>

      <!-- 关于 -->
      <view class="about-card" @click="showAbout">
        <view class="about-left">
          <image class="about-icon" src="/static/icons/heart.svg" mode="aspectFit" />
          <text class="about-text">关于备孕旅程</text>
        </view>
        <text class="about-version">v1.0.1</text>
      </view>

      <!-- 底部 slogan -->
      <view class="footer-slogan">
        <text class="slogan-text">从一颗心，到另一颗心</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 44,
      form: { nickname: '', avatar: '', role: 'mom' },
      checkinDays: 0,
      consecutiveDays: 0,
      earnedBadgeCount: 0,
      reminderTime: '20:00',
      previewBadges: []
    }
  },
  computed: {
    roleText() { return this.form.role === 'dad' ? '准爸爸' : '准妈妈' }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
  },
  onShow() {
    this.loadUserInfo()
    this.loadStats()
  },
  methods: {
    loadUserInfo() {
      const cached = uni.getStorageSync('userInfo') || {}
      this.form.nickname = cached.nickname || ''
      this.form.avatar = cached.avatar || ''
      this.form.role = cached.role || 'mom'
    },
    loadStats() {
      const days = uni.getStorageSync('checkinDays') || 12
      this.checkinDays = days
      this.consecutiveDays = Math.min(days, 5)
      this.earnedBadgeCount = days >= 90 ? 5 : days >= 30 ? 3 : days >= 7 ? 2 : days >= 1 ? 1 : 0

      const settings = uni.getStorageSync('reminderSettings')
      if (settings) {
        this.reminderTime = settings.time || '20:00'
      }

      this.previewBadges = [
        { id: 'first', icon: '/static/icons/badge-start.svg', gradient: 'linear-gradient(135deg, #6BCB9A, #8DD9B8)' }
      ]
      if (this.checkinDays >= 7) {
        this.previewBadges.push({ id: 'week1', icon: '/static/icons/badge-star.svg', gradient: 'linear-gradient(135deg, #FFD93D, #FFE570)' })
      }
      if (this.checkinDays >= 30) {
        this.previewBadges.push({ id: 'month1', icon: '/static/icons/medal.svg', gradient: 'linear-gradient(135deg, #FF8A5C, #FFB7B2)' })
      }
    },
    goProfile() { uni.navigateTo({ url: '/pages/profile/index' }) },
    goReminder() { uni.navigateTo({ url: '/pages/reminder/index' }) },
    goBadges() { uni.navigateTo({ url: '/pages/badges/index' }) },
    showAbout() {
      uni.showModal({
        title: '关于备孕旅程',
        content: '一款陪伴备孕夫妻的温暖记录工具\n\n从一颗心，到另一颗心\n\n版本 1.0.1',
        showCancel: false,
        confirmText: '知道了'
      })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,249,240,0.95); backdrop-filter: blur(12px); }
.navbar-content { padding: 16px 20px 12px; }
.navbar-title { font-size: 22px; font-weight: 700; color: #4A4A4A; }
.content { min-height: 100vh; padding: 20px 16px 0; box-sizing: border-box; }

/* 用户卡片 */
.user-card { background: #fff; border-radius: 20px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 16px rgba(255,138,92,0.1); margin-bottom: 14px; }
.user-left { display: flex; align-items: center; }
.avatar { width: 56px; height: 56px; border-radius: 28px; background: #FFE8D6; flex-shrink: 0; }
.user-info { margin-left: 12px; }
.nickname { font-size: 17px; font-weight: 600; color: #4A4A4A; display: block; }
.role-tag { display: flex; align-items: center; margin-top: 5px; }
.role-tag-icon { width: 16px; height: 16px; margin-right: 4px; }
.role-tag-text { font-size: 12px; color: #FF8A5C; }
.edit-btn { padding: 6px 14px; border: 1px solid #F0F0F0; border-radius: 14px; }
.edit-text { font-size: 13px; color: #9B9B9B; }

/* 统计 */
.stats-card { background: #fff; border-radius: 16px; padding: 20px 12px; display: flex; justify-content: space-around; align-items: center; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 14px; }
.stat-item { flex: 1; text-align: center; }
.stat-value { font-size: 26px; font-weight: 700; color: #FF8A5C; display: block; }
.stat-label { font-size: 12px; color: #9B9B9B; margin-top: 3px; display: block; }
.stat-divider { width: 1px; height: 32px; background: #F0F0F0; }

/* 勋章预览 */
.badge-preview { background: #fff; border-radius: 16px; padding: 16px 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 14px; }
.badge-row { display: flex; gap: 10px; margin-bottom: 12px; }
.badge-dot { width: 44px; height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; }
.empty-dot { background: #F0F0F0 !important; }
.badge-dot-icon { width: 22px; height: 22px; }
.badge-info { display: flex; justify-content: space-between; align-items: center; }
.badge-info-text { font-size: 13px; color: #9B9B9B; }
.badge-arrow { font-size: 13px; color: #FF8A5C; }

/* 菜单 */
.menu-section { background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 14px; }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 15px 18px; border-bottom: 1px solid #F8F8F8; }
.menu-item:last-child { border-bottom: none; }
.menu-left { display: flex; align-items: center; }
.menu-icon { width: 20px; height: 20px; margin-right: 10px; }
.menu-label { font-size: 15px; color: #4A4A4A; }
.menu-right { display: flex; align-items: center; }
.menu-value { font-size: 13px; color: #9B9B9B; margin-right: 4px; }
.arrow-icon { width: 14px; height: 14px; opacity: 0.4; }

/* 关于 */
.about-card { background: #fff; border-radius: 16px; padding: 15px 18px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 14px; }
.about-left { display: flex; align-items: center; }
.about-icon { width: 20px; height: 20px; margin-right: 10px; }
.about-text { font-size: 15px; color: #4A4A4A; }
.about-version { font-size: 13px; color: #D5D5D5; }

/* 底部 */
.footer-slogan { text-align: center; padding: 16px 0 24px; }
.slogan-text { font-size: 14px; color: #FF8A5C; opacity: 0.7; }
</style>
