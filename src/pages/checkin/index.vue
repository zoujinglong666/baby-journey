<template>
  <view class="page">
    <!-- 自定义导航栏 -->
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">90天叶酸计划</text>
        <text class="navbar-subtitle">{{ todayDate }}</text>
      </view>
    </view>

    <!-- 主内容区 -->
    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 进度环区域 -->
      <view class="progress-section">
        <view class="progress-ring-container">
          <!-- 背景环 -->
          <view class="ring-bg" />
          <!-- 进度环 -->
          <view class="ring-progress" :style="{ '--progress': progressPercent + '%' }" />
          <!-- 中心内容 -->
          <view class="ring-center">
            <text class="ring-days">{{ checkinDays }}</text>
            <text class="ring-unit">天</text>
            <text class="ring-total">/ 90</text>
          </view>
          <!-- 彩虹渐变遮罩 -->
          <view class="rainbow-overlay" :style="{ opacity: progressPercent / 100 }" />
        </view>
        
        <text class="progress-hint">{{ progressHint }}</text>
      </view>

      <!-- 打卡按钮 -->
      <view class="checkin-btn" :class="{ 'checked': todayChecked }" @click="doCheckin">
        <view class="btn-icon">
          <image v-if="!todayChecked" class="icon-check" src="/static/icons/check.svg" mode="aspectFit" />
          <image v-else class="icon-check" src="/static/icons/check-done.svg" mode="aspectFit" />
        </view>
        <text class="btn-text">{{ todayChecked ? '今日已打卡' : '立即打卡' }}</text>
      </view>

      <!-- 统计卡片 -->
      <view class="stats-row">
        <view class="stat-card">
          <text class="stat-value">{{ consecutiveDays }}</text>
          <text class="stat-label">连续天数</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ missedDays }}</text>
          <text class="stat-label">漏打天数</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ totalDays }}</text>
          <text class="stat-label">累计天数</text>
        </view>
      </view>

      <!-- 日历区域 -->
      <view class="calendar-section">
        <view class="section-header">
          <view class="header-left">
            <image class="icon-calendar" src="/static/icons/calendar.svg" mode="aspectFit" />
            <text class="section-title">打卡日历</text>
          </view>
          <view class="month-selector">
            <text class="month-btn" @click="prevMonth">
              <image class="icon-arrow" src="/static/icons/arrow-left.svg" mode="aspectFit" />
            </text>
            <text class="current-month">{{ currentMonthText }}</text>
            <text class="month-btn" @click="nextMonth">
              <image class="icon-arrow" src="/static/icons/arrow-right.svg" mode="aspectFit" />
            </text>
          </view>
        </view>

        <!-- 星期标题 -->
        <view class="weekdays">
          <text v-for="day in weekdays" :key="day" class="weekday">{{ day }}</text>
        </view>

        <!-- 日历网格 -->
        <view class="calendar-grid">
          <view 
            v-for="(day, index) in calendarDays" 
            :key="index" 
            class="calendar-day"
            :class="{ 
              'checked': day.checked, 
              'today': day.isToday,
              'empty': !day.day,
              'future': day.isFuture
            }"
          >
            <text v-if="day.day" class="day-num">{{ day.day }}</text>
            <view v-if="day.checked" class="check-dot" />
          </view>
        </view>
      </view>

      <!-- 激励文案 -->
      <view class="motivation-card">
        <image class="icon-heart" src="/static/icons/heart.svg" mode="aspectFit" />
        <text class="motivation-text">{{ motivationText }}</text>
      </view>

      <!-- 底部留白 -->
      <view class="footer-space" />
    </scroll-view>

    <!-- 打卡成功弹窗 -->
    <view v-if="showSuccessModal" class="success-modal" @click="showSuccessModal = false">
      <view class="modal-content" @click.stop>
        <view class="success-icon">
          <image class="icon-success" src="/static/icons/success.svg" mode="aspectFit" />
        </view>
        <text class="success-title">太棒了！</text>
        <text class="success-desc">小天使又近了一步</text>
        <view class="success-stats">
          <text class="stats-text">已坚持 {{ checkinDays }} 天</text>
        </view>
        <view class="success-btn" @click="showSuccessModal = false">
          <text class="success-btn-text">继续加油</text>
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
      checkinDays: 0,
      consecutiveDays: 0,
      totalDays: 0,
      missedDays: 0,
      todayChecked: false,
      showSuccessModal: false,
      records: [],
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth(),
      weekdays: ['日', '一', '二', '三', '四', '五', '六'],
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
    todayDate() {
      const d = new Date()
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    },
    progressPercent() {
      return Math.min((this.checkinDays / 90) * 100, 100)
    },
    progressHint() {
      if (this.checkinDays >= 90) return '恭喜完成90天计划！'
      if (this.checkinDays >= 60) return '坚持就是胜利，胜利在望！'
      if (this.checkinDays >= 30) return '太棒了，继续保持！'
      if (this.checkinDays >= 7) return '一周达成，养成好习惯！'
      if (this.checkinDays >= 1) return '好的开始，加油！'
      return '开始你的90天叶酸计划'
    },
    currentMonthText() {
      return `${this.currentYear}年${this.currentMonth + 1}月`
    },
    calendarDays() {
      const days = []
      const firstDay = new Date(this.currentYear, this.currentMonth, 1)
      const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // 填充空白
      for (let i = 0; i < firstDay.getDay(); i++) {
        days.push({ day: null, checked: false, isToday: false, isFuture: false })
      }

      // 填充日期
      for (let d = 1; d <= lastDay.getDate(); d++) {
        const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        const dateObj = new Date(this.currentYear, this.currentMonth, d)
        dateObj.setHours(0, 0, 0, 0)
        
        days.push({
          day: d,
          date: dateStr,
          checked: this.records.includes(dateStr),
          isToday: dateObj.getTime() === today.getTime(),
          isFuture: dateObj > today
        })
      }

      return days
    },
    motivationText() {
      return this.motivationTexts[Math.floor(Math.random() * this.motivationTexts.length)]
    }
  },
  onLoad() {
    const systemInfo = uni.getSystemInfoSync()
    this.statusBarHeight = systemInfo.statusBarHeight || 44
  },
  onShow() {
    this.loadCheckinData()
  },
  methods: {
    async loadCheckinData() {
      try {
        const res = await uniCloud.callFunction({
          name: 'checkin-stats',
          data: {}
        })
        if (res.result.code === 0) {
          const data = res.result.data
          this.checkinDays = data.totalDays || 0
          this.consecutiveDays = data.consecutiveDays || 0
          this.totalDays = data.totalDays || 0
          this.missedDays = data.missedDays || 0
          this.records = data.records?.map(r => r.date) || []
          
          const today = new Date().toISOString().split('T')[0]
          this.todayChecked = this.records.includes(today)
        }
      } catch (e) {
        console.error('加载数据失败', e)
        // 模拟数据用于测试
        this.checkinDays = 12
        this.consecutiveDays = 5
        this.totalDays = 12
        this.missedDays = 2
        this.records = [
          '2026-03-20', '2026-03-21', '2026-03-22', '2026-03-23', '2026-03-24',
          '2026-03-25', '2026-03-26', '2026-03-28', '2026-03-29', '2026-03-30',
          '2026-03-31', '2026-04-01'
        ]
        this.todayChecked = true
      }
    },
    async doCheckin() {
      if (this.todayChecked) {
        uni.showToast({ title: '今日已打卡', icon: 'none' })
        return
      }

      try {
        uni.showLoading({ title: '打卡中...', mask: true })
        const res = await uniCloud.callFunction({
          name: 'checkin-do',
          data: {}
        })
        uni.hideLoading()

        if (res.result.code === 0) {
          this.todayChecked = true
          this.checkinDays++
          this.consecutiveDays++
          this.totalDays++
          this.records.push(new Date().toISOString().split('T')[0])
          this.showSuccessModal = true
        } else {
          uni.showToast({ title: res.result.message || '打卡失败', icon: 'none' })
        }
      } catch (e) {
        uni.hideLoading()
        // 模拟打卡成功
        this.todayChecked = true
        this.checkinDays++
        this.consecutiveDays++
        this.totalDays++
        this.records.push(new Date().toISOString().split('T')[0])
        this.showSuccessModal = true
      }
    },
    prevMonth() {
      if (this.currentMonth === 0) {
        this.currentMonth = 11
        this.currentYear--
      } else {
        this.currentMonth--
      }
    },
    nextMonth() {
      if (this.currentMonth === 11) {
        this.currentMonth = 0
        this.currentYear++
      } else {
        this.currentMonth++
      }
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%);
}

