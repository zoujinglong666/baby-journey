<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <image class="back-icon" src="/static/icons/arrow-left.svg" mode="aspectFit" />
        </view>
        <text class="navbar-title">勋章墙</text>
        <view class="navbar-placeholder" />
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 勋章进度 -->
      <view class="progress-card">
        <text class="progress-title">已获得 {{ earnedCount }} / {{ totalCount }} 枚勋章</text>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: (earnedCount / totalCount * 100) + '%' }" />
        </view>
      </view>

      <!-- 已获得勋章 -->
      <view class="badge-section" v-if="earnedBadges.length > 0">
        <text class="section-title">已获得</text>
        <view class="badge-grid">
          <view v-for="badge in earnedBadges" :key="badge.id" class="badge-card earned" @click="showBadgeDetail(badge)">
            <view class="badge-icon-wrap" :style="{ background: badge.gradient }">
              <image class="badge-icon" :src="badge.icon" mode="aspectFit" />
            </view>
            <text class="badge-name">{{ badge.name }}</text>
            <text class="badge-date">{{ badge.earnedDate }}</text>
          </view>
        </view>
      </view>

      <!-- 未获得勋章 -->
      <view class="badge-section" v-if="lockedBadges.length > 0">
        <text class="section-title">即将获得</text>
        <view class="badge-grid">
          <view v-for="badge in lockedBadges" :key="badge.id" class="badge-card locked" @click="showBadgeTip(badge)">
            <view class="badge-icon-wrap locked-wrap">
              <image class="badge-icon" :src="badge.icon" mode="aspectFit" />
            </view>
            <text class="badge-name locked-name">{{ badge.name }}</text>
            <text class="badge-condition">{{ badge.condition }}</text>
          </view>
        </view>
      </view>

      <!-- 勋章故事 -->
      <view class="story-card">
        <text class="story-title">每一枚勋章，都是爱的见证</text>
        <text class="story-text">从第一天的勇气，到第90天的坚持，你们的每一次打卡，都是为了迎接那个小天使的到来。勋章不只是荣誉，更是这段旅程中最温暖的纪念。</text>
      </view>

      <view class="footer-space" />
    </scroll-view>

    <!-- 勋章详情弹窗 -->
    <view v-if="showModal" class="modal-mask" @click="showModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-badge" :style="{ background: currentBadge.gradient || '#FFE8D6' }">
          <image class="modal-icon" :src="currentBadge.icon" mode="aspectFit" />
        </view>
        <text class="modal-name">{{ currentBadge.name }}</text>
        <text class="modal-desc">{{ currentBadge.description }}</text>
        <view class="modal-btn" @click="showModal = false">
          <text class="modal-btn-text">太棒了</text>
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
      earnedBadges: [],
      lockedBadges: [],
      showModal: false,
      currentBadge: {},
      allBadges: [
        {
          id: 'first',
          name: '初次打卡',
          condition: '完成第1天打卡',
          description: '勇敢迈出第一步！这是你们备孕旅程的起点，未来可期。',
          icon: '/static/icons/badge-start.svg',
          gradient: 'linear-gradient(135deg, #6BCB9A, #8DD9B8)',
          day: 1
        },
        {
          id: 'week1',
          name: '坚持7天',
          condition: '连续打卡7天',
          description: '一周的坚持！好习惯正在养成，你们做得很棒。',
          icon: '/static/icons/badge-star.svg',
          gradient: 'linear-gradient(135deg, #FFD93D, #FFE570)',
          day: 7
        },
        {
          id: 'month1',
          name: '满月勋章',
          condition: '连续打卡30天',
          description: '一个月的陪伴！叶酸已经在为宝宝铺路了。',
          icon: '/static/icons/medal.svg',
          gradient: 'linear-gradient(135deg, #FF8A5C, #FFB7B2)',
          day: 30
        },
        {
          id: 'twomonth',
          name: '双月徽章',
          condition: '连续打卡60天',
          description: '两个月的坚持！你们离目标越来越近了。',
          icon: '/static/icons/medal.svg',
          gradient: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
          day: 60
        },
        {
          id: 'complete',
          name: '90日荣耀',
          condition: '完成90天计划',
          description: '恭喜！你们完成了90天叶酸计划，为宝宝准备好了第一份礼物。',
          icon: '/static/icons/badge-star.svg',
          gradient: 'linear-gradient(135deg, #FF8A5C, #FFD93D, #6BCB9A)',
          day: 90
        }
      ]
    }
  },
  computed: {
    totalCount() { return this.allBadges.length },
    earnedCount() { return this.earnedBadges.length }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
    this.loadBadges()
  },
  methods: {
    goBack() { uni.navigateBack() },
    loadBadges() {
      // 从本地存储读取已获得的勋章
      const earnedIds = uni.getStorageSync('earnedBadges') || []
      const checkinDays = uni.getStorageSync('checkinDays') || 12

      this.earnedBadges = this.allBadges
        .filter(b => b.day <= checkinDays)
        .map(b => ({
          ...b,
          earnedDate: '2026/04/01'
        }))

      this.lockedBadges = this.allBadges.filter(b => b.day > checkinDays)
    },
    showBadgeDetail(badge) {
      this.currentBadge = badge
      this.showModal = true
    },
    showBadgeTip(badge) {
      uni.showToast({ title: `${badge.condition}后解锁`, icon: 'none' })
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

.progress-card { background: #FFFFFF; border-radius: 16px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); margin-bottom: 24px; }
.progress-title { font-size: 14px; color: #9B9B9B; margin-bottom: 12px; display: block; }
.progress-bar { width: 100%; height: 8px; background: #F0F0F0; border-radius: 4px; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #FF8A5C, #FFD93D, #6BCB9A); border-radius: 4px; transition: width 0.3s ease; }

.badge-section { margin-bottom: 24px; }
.section-title { font-size: 16px; font-weight: 600; color: #4A4A4A; margin-bottom: 14px; display: block; }
.badge-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.badge-card { background: #FFFFFF; border-radius: 16px; padding: 16px 8px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
.badge-card.earned {}
.badge-card.locked { opacity: 0.7; }
.badge-icon-wrap { width: 56px; height: 56px; border-radius: 28px; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; }
.locked-wrap { background: #F0F0F0 !important; }
.badge-icon { width: 28px; height: 28px; }
.badge-name { font-size: 13px; font-weight: 600; color: #4A4A4A; display: block; }
.locked-name { color: #9B9B9B !important; }
.badge-date { font-size: 11px; color: #9B9B9B; margin-top: 2px; display: block; }
.badge-condition { font-size: 11px; color: #9B9B9B; margin-top: 4px; display: block; }

.story-card { background: linear-gradient(135deg, rgba(255,138,92,0.1), rgba(255,217,61,0.1)); border-radius: 16px; padding: 20px; margin-top: 8px; }
.story-title { font-size: 15px; font-weight: 600; color: #FF8A5C; margin-bottom: 10px; display: block; }
.story-text { font-size: 14px; color: #666; line-height: 1.7; }

.footer-space { height: 40px; }

.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #FFFFFF; border-radius: 24px; padding: 36px 28px 28px; width: 280px; text-align: center; }
.modal-badge { width: 80px; height: 80px; border-radius: 40px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; }
.modal-icon { width: 40px; height: 40px; }
.modal-name { font-size: 20px; font-weight: 700; color: #4A4A4A; margin-bottom: 10px; display: block; }
.modal-desc { font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 24px; display: block; }
.modal-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 12px; }
.modal-btn-text { font-size: 15px; color: #fff; font-weight: 600; }
</style>
