<template>
  <view class="page">
    <!-- 自定义导航栏 -->
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">{{ greetingText }}</text>
        <text class="navbar-date">{{ todayDate }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 打卡状态卡片 -->
      <view class="status-card" @click="goCheckin">
        <view class="card-left">
          <view class="avatar-ring">
            <image class="avatar" :src="userInfo.avatar || '/static/icons/avatar-default.svg'" mode="aspectFill" />
            <view class="avatar-badge" v-if="todayChecked">
              <image class="badge-icon" src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
          <view class="card-info">
            <text class="card-title">{{ userInfo.nickname || '备孕妈妈' }}</text>
            <text class="card-subtitle">{{ progressHint }}</text>
          </view>
        </view>
        <view class="card-right">
          <view class="days-circle">
            <text class="days-num">{{ checkinDays }}</text>
            <text class="days-label">天</text>
          </view>
          <text class="card-arrow">
            <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
          </text>
        </view>
      </view>

      <!-- 时间线区域 -->
      <view class="timeline-section">
        <view class="section-header">
          <text class="section-title">时光手帐</text>
          <text class="section-more" @click="viewMore">查看全部</text>
        </view>

        <view class="timeline-list" v-if="timeline.length > 0">
          <view 
            v-for="(item, index) in timeline" 
            :key="item._id || index"
            class="timeline-item"
          >
            <view class="timeline-dot" :style="{ backgroundColor: getTypeColor(item.type) }" />
            <view class="timeline-card">
              <view class="timeline-header">
                <text class="timeline-type">{{ getTypeName(item.type) }}</text>
                <text class="timeline-date">{{ formatDate(item.date) }}</text>
              </view>
              <text class="timeline-title">{{ item.title }}</text>
              <text v-if="item.notes" class="timeline-notes">{{ item.notes }}</text>
            </view>
          </view>
        </view>

        <view v-else class="empty-timeline">
          <image class="empty-icon" src="/static/icons/heart.svg" mode="aspectFit" />
          <text class="empty-text">还没有记录哦</text>
          <text class="empty-hint">点击上方卡片开始打卡</text>
        </view>
      </view>

      <!-- 激励文案 -->
      <view class="motivation-card">
        <image class="motivation-icon" src="/static/icons/heart.svg" mode="aspectFit" />
        <text class="motivation-text">{{ motivationText }}</text>
      </view>

      <view class="footer-space" />
    </scroll-view>

    <!-- 悬浮打卡按钮 -->
    <view class="fab-checkin" :class="{ 'checked': todayChecked }" @click="goCheckin">
      <image v-if="!todayChecked" class="fab-icon" src="/static/icons/check.svg" mode="aspectFit" />
      <image v-else class="fab-icon" src="/static/icons/check-done.svg" mode="aspectFit" />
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
      todayChecked: false,
      timeline: [],
      motivationTexts: [
        '坚持就是胜利，好情绪是最好的备孕药',
        '每一天的坚持，都在迎接新生命的到来',
        '你们的故事，正在被时光温柔记录',
        '每一个今天，都是未来回忆里闪闪发光的一天',
        '坚持打卡的你们，真的很棒'
      ]
    }
  },
  computed: {
    greetingText() {
      const hour = new Date().getHours()
      if (hour < 12) return '早上好'
      if (hour < 18) return '下午好'
      return '晚上好'
    },
    todayDate() {
      const d = new Date()
      return `${d.getMonth() + 1}月${d.getDate()}日 ${['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}`
    },
    progressHint() {
      if (this.checkinDays >= 90) return '恭喜完成90天计划！'
      if (this.checkinDays >= 60) return '坚持就是胜利，胜利在望！'
      if (this.checkinDays >= 30) return '太棒了，继续保持！'
      if (this.checkinDays >= 7) return '一周达成，养成好习惯！'
      if (this.checkinDays >= 1) return '好的开始，加油！'
      return '开始你的90天叶酸计划'
    }
  },
  onLoad() {
    const systemInfo = uni.getSystemInfoSync()
    this.statusBarHeight = systemInfo.statusBarHeight || 44
  },
  onShow() {
    this.initUser()
    this.loadData()
  },
  methods: {
    async initUser() {
      // 静默登录
      try {
        const loginRes = await new Promise(resolve => {
          uni.login({
            provider: 'weixin',
            success: resolve,
            fail: () => resolve({ code: null })
          })
        })
        
        if (loginRes.code) {
          // 调用云函数登录
          const res = await uniCloud.callFunction({
            name: 'user-login',
            data: { code: loginRes.code }
          })
          if (res.result.code === 0) {
            this.userInfo = res.result.data
            uni.setStorageSync('userInfo', res.result.data)
          }
        }
      } catch (e) {
        console.error('登录失败', e)
      }
      
      // 读取本地缓存
      const cached = uni.getStorageSync('userInfo')
      if (cached) {
        this.userInfo = cached
      }
    },
    async loadData() {
      // 模拟数据
      this.checkinDays = 12
      this.todayChecked = true
      this.timeline = [
        { _id: 1, type: 'checkin', title: '第12天打卡完成', date: '2026-04-02', notes: '坚持就是胜利！' },
        { _id: 2, type: 'checkin', title: '第11天打卡完成', date: '2026-04-01', notes: '加油！' },
        { _id: 3, type: 'milestone', title: '开始备孕之旅', date: '2026-03-20', notes: '我们决定要一个小宝宝了' }
      ]
    },
    getTypeColor(type) {
      const colors = { checkin: '#6BCB9A', milestone: '#FFD93D', report: '#FF8A5C' }
      return colors[type] || '#FF8A5C'
    },
    getTypeName(type) {
      const names = { checkin: '打卡', milestone: '里程碑', report: '报告' }
      return names[type] || '记录'
    },
    formatDate(dateStr) {
      const d = new Date(dateStr)
      return `${d.getMonth() + 1}/${d.getDate()}`
    },
    goCheckin() {
      uni.switchTab({ url: '/pages/checkin/index' })
    },
    viewMore() {
      uni.showToast({ title: '功能开发中', icon: 'none' })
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
.navbar-date { font-size: 13px; color: #9B9B9B; margin-top: 2px; display: block; }

/* 内容 */
.content { min-height: 100vh; padding: 20px; box-sizing: border-box; }

/* 状态卡片 */
.status-card { background: #FFFFFF; border-radius: 20px; padding: 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 24px; }
.card-left { display: flex; align-items: center; }
.avatar-ring { position: relative; }
.avatar { width: 56px; height: 56px; border-radius: 28px; background: #FFE8D6; }
.avatar-badge { position: absolute; bottom: -2px; right: -2px; width: 20px; height: 20px; background: #6BCB9A; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.badge-icon { width: 12px; height: 12px; }
.card-info { margin-left: 14px; }
.card-title { font-size: 16px; font-weight: 600; color: #4A4A4A; }
.card-subtitle { font-size: 13px; color: #9B9B9B; margin-top: 4px; display: block; }
.card-right { display: flex; align-items: center; }
.days-circle { width: 52px; height: 52px; border-radius: 26px; background: linear-gradient(135deg, #FF8A5C 0%, #FFB7B2 100%); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.days-num { font-size: 20px; font-weight: 700; color: #FFFFFF; }
.days-label { font-size: 10px; color: rgba(255,255,255,0.8); }
.card-arrow { margin-left: 12px; }
.arrow-icon { width: 16px; height: 16px; opacity: 0.5; }

/* 时间线 */
.timeline-section { margin-bottom: 20px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.section-title { font-size: 18px; font-weight: 600; color: #4A4A4A; }
.section-more { font-size: 13px; color: #FF8A5C; }
.timeline-list { position: relative; padding-left: 16px; }
.timeline-item { position: relative; margin-bottom: 16px; }
.timeline-dot { position: absolute; left: -20px; top: 6px; width: 10px; height: 10px; border-radius: 5px; }
.timeline-card { background: #FFFFFF; border-radius: 14px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.timeline-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.timeline-type { font-size: 11px; color: #FF8A5C; background: rgba(255,138,92,0.1); padding: 3px 8px; border-radius: 4px; }
.timeline-date { font-size: 12px; color: #9B9B9B; }
.timeline-title { font-size: 15px; font-weight: 500; color: #4A4A4A; }
.timeline-notes { font-size: 13px; color: #9B9B9B; margin-top: 6px; display: block; }

/* 空状态 */
.empty-timeline { background: #FFFFFF; border-radius: 16px; padding: 40px 20px; text-align: center; }
.empty-icon { width: 48px; height: 48px; opacity: 0.5; margin-bottom: 12px; }
.empty-text { font-size: 15px; color: #4A4A4A; display: block; }
.empty-hint { font-size: 13px; color: #9B9B9B; margin-top: 4px; display: block; }

/* 激励文案 */
.motivation-card { background: linear-gradient(135deg, rgba(255,138,92,0.08) 0%, rgba(255,183,178,0.08) 100%); border-radius: 16px; padding: 16px; display: flex; align-items: center; margin-bottom: 20px; }
.motivation-icon { width: 20px; height: 20px; margin-right: 10px; flex-shrink: 0; }
.motivation-text { font-size: 14px; color: #4A4A4A; line-height: 1.5; }

.footer-space { height: 40px; }

/* 悬浮按钮 */
.fab-checkin { position: fixed; bottom: 100px; right: 20px; width: 56px; height: 56px; border-radius: 28px; background: linear-gradient(135deg, #FF8A5C 0%, #FFB7B2 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(255,138,92,0.4); }
.fab-checkin.checked { background: #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.fab-icon { width: 24px; height: 24px; }
</style>
