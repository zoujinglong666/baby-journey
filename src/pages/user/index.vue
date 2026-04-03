<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">我的</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 用户信息卡片 -->
      <view class="user-card" @click="goProfile">
        <view class="user-info">
          <image class="avatar" :src="userInfo.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
          <view class="user-text">
            <text class="nickname">{{ userInfo.nickname || '设置昵称' }}</text>
            <view class="user-tags">
              <text class="role-tag">{{ roleText }}</text>
              <text class="day-tag">已坚持 {{ checkinDays }} 天</text>
            </view>
          </view>
        </view>
        <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
      </view>

      <!-- 统计数据 -->
      <view class="stats-card">
        <view class="stat-item" @click="goCheckin">
          <text class="stat-value">{{ checkinDays }}</text>
          <text class="stat-label">打卡天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item" @click="goCheckin">
          <text class="stat-value">{{ consecutiveDays }}</text>
          <text class="stat-label">连续天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item" @click="goBadges">
          <text class="stat-value">{{ badges.length }}</text>
          <text class="stat-label">获得勋章</text>
        </view>
      </view>

      <!-- 勋章预览 -->
      <view class="badge-preview" v-if="badges.length > 0" @click="goBadges">
        <view class="preview-header">
          <text class="preview-title">最近获得</text>
          <text class="preview-more">查看全部</text>
        </view>
        <view class="badge-row">
          <view v-for="badge in badges.slice(0, 3)" :key="badge.id" class="badge-item">
            <view class="badge-icon-wrap" :style="{ backgroundColor: badge.color }">
              <image class="badge-icon" :src="badge.icon" mode="aspectFit" />
            </view>
            <text class="badge-name">{{ badge.name }}</text>
          </view>
        </view>
      </view>

      <!-- 功能菜单 -->
      <view class="menu-section">
        <view class="menu-item" @click="switchRole">
          <view class="menu-left">
            <view class="menu-icon-wrap" style="background: #FFF0E8;">
              <image class="menu-icon" src="/static/icons/role.svg" mode="aspectFit" />
            </view>
            <text class="menu-label">身份切换</text>
          </view>
          <view class="menu-right">
            <text class="menu-value">{{ roleText }}</text>
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </view>

        <view class="menu-item" @click="goReminder">
          <view class="menu-left">
            <view class="menu-icon-wrap" style="background: #E8F5E9;">
              <image class="menu-icon" src="/static/icons/bell.svg" mode="aspectFit" />
            </view>
            <text class="menu-label">打卡提醒</text>
          </view>
          <view class="menu-right">
            <text class="menu-value">{{ reminderTime || '未设置' }}</text>
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </view>

        <view class="menu-item" @click="goBadges">
          <view class="menu-left">
            <view class="menu-icon-wrap" style="background: #FFF8E1;">
              <image class="menu-icon" src="/static/icons/medal.svg" mode="aspectFit" />
            </view>
            <text class="menu-label">勋章墙</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>

        <view class="menu-item" @click="viewAbout">
          <view class="menu-left">
            <view class="menu-icon-wrap" style="background: #E3F2FD;">
              <image class="menu-icon" src="/static/icons/info.svg" mode="aspectFit" />
            </view>
            <text class="menu-label">关于我们</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>
      </view>

      <!-- 底部信息 -->
      <view class="footer">
        <text class="footer-slogan">从一颗心，到另一颗心</text>
        <text class="footer-version">叶酸打卡 v1.0.0</text>
      </view>
    </scroll-view>

    <!-- 角色选择弹窗 -->
    <view v-if="showRolePicker" class="modal-mask" @click="showRolePicker = false">
      <view class="modal-content" @click.stop>
        <text class="modal-title">选择身份</text>
        <view class="role-list">
          <view class="role-item" :class="{ active: tempRole === 'mom' }" @click="tempRole = 'mom'">
            <image class="role-avatar" src="/static/icons/avatar-mom.svg" mode="aspectFit" />
            <view class="role-info">
              <text class="role-name">准妈妈</text>
              <text class="role-desc">正在备孕或怀孕中</text>
            </view>
            <view v-if="tempRole === 'mom'" class="role-check">
              <image class="check-icon" src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
          <view class="role-item" :class="{ active: tempRole === 'dad' }" @click="tempRole = 'dad'">
            <image class="role-avatar" src="/static/icons/avatar-dad.svg" mode="aspectFit" />
            <view class="role-info">
              <text class="role-name">准爸爸</text>
              <text class="role-desc">陪伴备孕的另一半</text>
            </view>
            <view v-if="tempRole === 'dad'" class="role-check">
              <image class="check-icon" src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
        </view>
        <view class="modal-btn" @click="confirmRole">
          <text class="modal-btn-text">确认</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      statusBarHeight: 44,
      userInfo: {},
      checkinDays: 0,
      consecutiveDays: 0,
      badges: [],
      reminderTime: '',
      showRolePicker: false,
      tempRole: 'mom'
    }
  },
  computed: {
    roleText() {
      return this.userInfo.role === 'dad' ? '准爸爸' : '准妈妈'
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
  },
  onShow() {
    this.loadUserInfo()
    this.loadStats()
    this.loadBadges()
    this.loadReminder()
  },
  methods: {
    loadUserInfo() {
      const cached = uni.getStorageSync('userInfo')
      if (cached) {
        this.userInfo = cached
        this.tempRole = cached.role || 'mom'
      }
    },
    async loadStats() {
      try {
        const res = await uniCloud.callFunction({ name: 'checkin-stats', data: {} })
        if (res.result.code === 0) {
          this.checkinDays = res.result.data.totalDays || 0
          this.consecutiveDays = res.result.data.consecutiveDays || 0
        }
      } catch (e) {
        const cached = uni.getStorageSync('checkinStats')
        if (cached) {
          this.checkinDays = cached.totalDays || 0
          this.consecutiveDays = cached.consecutiveDays || 0
        }
      }
    },
    async loadBadges() {
      try {
        const res = await uniCloud.callFunction({ name: 'badge-list', data: {} })
        if (res.result.code === 0) {
          this.badges = res.result.data || []
        }
      } catch (e) {
        // 使用本地数据
        this.badges = [
          { id: 1, name: '初次打卡', icon: '/static/icons/badge-start.svg', color: '#6BCB9A', desc: '完成第一次打卡' },
          { id: 2, name: '坚持7天', icon: '/static/icons/badge-star.svg', color: '#FFD93D', desc: '连续打卡7天' },
          { id: 3, name: '坚持30天', icon: '/static/icons/badge-star.svg', color: '#FF8A5C', desc: '连续打卡30天' }
        ]
      }
    },
    loadReminder() {
      this.reminderTime = uni.getStorageSync('reminderTime') || ''
    },
    goProfile() {
      uni.navigateTo({ url: '/pages/profile/index' })
    },
    goCheckin() {
      uni.switchTab({ url: '/pages/checkin/index' })
    },
    goBadges() {
      uni.navigateTo({ url: '/pages/badges/index' })
    },
    goReminder() {
      uni.navigateTo({ url: '/pages/reminder/index' })
    },
    switchRole() {
      this.tempRole = this.userInfo.role || 'mom'
      this.showRolePicker = true
    },
    async confirmRole() {
      this.showRolePicker = false
      try {
        await uniCloud.callFunction({
          name: 'user-update',
          data: { role: this.tempRole }
        })
      } catch (e) {}
      this.userInfo.role = this.tempRole
      uni.setStorageSync('userInfo', this.userInfo)
      uni.showToast({ title: '设置成功', icon: 'success' })
    },
    viewAbout() {
      uni.showModal({
        title: '关于备孕旅程',
        content: '一款陪伴备孕夫妻的温暖记录工具\n\n从一颗心，到另一颗心',
        showCancel: false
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
.content { min-height: 100vh; padding: 16px; box-sizing: border-box; }

/* 用户卡片 */
.user-card { background: #FFFFFF; border-radius: 20px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 20px rgba(255,138,92,0.12); margin-bottom: 12px; }
.user-info { display: flex; align-items: center; flex: 1; }
.avatar { width: 56px; height: 56px; border-radius: 28px; background: #FFE8D6; }
.user-text { margin-left: 14px; flex: 1; }
.nickname { font-size: 18px; font-weight: 600; color: #4A4A4A; display: block; }
.user-tags { display: flex; gap: 8px; margin-top: 8px; }
.role-tag { font-size: 11px; color: #FF8A5C; background: rgba(255,138,92,0.12); padding: 3px 10px; border-radius: 10px; }
.day-tag { font-size: 11px; color: #6BCB9A; background: rgba(107,203,154,0.12); padding: 3px 10px; border-radius: 10px; }
.arrow-icon { width: 16px; height: 16px; opacity: 0.35; }

/* 统计卡片 */
.stats-card { background: #FFFFFF; border-radius: 18px; padding: 20px; display: flex; justify-content: space-around; box-shadow: 0 2px 12px rgba(0,0,0,0.05); margin-bottom: 16px; }
.stat-item { text-align: center; padding: 0 16px; }
.stat-value { font-size: 32px; font-weight: 700; color: #FF8A5C; line-height: 1; }
.stat-label { font-size: 12px; color: #9B9B9B; margin-top: 6px; display: block; }
.stat-divider { width: 1px; background: #F0F0F0; }

/* 勋章预览 */
.badge-preview { background: #FFFFFF; border-radius: 18px; padding: 16px 18px; box-shadow: 0 2px 12px rgba(0,0,0,0.05); margin-bottom: 16px; }
.preview-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.preview-title { font-size: 15px; font-weight: 600; color: #4A4A4A; }
.preview-more { font-size: 13px; color: #FF8A5C; }
.badge-row { display: flex; gap: 20px; }
.badge-item { display: flex; align-items: center; gap: 10px; flex: 1; }
.badge-icon-wrap { width: 44px; height: 44px; border-radius: 22px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.badge-icon { width: 22px; height: 22px; }
.badge-name { font-size: 13px; color: #4A4A4A; font-weight: 500; }

/* 菜单 */
.menu-section { background: #FFFFFF; border-radius: 18px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.05); margin-bottom: 20px; }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 16px 18px; border-bottom: 1px solid #F8F8F8; }
.menu-item:last-child { border-bottom: none; }
.menu-left { display: flex; align-items: center; }
.menu-icon-wrap { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-right: 12px; }
.menu-icon { width: 20px; height: 20px; }
.menu-label { font-size: 15px; color: #4A4A4A; }
.menu-right { display: flex; align-items: center; }
.menu-value { font-size: 13px; color: #9B9B9B; margin-right: 6px; }
.arrow-icon { width: 14px; height: 14px; opacity: 0.3; }

/* 底部 */
.footer { text-align: center; padding: 24px 0 40px; }
.footer-slogan { font-size: 14px; color: #FF8A5C; display: block; font-weight: 500; }
.footer-version { font-size: 12px; color: #9B9B9B; margin-top: 6px; display: block; }

/* 弹窗 */
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #FFFFFF; border-radius: 24px; padding: 28px 24px 24px; width: 300px; }
.modal-title { font-size: 18px; font-weight: 600; color: #4A4A4A; text-align: center; margin-bottom: 20px; display: block; }
.role-list { margin-bottom: 20px; }
.role-item { display: flex; align-items: center; padding: 14px 16px; border-radius: 16px; border: 2px solid #F5F5F5; margin-bottom: 10px; }
.role-item.active { border-color: #FF8A5C; background: rgba(255,138,92,0.05); }
.role-avatar { width: 44px; height: 44px; margin-right: 12px; }
.role-info { flex: 1; }
.role-name { font-size: 15px; font-weight: 500; color: #4A4A4A; display: block; }
.role-desc { font-size: 12px; color: #9B9B9B; margin-top: 2px; display: block; }
.role-check { width: 22px; height: 22px; background: #FF8A5C; border-radius: 11px; display: flex; align-items: center; justify-content: center; }
.check-icon { width: 12px; height: 12px; }
.modal-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 14px; text-align: center; }
.modal-btn-text { font-size: 16px; color: #FFFFFF; font-weight: 500; }
</style>