/* 导航栏 */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: linear-gradient(180deg, #FFF9F0 0%, rgba(255,249,240,0.9) 100%);
  backdrop-filter: blur(10px);
}

.navbar-content {
  padding: 16px 20px 12px;
  display: flex;
  flex-direction: column;
}

.navbar-title {
  font-size: 22px;
  font-weight: 600;
  color: #4A4A4A;
  letter-spacing: 0.5px;
}

.navbar-subtitle {
  font-size: 13px;
  color: #9B9B9B;
  margin-top: 2px;
}

/* 内容区 */
.content {
  min-height: 100vh;
  padding: 20px;
  box-sizing: border-box;
}

/* 进度环区域 */
.progress-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0 20px;
}

.progress-ring-container {
  position: relative;
  width: 200px;
  height: 200px;
}

.ring-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: rgba(255,138,92,0.15);
}

.ring-progress {
  position: absolute;
  top: 0;
  left: 0;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: conic-gradient(
    from 180deg,
    #6BCB9A 0deg,
    #FFD93D 90deg,
    #FF8A5C 180deg,
    #FFB7B2 270deg,
    transparent var(--progress),
    transparent 360deg
  );
  transition: background 0.5s ease;
}

.ring-center {
  position: absolute;
  top: 24px;
  left: 24px;
  width: 152px;
  height: 152px;
  border-radius: 76px;
  background: linear-gradient(180deg, #FFF9F0 0%, #FFFFFF 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2px 8px rgba(255,138,92,0.1);
}

.ring-days {
  font-size: 48px;
  font-weight: 700;
  color: #FF8A5C;
  line-height: 1;
}

.ring-unit {
  font-size: 16px;
  color: #FF8A5C;
  margin-left: 2px;
}

.ring-total {
  font-size: 14px;
  color: #9B9B9B;
  margin-top: 4px;
}

.rainbow-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: linear-gradient(180deg, rgba(107,203,154,0.3) 0%, rgba(255,217,61,0.3) 50%, rgba(255,138,92,0.3) 100%);
  pointer-events: none;
}

