<template>
  <view class="page">
    <!-- 自定义导航栏 -->
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">我的</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 用户信息卡片 -->
      <view class="user-card">
        <view class="user-info">
          <image class="avatar" :src="userInfo.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
          <view class="user-text">
            <text class="nickname">{{ userInfo.nickname || '备孕妈妈' }}</text>
            <text class="user-role">{{ roleText }}</text>
          </view>
        </view>
        <view class="edit-btn" @click="editProfile">
          <text class="edit-text">编辑</text>
        </view>
      </view>

      <!-- 统计数据 -->
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-value">{{ checkinDays }}</text>
          <text class="stat-label">打卡天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item">
          <text class="stat-value">{{ consecutiveDays }}</text>
          <text class="stat-label">连续天数</text>
        </view>
        <view class="stat-divider" />
        <view class="stat-item">
          <text class="stat-value">{{ badges.length }}</text>
          <text class="stat-label">获得勋章</text>
        </view>
      </view>

      <!-- 勋章墙 -->
      <view class="section" v-if="badges.length > 0">
        <view class="section-header">
          <text class="section-title">我的勋章</text>
        </view>
        <view class="badge-grid">
          <view v-for="badge in badges" :key="badge.id" class="badge-item">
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
            <image class="menu-icon" src="/static/icons/role.svg" mode="aspectFit" />
            <text class="menu-label">身份切换</text>
          </view>
          <view class="menu-right">
            <text class="menu-value">{{ roleText }}</text>
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </view>

        <view class="menu-item" @click="setReminder">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/bell.svg" mode="aspectFit" />
            <text class="menu-label">打卡提醒</text>
          </view>
          <view class="menu-right">
            <text class="menu-value">20:00</text>
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </view>
        </view>

        <view class="menu-item" @click="viewBadgeWall">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/medal.svg" mode="aspectFit" />
            <text class="menu-label">勋章墙</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>

        <view class="menu-item" @click="viewAbout">
          <view class="menu-left">
            <image class="menu-icon" src="/static/icons/info.svg" mode="aspectFit" />
            <text class="menu-label">关于备孕旅程</text>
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
            <text class="role-name">准妈妈</text>
            <view v-if="tempRole === 'mom'" class="role-check">
              <image src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
          <view class="role-item" :class="{ active: tempRole === 'dad' }" @click="tempRole = 'dad'">
            <image class="role-avatar" src="/static/icons/avatar-dad.svg" mode="aspectFit" />
            <text class="role-name">准爸爸</text>
            <view v-if="tempRole === 'dad'" class="role-check">
              <image src="/static/icons/check-small.svg" mode="aspectFit" />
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
      checkinDays: 12,
      consecutiveDays: 5,
      badges: [
        { id: 1, name: '坚持7天', icon: '/static/icons/badge-star.svg', color: '#FFD93D' },
        { id: 2, name: '初次打卡', icon: '/static/icons/badge-start.svg', color: '#6BCB9A' }
      ],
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
    const systemInfo = uni.getSystemInfoSync()
    this.statusBarHeight = systemInfo.statusBarHeight || 44
  },
  onShow() {
    this.loadUserInfo()
  },
  methods: {
    loadUserInfo() {
      const cached = uni.getStorageSync('userInfo')
      if (cached) {
        this.userInfo = cached
        this.tempRole = cached.role || 'mom'
      }
    },
    editProfile() {
      uni.showToast({ title: '功能开发中', icon: 'none' })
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
        this.userInfo.role = this.tempRole
        uni.setStorageSync('userInfo', this.userInfo)
        uni.showToast({ title: '设置成功' })
      } catch (e) {
        this.userInfo.role = this.tempRole
        uni.setStorageSync('userInfo', this.userInfo)
        uni.showToast({ title: '设置成功' })
      }
    },
    setReminder() {
      uni.showToast({ title: '功能开发中', icon: 'none' })
    },
    viewBadgeWall() {
      uni.showToast({ title: '功能开发中', icon: 'none' })
    },
    viewAbout() {
      uni.showModal({
        title: '关于备孕旅程',
        content: '一款陪伴备孕夫妻的温暖记录工具\n从一颗心，到另一颗心',
        showCancel: false
      })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }

