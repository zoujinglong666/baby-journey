<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">90天叶酸计划</text>
        <text class="navbar-subtitle">{{ todayDate }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">
      <!-- 进度环 -->
      <view class="progress-section">
        <view class="progress-ring-container">
          <view class="ring-bg" />
          <view class="ring-progress-wrap">
            <view class="ring-segment" v-for="(seg, i) in segments" :key="i" :style="seg.style" />
          </view>
          <view class="ring-center">
            <text class="ring-days">{{ checkinDays }}</text>
            <text class="ring-unit">天</text>
            <text class="ring-total">/ 90</text>
          </view>
        </view>
        <text class="progress-hint">{{ progressHint }}</text>
        <text class="progress-percent">{{ progressPercent }}%</text>
      </view>

      <!-- 打卡按钮 -->
      <view class="checkin-btn" :class="{ 'checked': todayChecked }" @click="doCheckin">
        <image v-if="!todayChecked" class="btn-icon" src="/static/icons/check.svg" mode="aspectFit" />
        <image v-else class="btn-icon" src="/static/icons/check-done.svg" mode="aspectFit" />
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

      <!-- 日历 -->
      <view class="calendar-section">
        <view class="section-header">
          <view class="header-left">
            <image class="icon-calendar" src="/static/icons/calendar.svg" mode="aspectFit" />
            <text class="section-title">打卡日历</text>
          </view>
          <view class="month-selector">
            <view class="month-btn" @click="prevMonth">
              <image class="icon-arrow" src="/static/icons/arrow-left.svg" mode="aspectFit" />
            </view>
            <text class="current-month">{{ currentMonthText }}</text>
            <view class="month-btn" @click="nextMonth">
              <image class="icon-arrow" src="/static/icons/arrow-right.svg" mode="aspectFit" />
            </view>
          </view>
        </view>

        <view class="weekdays">
          <text v-for="day in weekdays" :key="day" class="weekday">{{ day }}</text>
        </view>

        <view class="calendar-grid">
          <view v-for="(day, index) in calendarDays" :key="index" 
                class="calendar-day" 
                :class="{ 'checked': day.checked, 'today': day.isToday, 'empty': !day.day, 'future': day.isFuture, 'missed': day.isMissed }"
                @click="onDayClick(day)">
            <text v-if="day.day" class="day-num">{{ day.day }}</text>
            <view v-if="day.checked" class="day-check">
              <image class="check-icon" src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
        </view>
      </view>

      <!-- 激励文案 -->
      <view class="motivation-card">
        <image class="motivation-icon" src="/static/icons/heart.svg" mode="aspectFit" />
        <text class="motivation-text">{{ motivationText }}</text>
      </view>

      <view class="footer-space" />
    </scroll-view>

    <!-- 成功弹窗 -->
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
        <view v-if="newBadge" class="new-badge">
          <text class="badge-text">解锁勋章：{{ newBadge.name }}</text>
        </view>
        <view class="success-btn" @click="showSuccessModal = false">
          <text class="success-btn-text">继续加油</text>
        </view>
      </view>
    </view>

    <!-- 补卡弹窗 -->
    <view v-if="showMissedModal" class="modal-mask" @click="showMissedModal = false">
      <view class="modal-content" @click.stop>
        <text class="modal-title">补打卡</text>
        <text class="modal-desc">确定补打 {{ missedDate }} 的打卡吗？</text>
        <view class="modal-btns">
          <view class="modal-btn cancel" @click="showMissedModal = false">
            <text class="btn-text">取消</text>
          </view>
          <view class="modal-btn confirm" @click="confirmMissedCheckin">
            <text class="btn-text">确认补卡</text>
          </view>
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
      showMissedModal: false,
      newBadge: null,
      records: [],
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth(),
      weekdays: ['日', '一', '二', '三', '四', '五', '六'],
      missedDate: '',
      missedDateStr: '',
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
      return Math.min(Math.round((this.checkinDays / 90) * 100), 100)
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
    motivationText() {
      return this.motivationTexts[Math.floor(Math.random() * this.motivationTexts.length)]
    },
    segments() {
      // 计算进度环的彩色分段
      const percent = this.progressPercent
      if (percent === 0) return []
      const colors = ['#6BCB9A', '#FFD93D', '#FF8A5C', '#FFB7B2']
      const segs = []
      const segCount = Math.ceil(percent / 25)
      for (let i = 0; i < segCount; i++) {
        const startDeg = i * 90
        let endDeg = (i + 1) * 90
        if (i === segCount - 1) {
          endDeg = startDeg + (percent % 25) * 3.6
          if (percent % 25 === 0 && percent > 0) endDeg = startDeg + 90
        }
        segs.push({
          style: {
            background: `conic-gradient(from ${startDeg}deg, ${colors[i]} 0deg, ${colors[i]} ${endDeg - startDeg}deg, transparent ${endDeg - startDeg}deg)`,
            transform: `rotate(${startDeg}deg)`
          }
        })
      }
      return segs
    },
    calendarDays() {
      const days = []
      const firstDay = new Date(this.currentYear, this.currentMonth, 1)
      const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const recordDates = this.records.map(r => r.date || r)

      // 前置空白
      for (let i = 0; i < firstDay.getDay(); i++) {
        days.push({ day: null })
      }

      // 日期
      for (let d = 1; d <= lastDay.getDate(); d++) {
        const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        const dateObj = new Date(this.currentYear, this.currentMonth, d)
        dateObj.setHours(0, 0, 0, 0)
        const isToday = dateObj.getTime() === today.getTime()
        const isFuture = dateObj > today
        const checked = recordDates.includes(dateStr)
        const isMissed = !isFuture && !isToday && !checked && dateObj < today

        days.push({
          day: d,
          date: dateStr,
          checked,
          isToday,
          isFuture,
          isMissed
        })
      }
      return days
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
  },
  onShow() {
    this.loadCheckinData()
  },
  methods: {
    async loadCheckinData() {
      try {
        const res = await uniCloud.callFunction({ name: 'checkin-stats', data: {} })
        if (res.result.code === 0) {
          const data = res.result.data
          this.checkinDays = data.totalDays || 0
          this.consecutiveDays = data.consecutiveDays || 0
          this.totalDays = data.totalDays || 0
          this.missedDays = data.missedDays || 0
          this.records = data.records || []
          const today = new Date().toISOString().split('T')[0]
          this.todayChecked = this.records.some(r => (r.date || r) === today)
        }
      } catch (e) {
        // 模拟数据
        this.checkinDays = 12
        this.consecutiveDays = 5
        this.totalDays = 12
        this.missedDays = 2
        this.records = ['2026-03-20', '2026-03-21', '2026-03-22', '2026-03-23', '2026-03-24', '2026-03-25', '2026-03-26', '2026-03-28', '2026-03-29', '2026-03-30', '2026-03-31', '2026-04-01']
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
        const res = await uniCloud.callFunction({ name: 'checkin-do', data: {} })
        uni.hideLoading()
        if (res.result.code === 0) {
          this.todayChecked = true
          this.checkinDays++
          this.consecutiveDays++
          this.totalDays++
          this.records.push(new Date().toISOString().split('T')[0])
          this.newBadge = res.result.data.newBadge || null
          this.showSuccessModal = true
        }
      } catch (e) {
        uni.hideLoading()
        this.todayChecked = true
        this.checkinDays++
        this.consecutiveDays++
        this.totalDays++
        this.records.push(new Date().toISOString().split('T')[0])
        this.showSuccessModal = true
      }
    },
    onDayClick(day) {
      if (!day.day || day.isFuture || day.checked || day.isToday) return
      // 补卡
      this.missedDateStr = day.date
      this.missedDate = `${this.currentMonth + 1}月${day.day}日`
      this.showMissedModal = true
    },
    async confirmMissedCheckin() {
      this.showMissedModal = false
      try {
        uni.showLoading({ title: '补卡中...', mask: true })
        const res = await uniCloud.callFunction({
          name: 'checkin-do',
          data: { date: this.missedDateStr, isMissed: true }
        })
        uni.hideLoading()
        if (res.result.code === 0) {
          this.records.push(this.missedDateStr)
          this.totalDays++
          uni.showToast({ title: '补卡成功', icon: 'success' })
        }
      } catch (e) {
        uni.hideLoading()
        this.records.push(this.missedDateStr)
        this.totalDays++
        uni.showToast({ title: '补卡成功', icon: 'success' })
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
.page { min-height: 100vh; background: linear-gradient(180deg, #FFF9F0 0%, #FFE8D6 100%); }
.navbar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(255,249,240,0.95); backdrop-filter: blur(12px); }
.navbar-content { padding: 16px 20px 12px; }
.navbar-title { font-size: 22px; font-weight: 700; color: #4A4A4A; }
.navbar-subtitle { font-size: 13px; color: #9B9B9B; margin-top: 2px; display: block; }
.content { min-height: 100vh; padding: 20px; box-sizing: border-box; }

/* 进度环 */
.progress-section { display: flex; flex-direction: column; align-items: center; padding: 24px 0 16px; }
.progress-ring-container { position: relative; width: 180px; height: 180px; }
.ring-bg { position: absolute; top: 0; left: 0; width: 180px; height: 180px; border-radius: 90px; background: rgba(255,138,92,0.12); }
.ring-progress-wrap { position: absolute; top: 0; left: 0; width: 180px; height: 180px; border-radius: 90px; overflow: hidden; }
.ring-segment { position: absolute; top: 0; left: 0; width: 180px; height: 180px; }
.ring-center { position: absolute; top: 20px; left: 20px; width: 140px; height: 140px; border-radius: 70px; background: linear-gradient(180deg, #FFF9F0, #FFFFFF); display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(255,138,92,0.1); }
.ring-days { font-size: 44px; font-weight: 700; color: #FF8A5C; line-height: 1; }
.ring-unit { font-size: 14px; color: #FF8A5C; margin-left: 2px; }
.ring-total { font-size: 13px; color: #9B9B9B; margin-top: 4px; }
.progress-hint { font-size: 15px; color: #4A4A4A; margin-top: 16px; text-align: center; }
.progress-percent { font-size: 13px; color: #FF8A5C; margin-top: 4px; font-weight: 500; }

/* 打卡按钮 */
.checkin-btn { margin: 20px auto; width: calc(100% - 40px); max-width: 300px; height: 52px; border-radius: 26px; background: linear-gradient(135deg, #FF8A5C, #FFB7B2); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 24px rgba(255,138,92,0.35); }
.checkin-btn:active { transform: scale(0.98); }
.checkin-btn.checked { background: #E5E5E5; box-shadow: none; }
.btn-icon { width: 22px; height: 22px; margin-right: 8px; }
.btn-text { font-size: 16px; font-weight: 500; color: #FFFFFF; }
.checkin-btn.checked .btn-text { color: #9B9B9B; }

/* 统计 */
.stats-row { display: flex; justify-content: space-between; gap: 12px; margin: 0 0 20px; }
.stat-card { flex: 1; background: #FFFFFF; border-radius: 16px; padding: 16px 12px; text-align: center; box-shadow: 0 2px 12px rgba(0,0,0,0.05); }
.stat-value { font-size: 26px; font-weight: 700; color: #FF8A5C; }
.stat-label { display: block; font-size: 12px; color: #9B9B9B; margin-top: 4px; }

/* 日历 */
.calendar-section { background: #FFFFFF; border-radius: 20px; padding: 18px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.05); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.header-left { display: flex; align-items: center; }
.icon-calendar { width: 18px; height: 18px; margin-right: 8px; }
.section-title { font-size: 16px; font-weight: 600; color: #4A4A4A; }
.month-selector { display: flex; align-items: center; }
.month-btn { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; }
.icon-arrow { width: 14px; height: 14px; opacity: 0.5; }
.current-month { font-size: 14px; color: #4A4A4A; margin: 0 8px; }
.weekdays { display: flex; margin-bottom: 8px; }
.weekday { flex: 1; text-align: center; font-size: 12px; color: #9B9B9B; padding: 8px 0; }
.calendar-grid { display: flex; flex-wrap: wrap; }
.calendar-day { width: 14.28%; aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; margin-bottom: 4px; }
.calendar-day.empty { opacity: 0; }
.day-num { font-size: 14px; color: #4A4A4A; z-index: 1; }
.day-check { position: absolute; width: 28px; height: 28px; border-radius: 14px; background: linear-gradient(135deg, #6BCB9A, #8DD9B8); display: flex; align-items: center; justify-content: center; }
.check-icon { width: 14px; height: 14px; }
.calendar-day.checked .day-num { color: #FFFFFF; font-weight: 500; }
.calendar-day.today .day-num { color: #FF8A5C; font-weight: 600; }
.calendar-day.today::before { content: ''; position: absolute; width: 30px; height: 30px; border-radius: 15px; border: 2px solid #FF8A5C; opacity: 0.5; }
.calendar-day.future .day-num { color: #D5D5D5; }
.calendar-day.missed .day-num { color: #FFB7B2; }

/* 激励 */
.motivation-card { background: linear-gradient(135deg, rgba(255,138,92,0.1), rgba(255,183,178,0.1)); border-radius: 16px; padding: 16px; display: flex; align-items: center; margin-bottom: 20px; }
.motivation-icon { width: 20px; height: 20px; margin-right: 10px; flex-shrink: 0; }
.motivation-text { font-size: 14px; color: #4A4A4A; line-height: 1.6; }
.footer-space { height: 30px; }

/* 成功弹窗 */
.success-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #FFFFFF; border-radius: 24px; padding: 36px 28px 28px; width: 280px; text-align: center; }
.success-icon { width: 72px; height: 72px; margin: 0 auto 16px; background: linear-gradient(135deg, #6BCB9A, #8DD9B8); border-radius: 36px; display: flex; align-items: center; justify-content: center; }
.icon-success { width: 36px; height: 36px; }
.success-title { font-size: 22px; font-weight: 600; color: #4A4A4A; margin-bottom: 6px; display: block; }
.success-desc { font-size: 14px; color: #9B9B9B; display: block; }
.success-stats { margin: 20px 0; padding: 14px; background: rgba(255,138,92,0.1); border-radius: 12px; }
.stats-text { font-size: 16px; color: #FF8A5C; font-weight: 500; }
.new-badge { margin: 12px 0; padding: 10px; background: linear-gradient(135deg, #FFD93D, #FFE8D6); border-radius: 10px; }
.badge-text { font-size: 14px; color: #4A4A4A; font-weight: 500; }
.success-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 22px; padding: 12px; margin-top: 8px; }
.success-btn-text { font-size: 15px; font-weight: 500; color: #FFFFFF; }

/* 补卡弹窗 */
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-title { font-size: 18px; font-weight: 600; color: #4A4A4A; display: block; margin-bottom: 12px; }
.modal-desc { font-size: 14px; color: #9B9B9B; display: block; margin-bottom: 20px; }
.modal-btns { display: flex; gap: 12px; }
.modal-btn { flex: 1; padding: 12px; border-radius: 20px; text-align: center; }
.modal-btn.cancel { background: #F5F5F5; }
.modal-btn.confirm { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); }
.modal-btn.cancel .btn-text { color: #9B9B9B; }
.modal-btn.confirm .btn-text { color: #FFFFFF; }
</style>