.progress-hint {
  font-size: 15px;
  color: #4A4A4A;
  margin-top: 20px;
  text-align: center;
}

/* 打卡按钮 */
.checkin-btn {
  margin: 24px auto;
  width: calc(100% - 40px);
  max-width: 320px;
  height: 56px;
  border-radius: 28px;
  background: linear-gradient(135deg, #FF8A5C 0%, #FFB7B2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(255,138,92,0.35);
  transition: all 0.2s ease;
}

.checkin-btn:active {
  transform: scale(0.98);
  box-shadow: 0 4px 16px rgba(255,138,92,0.3);
}

.checkin-btn.checked {
  background: linear-gradient(135deg, #E5E5E5 0%, #D5D5D5 100%);
  box-shadow: none;
}

.btn-icon {
  width: 24px;
  height: 24px;
  margin-right: 8px;
}

.icon-check {
  width: 24px;
  height: 24px;
}

.btn-text {
  font-size: 17px;
  font-weight: 500;
  color: #FFFFFF;
}

.checkin-btn.checked .btn-text {
  color: #9B9B9B;
}

/* 统计卡片 */
.stats-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 24px;
}

.stat-card {
  flex: 1;
  background: #FFFFFF;
  border-radius: 16px;
  padding: 16px 12px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0,0,0,0.05);
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #FF8A5C;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #9B9B9B;
  margin-top: 4px;
}

