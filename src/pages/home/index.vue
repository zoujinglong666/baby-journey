<template>
  <view class="page">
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
            <text class="card-title">{{ userInfo.nickname || '备孕中' }}</text>
            <text class="card-subtitle">{{ progressHint }}</text>
          </view>
        </view>
        <view class="card-right">
          <view class="days-circle" :class="{ 'checked': todayChecked }">
            <text class="days-num">{{ checkinDays }}</text>
            <text class="days-label">天</text>
          </view>
          <image class="arrow-icon" src="/static/icons/arrow-right.svg" mode="aspectFit" />
        </view>
      </view>

      <!-- 今日状态 banner -->
      <view class="today-banner" :class="todayChecked ? 'banner-done' : 'banner-todo'" @click="goCheckin">
        <view class="banner-left">
          <view class="banner-dot" />
          <text class="banner-text">{{ todayChecked ? '今日叶酸已打卡，继续保持！' : '今天还没打卡，记得补充叶酸哦' }}</text>
        </view>
        <text class="banner-action">{{ todayChecked ? '查看' : '去打卡' }}</text>
      </view>

      <!-- 时间线 -->
      <view class="timeline-section">
        <view class="section-header">
          <text class="section-title">时光手帐</text>
          <text class="section-more" @click="loadMore">{{ hasMore ? '加载更多' : '已全部加载' }}</text>
        </view>

        <view v-if="loading" class="loading-wrap">
          <text class="loading-text">加载中...</text>
        </view>

        <view class="timeline-list" v-else-if="timeline.length > 0">
          <view v-for="(item, index) in timeline" :key="item._id || index" class="timeline-item">
            <view class="timeline-left">
              <view class="timeline-dot" :style="{ backgroundColor: getTypeColor(item.type) }" />
              <view v-if="index < timeline.length - 1" class="timeline-line" />
            </view>
            <view class="timeline-card">
              <view class="timeline-header">
                <view class="type-tag" :style="{ backgroundColor: getTypeColor(item.type) + '20', color: getTypeColor(item.type) }">
                  <text>{{ getTypeName(item.type) }}</text>
                </view>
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
          <text class="empty-hint">点击下方打卡开始你的旅程</text>
          <view class="empty-btn" @click="goCheckin">
            <text class="empty-btn-text">立即打卡</text>
          </view>
        </view>
      </view>

      <!-- 激励文案 -->
      <view class="motivation-card">
        <text class="motivation-quote">"</text>
        <text class="motivation-text">{{ motivationText }}</text>
        <text class="motivation-quote">"</text>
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
      userInfo: {},
      checkinDays: 0,
      todayChecked: false,
      timeline: [],
      loading: true,
      hasMore: false,
      page: 1,
      motivationIndex: 0,
      motivationTexts: [
        '坚持就是胜利，好情绪是最好的备孕药',
        '每一天的坚持，都在迎接新生命的到来',
        '你们的故事，正在被时光温柔记录',
        '每一个今天，都是未来回忆里闪闪发光的一天',
        '坚持打卡的你们，真的很棒',
        '宝宝在来的路上，你们辛苦了',
        '每一粒叶酸，都是给宝宝的礼物'
      ]
    }
  },
  computed: {
    greetingText() {
      const h = new Date().getHours()
      if (h < 6) return '夜深了，注意休息'
      if (h < 12) return '早上好'
      if (h < 14) return '中午好'
      if (h < 18) return '下午好'
      return '晚上好'
    },
    todayDate() {
      const d = new Date()
      const weeks = ['周日','周一','周二','周三','周四','周五','周六']
      return `${d.getMonth() + 1}月${d.getDate()}日 ${weeks[d.getDay()]}`
    },
    progressHint() {
      if (this.checkinDays >= 90) return '恭喜完成90天计划！'
      if (this.checkinDays >= 60) return `还剩 ${90 - this.checkinDays} 天，胜利在望！`
      if (this.checkinDays >= 30) return `已坚持 ${this.checkinDays} 天，太棒了！`
      if (this.checkinDays >= 7) return `连续打卡 ${this.checkinDays} 天，养成习惯！`
      if (this.checkinDays >= 1) return `已打卡 ${this.checkinDays} 天，好的开始！`
      return '开始你的90天叶酸计划'
    },
    motivationText() {
      return this.motivationTexts[this.motivationIndex]
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    this.motivationIndex = Math.floor(Math.random() * this.motivationTexts.length)
  },
  onShow() {
    this.loadUserInfo()
    this.loadTimeline()
    this.loadCheckinStatus()
  },
  methods: {
    loadUserInfo() {
      const cached = uni.getStorageSync('userInfo')
      if (cached) this.userInfo = cached
    },
    async loadCheckinStatus() {
      try {
        const res = await uniCloud.callFunction({ name: 'checkin-stats', data: {} })
        if (res.result.code === 0) {
          this.checkinDays = res.result.data.totalDays || 0
          const today = new Date().toISOString().split('T')[0]
          this.todayChecked = (res.result.data.records || []).some(r => r.date === today)
        }
      } catch (e) {
        this.checkinDays = 0
        this.todayChecked = false
      }
    },
    async loadTimeline(reset = true) {
      this.loading = true
      try {
        const res = await uniCloud.callFunction({
          name: 'timeline-list',
          data: { limit: 10, skip: reset ? 0 : this.timeline.length }
        })
        if (res.result.code === 0) {
          const list = res.result.data || []
          this.timeline = reset ? list : [...this.timeline, ...list]
          this.hasMore = list.length === 10
        }
      } catch (e) {
        // 使用模拟数据
        if (reset) {
          this.timeline = [
            { _id: '1', type: 'checkin', title: '第12天打卡完成', date: new Date().toISOString(), notes: '坚持就是胜利！' },
            { _id: '2', type: 'checkin', title: '第11天打卡完成', date: new Date(Date.now() - 86400000).toISOString(), notes: '' },
            { _id: '3', type: 'checkin', title: '第10天打卡完成', date: new Date(Date.now() - 86400000 * 2).toISOString(), notes: '' },
            { _id: '4', type: 'milestone', title: '开始备孕之旅', date: new Date(Date.now() - 86400000 * 12).toISOString(), notes: '我们决定要一个小宝宝了，加油！' }
          ]
          this.checkinDays = 12
          this.todayChecked = true
        }
        this.hasMore = false
      } finally {
        this.loading = false
      }
    },
    loadMore() {
      if (this.hasMore) this.loadTimeline(false)
    },
    getTypeColor(type) {
      return { checkin: '#6BCB9A', milestone: '#FFD93D', report: '#FF8A5C', vaccine: '#A78BFA' }[type] || '#FF8A5C'
    },
    getTypeName(type) {
      return { checkin: '叶酸打卡', milestone: '里程碑', report: '报告', vaccine: '疫苗' }[type] || '记录'
    },
    formatDate(dateStr) {
      const d = new Date(dateStr)
      const now = new Date()
      const diff = Math.floor((now - d) / 86400000)
      if (diff === 0) return '今天'
      if (diff === 1) return '昨天'
      if (diff < 7) return `${diff}天前`
      return `${d.getMonth() + 1}/${d.getDate()}`
    },
    goCheckin() {
      uni.switchTab({ url: '/pages/checkin/index' })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,249,240,0.95); backdrop-filter: blur(12px); }
.navbar-content { padding: 16px 20px 12px; }
.navbar-title { font-size: 22px; font-weight: 700; color: #4A4A4A; display: block; }
.navbar-date { font-size: 13px; color: #9B9B9B; margin-top: 2px; display: block; }
.content { min-height: 100vh; padding: 16px 16px 0; box-sizing: border-box; }

/* 状态卡片 */
.status-card { background: #FFFFFF; border-radius: 20px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 20px rgba(255,138,92,0.12); margin-bottom: 12px; }
.card-left { display: flex; align-items: center; flex: 1; }
.avatar-ring { position: relative; flex-shrink: 0; }
.avatar { width: 52px; height: 52px; border-radius: 26px; background: #FFE8D6; }
.avatar-badge { position: absolute; bottom: -2px; right: -2px; width: 18px; height: 18px; background: #6BCB9A; border-radius: 9px; display: flex; align-items: center; justify-content: center; border: 2px solid #fff; }
.badge-icon { width: 10px; height: 10px; }
.card-info { margin-left: 12px; flex: 1; }
.card-title { font-size: 16px; font-weight: 600; color: #4A4A4A; display: block; }
.card-subtitle { font-size: 12px; color: #9B9B9B; margin-top: 3px; display: block; }
.card-right { display: flex; align-items: center; gap: 8px; }
.days-circle { width: 48px; height: 48px; border-radius: 24px; background: linear-gradient(135deg, #FF8A5C, #FFB7B2); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.days-circle.checked { background: linear-gradient(135deg, #6BCB9A, #8DD9B8); }
.days-num { font-size: 18px; font-weight: 700; color: #fff; line-height: 1; }
.days-label { font-size: 10px; color: rgba(255,255,255,0.85); }
.arrow-icon { width: 14px; height: 14px; opacity: 0.35; }

/* 今日 banner */
.today-banner { border-radius: 14px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.banner-done { background: linear-gradient(135deg, rgba(107,203,154,0.15), rgba(141,217,184,0.15)); }
.banner-todo { background: linear-gradient(135deg, rgba(255,138,92,0.12), rgba(255,183,178,0.12)); }
.banner-left { display: flex; align-items: center; flex: 1; }
.banner-dot { width: 8px; height: 8px; border-radius: 4px; background: #6BCB9A; margin-right: 10px; flex-shrink: 0; }
.banner-todo .banner-dot { background: #FF8A5C; }
.banner-text { font-size: 13px; color: #4A4A4A; line-height: 1.4; }
.banner-action { font-size: 13px; color: #FF8A5C; font-weight: 500; margin-left: 8px; flex-shrink: 0; }
.banner-done .banner-action { color: #6BCB9A; }

/* 时间线 */
.timeline-section { margin-bottom: 16px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.section-title { font-size: 17px; font-weight: 600; color: #4A4A4A; }
.section-more { font-size: 13px; color: #FF8A5C; }
.loading-wrap { padding: 30px; text-align: center; }
.loading-text { font-size: 14px; color: #9B9B9B; }
.timeline-list { }
.timeline-item { display: flex; margin-bottom: 4px; }
.timeline-left { display: flex; flex-direction: column; align-items: center; margin-right: 12px; padding-top: 4px; }
.timeline-dot { width: 10px; height: 10px; border-radius: 5px; flex-shrink: 0; }
.timeline-line { width: 2px; flex: 1; background: #F0F0F0; margin-top: 4px; min-height: 20px; }
.timeline-card { flex: 1; background: #FFFFFF; border-radius: 14px; padding: 14px 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 10px; }
.timeline-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.type-tag { font-size: 11px; padding: 3px 8px; border-radius: 6px; font-weight: 500; }
.timeline-date { font-size: 12px; color: #9B9B9B; }
.timeline-title { font-size: 14px; font-weight: 500; color: #4A4A4A; display: block; }
.timeline-notes { font-size: 13px; color: #9B9B9B; margin-top: 5px; display: block; line-height: 1.5; }

/* 空状态 */
.empty-timeline { background: #FFFFFF; border-radius: 16px; padding: 48px 20px; text-align: center; }
.empty-icon { width: 56px; height: 56px; opacity: 0.4; margin-bottom: 14px; }
.empty-text { font-size: 16px; color: #4A4A4A; display: block; font-weight: 500; }
.empty-hint { font-size: 13px; color: #9B9B9B; margin-top: 6px; display: block; }
.empty-btn { margin: 20px auto 0; width: 120px; background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 20px; padding: 10px; }
.empty-btn-text { font-size: 14px; color: #fff; font-weight: 500; }

/* 激励文案 */
.motivation-card { background: linear-gradient(135deg, rgba(255,138,92,0.08), rgba(255,183,178,0.08)); border-radius: 16px; padding: 18px 20px; display: flex; align-items: flex-start; margin-bottom: 20px; gap: 8px; }
.motivation-quote { font-size: 28px; color: #FF8A5C; opacity: 0.4; line-height: 1; flex-shrink: 0; }
.motivation-text { font-size: 14px; color: #4A4A4A; line-height: 1.7; flex: 1; padding-top: 4px; }
.footer-space { height: 30px; }
</style>
