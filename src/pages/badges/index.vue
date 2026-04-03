<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">勋章墙</text>
        <view style="width: 32px;" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 100) + 'px' }">
      <!-- 统计 -->
      <view class="stats-header">
        <text class="stats-num">{{ earnedBadges.length }}</text>
        <text class="stats-label">/ {{ allBadges.length }} 勋章已解锁</text>
      </view>

      <!-- 已获得 -->
      <view class="section" v-if="earnedBadges.length > 0">
        <text class="section-title">已获得</text>
        <view class="badge-grid">
          <view v-for="badge in earnedBadges" :key="badge.id" class="badge-item earned" @click="showBadgeDetail(badge)">
            <view class="badge-icon-wrap" :style="{ backgroundColor: badge.color }">
              <image class="badge-icon" :src="badge.icon" mode="aspectFit" />
            </view>
            <text class="badge-name">{{ badge.name }}</text>
            <text class="badge-date">{{ formatDate(badge.earnedAt) }}</text>
          </view>
        </view>
      </view>

      <!-- 待解锁 -->
      <view class="section" v-if="lockedBadges.length > 0">
        <text class="section-title">待解锁</text>
        <view class="badge-grid">
          <view v-for="badge in lockedBadges" :key="badge.id" class="badge-item locked" @click="showBadgeDetail(badge)">
            <view class="badge-icon-wrap" style="background: #E5E5E5;">
              <image class="badge-icon" :src="badge.icon" mode="aspectFit" style="opacity: 0.3;" />
            </view>
            <text class="badge-name">{{ badge.name }}</text>
            <text class="badge-hint">{{ badge.condition }}</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="earnedBadges.length === 0">
        <image class="empty-icon" src="/static/icons/medal.svg" mode="aspectFit" />
        <text class="empty-text">还没有获得勋章</text>
        <text class="empty-hint">坚持打卡，解锁更多勋章吧！</text>
      </view>
    </scroll-view>

    <!-- 详情弹窗 -->
    <view v-if="showDetail" class="modal-mask" @click="showDetail = false">
      <view class="modal-content" @click.stop>
        <view class="detail-icon-wrap" :style="{ backgroundColor: currentBadge.color }">
          <image class="detail-icon" :src="currentBadge.icon" mode="aspectFit" />
        </view>
        <text class="detail-name">{{ currentBadge.name }}</text>
        <text class="detail-desc">{{ currentBadge.desc }}</text>
        <text class="detail-condition">解锁条件：{{ currentBadge.condition }}</text>
        <view v-if="currentBadge.earnedAt" class="detail-earned">
          <text class="earned-text">获得于 {{ formatDate(currentBadge.earnedAt) }}</text>
        </view>
        <view class="modal-close" @click="showDetail = false">
          <text class="close-text">关闭</text>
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
      allBadges: [],
      earnedBadges: [],
      showDetail: false,
      currentBadge: {}
    }
  },
  computed: {
    lockedBadges() {
      const earnedIds = this.earnedBadges.map(b => b.id)
      return this.allBadges.filter(b => !earnedIds.includes(b.id))
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    this.loadBadges()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    async loadBadges() {
      try {
        const res = await uniCloud.callFunction({ name: 'badge-list', data: {} })
        if (res.result.code === 0) {
          this.allBadges = res.result.all || []
          this.earnedBadges = res.result.earned || []
        }
      } catch (e) {
        // 模拟数据
        this.allBadges = [
          { id: 1, name: '初次打卡', icon: '/static/icons/badge-start.svg', color: '#6BCB9A', desc: '开启备孕之旅的第一步', condition: '完成第一次打卡', earnedAt: '2026-03-20' },
          { id: 2, name: '坚持7天', icon: '/static/icons/badge-star.svg', color: '#FFD93D', desc: '养成好习惯的开始', condition: '连续打卡7天', earnedAt: '2026-03-27' },
          { id: 3, name: '坚持30天', icon: '/static/icons/badge-star.svg', color: '#FF8A5C', desc: '坚持就是胜利', condition: '连续打卡30天' },
          { id: 4, name: '坚持60天', icon: '/static/icons/badge-star.svg', color: '#A78BFA', desc: '胜利在望', condition: '连续打卡60天' },
          { id: 5, name: '坚持90天', icon: '/static/icons/badge-star.svg', color: '#F472B6', desc: '完成90天计划！', condition: '连续打卡90天' },
          { id: 6, name: '完美主义', icon: '/static/icons/badge-star.svg', color: '#22D3EE', desc: '从不漏打卡', condition: '无漏打卡完成90天' }
        ]
        this.earnedBadges = this.allBadges.filter(b => b.earnedAt)
      }
    },
    showBadgeDetail(badge) {
      this.currentBadge = badge
      this.showDetail = true
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      return `${d.getMonth() + 1}月${d.getDate()}日`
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

/* 统计 */
.stats-header { text-align: center; padding: 20px 0 30px; }
.stats-num { font-size: 48px; font-weight: 700; color: #FF8A5C; }
.stats-label { font-size: 14px; color: #9B9B9B; margin-left: 8px; }

/* 分区 */
.section { margin-bottom: 24px; }
.section-title { font-size: 16px; font-weight: 600; color: #4A4A4A; margin-bottom: 14px; display: block; }
.badge-grid { display: flex; flex-wrap: wrap; gap: 16px; }
.badge-item { width: calc(33.33% - 11px); background: #FFFFFF; border-radius: 16px; padding: 16px 12px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.badge-icon-wrap { width: 48px; height: 48px; border-radius: 24px; margin: 0 auto 10px; display: flex; align-items: center; justify-content: center; }
.badge-icon { width: 24px; height: 24px; }
.badge-name { font-size: 13px; font-weight: 500; color: #4A4A4A; display: block; }
.badge-date { font-size: 11px; color: #6BCB9A; margin-top: 4px; display: block; }
.badge-hint { font-size: 11px; color: #9B9B9B; margin-top: 4px; display: block; }

/* 空状态 */
.empty-state { text-align: center; padding: 60px 20px; }
.empty-icon { width: 64px; height: 64px; opacity: 0.4; margin-bottom: 16px; }
.empty-text { font-size: 16px; color: #4A4A4A; display: block; }
.empty-hint { font-size: 13px; color: #9B9B9B; margin-top: 6px; display: block; }

/* 弹窗 */
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #FFFFFF; border-radius: 24px; padding: 32px 28px 28px; width: 300px; text-align: center; }
.detail-icon-wrap { width: 72px; height: 72px; border-radius: 36px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; }
.detail-icon { width: 36px; height: 36px; }
.detail-name { font-size: 20px; font-weight: 600; color: #4A4A4A; display: block; margin-bottom: 8px; }
.detail-desc { font-size: 14px; color: #9B9B9B; display: block; margin-bottom: 12px; }
.detail-condition { font-size: 12px; color: #FF8A5C; background: rgba(255,138,92,0.1); padding: 8px 14px; border-radius: 10px; display: inline-block; }
.detail-earned { margin-top: 16px; padding: 10px; background: rgba(107,203,154,0.1); border-radius: 10px; }
.earned-text { font-size: 13px; color: #6BCB9A; }
.modal-close { margin-top: 20px; background: #F5F5F5; border-radius: 20px; padding: 12px; }
.close-text { font-size: 14px; color: #9B9B9B; }
</style>