/* 日历区域 */
.calendar-section {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
}

.icon-calendar {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #4A4A4A;
}

.month-selector {
  display: flex;
  align-items: center;
}

.month-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-arrow {
  width: 16px;
  height: 16px;
  opacity: 0.5;
}

.current-month {
  font-size: 14px;
  color: #4A4A4A;
  margin: 0 8px;
}

/* 星期标题 */
.weekdays {
  display: flex;
  margin-bottom: 8px;
}

.weekday {
  flex: 1;
  text-align: center;
  font-size: 12px;
  color: #9B9B9B;
  padding: 8px 0;
}

/* 日历网格 */
.calendar-grid {
  display: flex;
  flex-wrap: wrap;
}

.calendar-day {
  width: 14.28%;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  margin-bottom: 4px;
}

.calendar-day.empty {
  opacity: 0;
}

.day-num {
  font-size: 14px;
  color: #4A4A4A;
  z-index: 1;
}

.calendar-day.today .day-num {
  color: #FF8A5C;
  font-weight: 600;
}

.calendar-day.today::before {
  content: '';
  position: absolute;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #FF8A5C;
  opacity: 0.5;
}

.calendar-day.checked {
  background: linear-gradient(135deg, #6BCB9A 0%, #8DD9B8 100%);
  border-radius: 50%;
  margin: 4px;
  width: calc(14.28% - 8px);
}

.calendar-day.checked .day-num {
  color: #FFFFFF;
  font-weight: 500;
}

.calendar-day.future .day-num {
  color: #D5D5D5;
}

.check-dot {
  position: absolute;
  bottom: 4px;
  width: 4px;
  height: 4px;
  border-radius: 2px;
  background: #6BCB9A;
}

/* 激励卡片 */
.motivation-card {
  background: linear-gradient(135deg, rgba(255,138,92,0.1) 0%, rgba(255,183,178,0.1) 100%);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.icon-heart {
  width: 24px;
  height: 24px;
  margin-right: 12px;
  flex-shrink: 0;
}

.motivation-text {
  font-size: 14px;
  color: #4A4A4A;
  line-height: 1.6;
}

.footer-space {
  height: 40px;
}

/* 成功弹窗 */
.success-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #FFFFFF;
  border-radius: 24px;
  padding: 40px 30px 30px;
  width: 280px;
  text-align: center;
  animation: modalIn 0.3s ease;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.success-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #6BCB9A 0%, #8DD9B8 100%);
  border-radius: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-success {
  width: 40px;
  height: 40px;
}

.success-title {
  font-size: 22px;
  font-weight: 600;
  color: #4A4A4A;
  margin-bottom: 8px;
}

.success-desc {
  font-size: 15px;
  color: #9B9B9B;
}

.success-stats {
  margin: 24px 0;
  padding: 16px;
  background: rgba(255,138,92,0.1);
  border-radius: 12px;
}

.stats-text {
  font-size: 16px;
  color: #FF8A5C;
  font-weight: 500;
}

.success-btn {
  background: linear-gradient(135deg, #FF8A5C 0%, #FFB7B2 100%);
  border-radius: 24px;
  padding: 14px;
  margin-top: 8px;
}

.success-btn-text {
  font-size: 16px;
  font-weight: 500;
  color: #FFFFFF;
}
</style>