/* 导航栏 */
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: linear-gradient(180deg, #FFF9F0 0%, rgba(255,249,240,0.9) 100%); backdrop-filter: blur(10px); }
.navbar-content { padding: 16px 20px 12px; }
.navbar-title { font-size: 22px; font-weight: 600; color: #4A4A4A; }

/* 内容 */
.content { min-height: 100vh; padding: 20px; box-sizing: border-box; }

/* 用户卡片 */
.user-card { background: #FFFFFF; border-radius: 20px; padding: 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 16px; }
.user-info { display: flex; align-items: center; }
.avatar { width: 64px; height: 64px; border-radius: 32px; background: #FFE8D6; }
.user-text { margin-left: 14px; }
.nickname { font-size: 18px; font-weight: 600; color: #4A4A4A; display: block; }
.user-role { font-size: 13px; color: #FF8A5C; background: rgba(255,138,92,0.1); padding: 4px 10px; border-radius: 10px; margin-top: 6px; display: inline-block; }
.edit-btn { padding: 8px 16px; border: 1px solid #E5E5E5; border-radius: 16px; }
.edit-text { font-size: 13px; color: #9B9B9B; }

/* 统计卡片 */
.stats-card { background: #FFFFFF; border-radius: 16px; padding: 20px; display: flex; justify-content: space-around; box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 24px; }
.stat-item { text-align: center; }
.stat-value { font-size: 28px; font-weight: 700; color: #FF8A5C; }
.stat-label { font-size: 12px; color: #9B9B9B; margin-top: 4px; display: block; }
.stat-divider { width: 1px; background: #E5E5E5; }

/* 勋章墙 */
.section { margin-bottom: 24px; }
.section-header { margin-bottom: 12px; }
.section-title { font-size: 16px; font-weight: 600; color: #4A4A4A; }
.badge-grid { background: #FFFFFF; border-radius: 16px; padding: 16px; display: flex; flex-wrap: wrap; gap: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.badge-item { width: 60px; text-align: center; }
.badge-icon-wrap { width: 48px; height: 48px; border-radius: 24px; margin: 0 auto 6px; display: flex; align-items: center; justify-content: center; }
.badge-icon { width: 24px; height: 24px; }
.badge-name { font-size: 11px; color: #9B9B9B; }

/* 菜单 */
.menu-section { background: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 24px; }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 16px 18px; border-bottom: 1px solid #F5F5F5; }
.menu-item:last-child { border-bottom: none; }
.menu-left { display: flex; align-items: center; }
.menu-icon { width: 22px; height: 22px; margin-right: 12px; }
.menu-label { font-size: 15px; color: #4A4A4A; }
.menu-right { display: flex; align-items: center; }
.menu-value { font-size: 13px; color: #9B9B9B; margin-right: 6px; }
.arrow-icon { width: 16px; height: 16px; opacity: 0.4; }

/* 底部 */
.footer { text-align: center; padding: 20px 0; }
.footer-slogan { font-size: 14px; color: #FF8A5C; display: block; }
.footer-version { font-size: 12px; color: #9B9B9B; margin-top: 4px; display: block; }

/* 弹窗 */
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #FFFFFF; border-radius: 20px; padding: 28px 24px 24px; width: 280px; }
.modal-title { font-size: 18px; font-weight: 600; color: #4A4A4A; text-align: center; margin-bottom: 20px; display: block; }
.role-list { margin-bottom: 20px; }
.role-item { display: flex; align-items: center; padding: 14px; border-radius: 14px; border: 2px solid #F5F5F5; margin-bottom: 10px; }
.role-item.active { border-color: #FF8A5C; background: rgba(255,138,92,0.05); }
.role-avatar { width: 40px; height: 40px; margin-right: 12px; }
.role-name { flex: 1; font-size: 15px; color: #4A4A4A; }
.role-check { width: 20px; height: 20px; background: #FF8A5C; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.role-check image { width: 12px; height: 12px; }
.modal-btn { background: linear-gradient(135deg, #FF8A5C 0%, #FFB7B2 100%); border-radius: 24px; padding: 14px; text-align: center; }
.modal-btn-text { font-size: 16px; color: #FFFFFF; font-weight: 500; }
</style>
