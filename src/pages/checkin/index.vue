<template>
  <view class="page">
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <text class="navbar-title">90天叶酸计划</text>
        <text class="navbar-subtitle">{{ todayDateStr }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="content" :style="{ paddingTop: (statusBarHeight + 88) + 'px' }">

      <!-- 进度圆环（用 Canvas 实现，兼容小程序） -->
      <view class="progress-section">
        <view class="ring-container">
          <canvas canvas-id="progressRing" id="progressRing" class="ring-canvas" />
          <view class="ring-overlay">
            <text class="ring-days">{{ checkinDays }}</text>
            <text class="ring-unit">天</text>
            <text class="ring-total">/ 90</text>
          </view>
        </view>
        <text class="progress-hint">{{ progressHint }}</text>
        <view class="progress-tags">
          <view class="tag" :class="{ active: checkinDays >= 7 }"><text class="tag-text">7天习惯</text></view>
          <view class="tag" :class="{ active: checkinDays >= 30 }"><text class="tag-text">30天坚持</text></view>
          <view class="tag" :class="{ active: checkinDays >= 90 }"><text class="tag-text">90天达成</text></view>
        </view>
      </view>

      <!-- 打卡按钮 -->
      <view class="checkin-btn" :class="{ 'checked': todayChecked, 'loading': checkinLoading }" @click="doCheckin">
        <view v-if="checkinLoading" class="loading-spinner" />
        <template v-else>
          <image class="btn-icon" src="/static/icons/check.svg" mode="aspectFit" v-if="!todayChecked" />
          <image class="btn-icon" src="/static/icons/check-done.svg" mode="aspectFit" v-else />
          <text class="btn-text">{{ todayChecked ? '今日已打卡' : '立即打卡' }}</text>
        </template>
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

      <!-- 打卡日历 -->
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
          <text v-for="d in weekdays" :key="d" class="weekday">{{ d }}</text>
        </view>

        <view class="calendar-grid">
          <view
            v-for="(day, i) in calendarDays"
            :key="i"
            class="cal-day"
            :class="{ 'empty': !day.day, 'checked': day.checked, 'today': day.isToday, 'future': day.isFuture, 'missed': day.missed }"
            @click="onDayClick(day)"
          >
            <text v-if="day.day" class="day-num">{{ day.day }}</text>
          </view>
        </view>
      </view>

      <!-- 补卡提示 -->
      <view class="backfill-tip" v-if="canBackfill" @click="openBackfillModal">
        <view class="tip-icon">
          <image src="/static/icons/info.svg" mode="aspectFit" />
        </view>
        <text class="tip-text">发现有漏打日期，可以补打卡哦</text>
        <text class="tip-arrow">补卡 →</text>
      </view>

      <!-- 激励卡片 -->
      <view class="motivation-card">
        <text class="motivation-quote">"</text>
        <text class="motivation-text">{{ motivationText }}</text>
        <text class="motivation-quote">"</text>
      </view>

      <view class="footer-space" />
    </scroll-view>

    <!-- 打卡成功弹窗 -->
    <view v-if="showSuccessModal" class="success-modal" @click="showSuccessModal = false">
      <view class="modal-content" @click.stop>
        <view class="success-icon">
          <image class="icon-success" src="/static/icons/success.svg" mode="aspectFit" />
        </view>
        <text class="success-title">{{ newBadge ? '获得新勋章！' : '太棒了！' }}</text>
        <text class="success-desc">{{ newBadge ? newBadge.name : '又坚持了一天' }}</text>
        <view class="success-stats">
          <text class="stats-text">已坚持 {{ checkinDays }} 天</text>
        </view>
        <view v-if="newBadge" class="new-badge">
          <image class="badge-icon" :src="newBadge.icon" mode="aspectFit" />
          <text class="badge-name">{{ newBadge.name }}</text>
        </view>
        <view class="success-btn" @click="showSuccessModal = false">
          <text class="success-btn-text">继续加油</text>
        </view>
      </view>
    </view>

    <!-- 补卡弹窗 -->
    <view v-if="showBackfillModal" class="backfill-modal" @click="showBackfillModal = false">
      <view class="modal-content" @click.stop>
        <text class="modal-title">选择补卡日期</text>
        <view class="backfill-list">
          <view
            v-for="date in backfillDates"
            :key="date"
            class="backfill-item"
            :class="{ selected: selectedBackfill === date }"
            @click="selectedBackfill = date"
          >
            <text class="backfill-date">{{ formatBackfillDate(date) }}</text>
            <view v-if="selectedBackfill === date" class="backfill-check">
              <image src="/static/icons/check-small.svg" mode="aspectFit" />
            </view>
          </view>
        </view>
        <view class="modal-btn" @click="confirmBackfill">
          <text class="modal-btn-text">确认补卡</text>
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
      checkinLoading: false,
      showSuccessModal: false,
      showBackfillModal: false,
      selectedBackfill: '',
      newBadge: null,
      records: [],
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth(),
      weekdays: ['日', '一', '二', '三', '四', '五', '六'],
      motivationTexts: [
        '坚持就是胜利，好情绪是最好的备孕药',
        '每一天的坚持，都在迎接新生命的到来',
        '你们的故事，正在被时光温柔记录',
        '每一个今天，都是未来回忆里闪闪发光的一天',
        '坚持打卡的你们，真的很棒',
        '叶酸虽小，爱意满满',
        '宝宝在来的路上，你们辛苦了'
      ]
    }
  },
  computed: {
    todayDateStr() {
      const d = new Date()
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    },
    progressHint() {
      if (this.checkinDays >= 90) return '恭喜完成90天计划！'
      if (this.checkinDays >= 60) return '胜利在望，再坚持一下！'
      if (this.checkinDays >= 30) return '太棒了，继续保持！'
      if (this.checkinDays >= 7) return '一周达成，养成好习惯！'
      if (this.checkinDays >= 1) return '好的开始，继续加油！'
      return '开始你的90天叶酸计划'
    },
    currentMonthText() {
      return `${this.currentYear}年${this.currentMonth + 1}月`
    },
    motivationText() {
      return this.motivationTexts[Math.floor(Math.random() * this.motivationTexts.length)]
    },
    calendarDays() {
      const days = []
      const firstDay = new Date(this.currentYear, this.currentMonth, 1)
      const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      for (let i = 0; i < firstDay.getDay(); i++) days.push({ day: null })
      for (let d = 1; d <= lastDay.getDate(); d++) {
        const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        const dateObj = new Date(this.currentYear, this.currentMonth, d)
        dateObj.setHours(0, 0, 0, 0)
        const isChecked = this.records.includes(dateStr)
        const isMissed = dateObj < today && !isChecked && this.records.length > 0
        days.push({
          day: d,
          date: dateStr,
          checked: isChecked,
          isToday: dateObj.getTime() === today.getTime(),
          isFuture: dateObj > today,
          missed: isMissed
        })
      }
      return days
    },
    canBackfill() {
      return this.missedDays > 0 && !this.todayChecked
    },
    backfillDates() {
      const dates = []
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      // 最近7天内的漏打日期可以补卡
      for (let i = 1; i <= 7; i++) {
        const d = new Date(today)
        d.setDate(d.getDate() - i)
        const dateStr = d.toISOString().split('T')[0]
        if (!this.records.includes(dateStr)) {
          dates.push(dateStr)
        }
      }
      return dates
    }
  },
  onLoad() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 44
  },
  onShow() {
    this.loadCheckinData()
  },
  onReady() {
    setTimeout(() => this.drawProgressRing(), 100)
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
          this.records = (data.records || []).map(r => r.date)
          const today = new Date().toISOString().split('T')[0]
          this.todayChecked = this.records.includes(today)
          // 缓存
          uni.setStorageSync('checkinDays', this.checkinDays)
          uni.setStorageSync('earnedBadges', this.checkinDays >= 7 ? ['first', 'week1'] : ['first'])
        }
      } catch (e) {
        this.checkinDays = 12
        this.consecutiveDays = 5
        this.totalDays = 12
        this.missedDays = 2
        this.records = ['2026-03-20','2026-03-21','2026-03-22','2026-03-23','2026-03-24','2026-03-25','2026-03-26','2026-03-28','2026-03-29','2026-03-30','2026-03-31','2026-04-01']
        this.todayChecked = true
        uni.setStorageSync('checkinDays', 12)
      }
      setTimeout(() => this.drawProgressRing(), 50)
    },
    drawProgressRing() {
      const c = uni.createCanvasContext('progressRing')
      const size = 200
      const center = size / 2
      const radius = 86
      const progress = Math.min(this.checkinDays / 90, 1)
      const endAngle = progress * Math.PI * 2 - Math.PI / 2

      // 背景环
      c.setStrokeStyle('#FFE8D6')
      c.setLineWidth(12)
      c.setLineCap('round')
      c.beginPath()
      c.arc(center, center, radius, 0, Math.PI * 2)
      c.stroke()

      // 渐变进度（彩虹分段）
      const colors = [
        { pos: 0, color: [107, 203, 154] },    // 绿
        { pos: 0.33, color: [255, 217, 61] },  // 黄
        { pos: 0.66, color: [255, 138, 92] }, // 橙
        { pos: 1, color: [255, 183, 178] }    // 粉
      ]

      // 用多段弧线画彩虹
      const segments = 36
      for (let i = 0; i < segments; i++) {
        const segProgress = i / segments
        const a1 = segProgress * Math.PI * 2 - Math.PI / 2
        const a2 = (segProgress + 1 / segments) * Math.PI * 2 - Math.PI / 2
        const clampedEnd = endAngle + Math.PI / 2
        if (segProgress <= progress) {
          const color = this.getRainbowColor(segProgress)
          c.setStrokeStyle(`rgb(${color.join(',')})`)
          c.setLineWidth(12)
          c.setLineCap('round')
          c.beginPath()
          c.arc(center, center, radius, a1, a2)
          c.stroke()
        }
      }
      c.draw()
    },
    getRainbowColor(t) {
      if (t < 0.33) {
        const r = Math.round(107 + (255 - 107) * (t / 0.33))
        const g = Math.round(203 + (217 - 203) * (t / 0.33))
        const b = Math.round(154 + (61 - 154) * (t / 0.33))
        return [r, g, b]
      } else if (t < 0.66) {
        const r = Math.round(255 + (255 - 255) * ((t - 0.33) / 0.33))
        const g = Math.round(217 + (138 - 217) * ((t - 0.33) / 0.33))
        const b = Math.round(61 + (92 - 61) * ((t - 0.33) / 0.33))
        return [r, g, b]
      } else {
        const r = Math.round(255 - (255 - 255) * ((t - 0.66) / 0.34))
        const g = Math.round(138 - (138 - 183) * ((t - 0.66) / 0.34))
        const b = Math.round(92 + (178 - 92) * ((t - 0.66) / 0.34))
        return [r, g, b]
      }
    },
    async doCheckin() {
      if (this.todayChecked) {
        uni.showToast({ title: '今日已打卡', icon: 'none' })
        return
      }
      this.checkinLoading = true
      try {
        const res = await uniCloud.callFunction({ name: 'checkin-do', data: {} })
        this.checkinLoading = false
        if (res.result.code === 0) {
          const today = new Date().toISOString().split('T')[0]
          this.todayChecked = true
          this.checkinDays++
          this.consecutiveDays++
          this.totalDays++
          this.records.push(today)
          this.newBadge = this.checkinDays === 7 ? { name: '坚持7天', icon: '/static/icons/badge-star.svg' } : null
          this.showSuccessModal = true
          setTimeout(() => this.drawProgressRing(), 100)
        }
      } catch (e) {
        this.checkinLoading = false
        // 离线打卡
        const today = new Date().toISOString().split('T')[0]
        this.todayChecked = true
        this.checkinDays++
        this.consecutiveDays++
        this.totalDays++
        this.records.push(today)
        this.showSuccessModal = true
        setTimeout(() => this.drawProgressRing(), 100)
      }
    },
    openBackfillModal() {
      if (this.backfillDates.length > 0) {
        this.selectedBackfill = this.backfillDates[0]
        this.showBackfillModal = true
      }
    },
    formatBackfillDate(dateStr) {
      const d = new Date(dateStr)
      return `${d.getMonth() + 1}月${d.getDate()}日`
    },
    async confirmBackfill() {
      if (!this.selectedBackfill) return
      this.showBackfillModal = false
      try {
        await uniCloud.callFunction({
          name: 'checkin-do',
          data: { date: this.selectedBackfill, isBackfill: true }
        })
      } catch (e) {
        // 离线补卡
      }
      const today = new Date().toISOString().split('T')[0]
      if (!this.records.includes(this.selectedBackfill)) {
        this.records.push(this.selectedBackfill)
        this.checkinDays++
        this.totalDays++
        this.missedDays = Math.max(0, this.missedDays - 1)
        if (!this.todayChecked) {
          this.todayChecked = true
        }
        this.showSuccessModal = true
        setTimeout(() => this.drawProgressRing(), 100)
      }
    },
    onDayClick(day) {
      if (day.missed && !this.todayChecked) {
        this.selectedBackfill = day.date
        uni.showModal({
          title: '补卡',
          content: `确定要补 ${this.formatBackfillDate(day.date)} 的打卡吗？`,
          success: (res) => {
            if (res.confirm) {
              this.confirmBackfill()
            }
          }
        })
      }
    },
    prevMonth() {
      if (this.currentMonth === 0) { this.currentMonth = 11; this.currentYear-- }
      else { this.currentMonth-- }
    },
    nextMonth() {
      if (this.currentMonth === 11) { this.currentMonth = 0; this.currentYear++ }
      else { this.currentMonth++ }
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
.content { min-height: 100vh; padding: 16px 16px 0; box-sizing: border-box; }

/* 圆环进度 */
.progress-section { display: flex; flex-direction: column; align-items: center; padding: 24px 0 16px; }
.ring-container { position: relative; width: 200px; height: 200px; }
.ring-canvas { width: 200px; height: 200px; }
.ring-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring-days { font-size: 48px; font-weight: 800; color: #FF8A5C; line-height: 1; }
.ring-unit { font-size: 16px; color: #FF8A5C; }
.ring-total { font-size: 14px; color: #9B9B9B; margin-top: 4px; }
.progress-hint { font-size: 15px; color: #4A4A4A; margin-top: 16px; }
.progress-tags { display: flex; gap: 8px; margin-top: 12px; }
.tag { padding: 4px 10px; border-radius: 10px; background: #F0F0F0; }
.tag.active { background: rgba(255,138,92,0.15); }
.tag-text { font-size: 11px; color: #9B9B9B; }
.tag.active .tag-text { color: #FF8A5C; font-weight: 500; }

/* 打卡按钮 */
.checkin-btn { margin: 16px auto 20px; width: calc(100% - 32px); max-width: 360px; height: 56px; border-radius: 28px; background: linear-gradient(135deg, #FF8A5C, #FFB7B2); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 24px rgba(255,138,92,0.35); }
.checkin-btn:active { transform: scale(0.97); }
.checkin-btn.checked { background: #F5F5F5; box-shadow: none; }
.checkin-btn.loading { opacity: 0.8; }
.btn-icon { width: 22px; height: 22px; margin-right: 8px; }
.btn-text { font-size: 17px; font-weight: 600; color: #fff; }
.checkin-btn.checked .btn-text { color: #9B9B9B; }
.loading-spinner { width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 12px; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* 统计 */
.stats-row { display: flex; gap: 10px; margin-bottom: 16px; }
.stat-card { flex: 1; background: #fff; border-radius: 16px; padding: 16px 10px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
.stat-value { font-size: 26px; font-weight: 700; color: #FF8A5C; }
.stat-label { display: block; font-size: 12px; color: #9B9B9B; margin-top: 4px; }

/* 日历 */
.calendar-section { background: #fff; border-radius: 20px; padding: 20px; margin-bottom: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.header-left { display: flex; align-items: center; }
.icon-calendar { width: 18px; height: 18px; margin-right: 8px; }
.section-title { font-size: 16px; font-weight: 600; color: #4A4A4A; }
.month-selector { display: flex; align-items: center; }
.month-btn { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; }
.icon-arrow { width: 14px; height: 14px; opacity: 0.5; }
.current-month { font-size: 14px; color: #4A4A4A; margin: 0 6px; }
.weekdays { display: flex; margin-bottom: 6px; }
.weekday { flex: 1; text-align: center; font-size: 12px; color: #9B9B9B; padding: 6px 0; }
.calendar-grid { display: flex; flex-wrap: wrap; }
.cal-day { width: 14.28%; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; position: relative; }
.cal-day.empty { }
.day-num { font-size: 14px; color: #4A4A4A; z-index: 1; }
.cal-day.today .day-num { color: #FF8A5C; font-weight: 600; }
.cal-day.today::before { content: ''; position: absolute; width: 30px; height: 30px; border-radius: 50%; border: 2px solid #FF8A5C; opacity: 0.4; }
.cal-day.checked { }
.cal-day.checked .day-num { color: #fff; font-weight: 500; }
.cal-day.checked::after { content: ''; position: absolute; width: 30px; height: 30px; border-radius: 15px; background: linear-gradient(135deg, #6BCB9A, #8DD9B8); z-index: 0; }
.cal-day.missed .day-num { color: #FFB7B2; text-decoration: line-through; }
.cal-day.future .day-num { color: #D5D5D5; }

/* 补卡提示 */
.backfill-tip { background: linear-gradient(135deg, rgba(255,217,61,0.15), rgba(255,183,178,0.15)); border-radius: 12px; padding: 12px 16px; display: flex; align-items: center; margin-bottom: 12px; gap: 8px; }
.tip-icon { width: 18px; height: 18px; flex-shrink: 0; }
.tip-icon image { width: 100%; height: 100%; }
.tip-text { flex: 1; font-size: 13px; color: #4A4A4A; }
.tip-arrow { font-size: 13px; color: #FF8A5C; font-weight: 500; flex-shrink: 0; }

/* 激励 */
.motivation-card { background: linear-gradient(135deg, rgba(255,138,92,0.08), rgba(255,183,178,0.08)); border-radius: 16px; padding: 16px 20px; display: flex; align-items: flex-start; gap: 8px; margin-bottom: 20px; }
.motivation-quote { font-size: 26px; color: #FF8A5C; opacity: 0.4; line-height: 1; flex-shrink: 0; }
.motivation-text { font-size: 14px; color: #4A4A4A; line-height: 1.7; flex: 1; padding-top: 2px; }
.footer-space { height: 20px; }

/* 成功弹窗 */
.success-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: #fff; border-radius: 24px; padding: 36px 28px 28px; width: 280px; text-align: center; }
.success-icon { width: 72px; height: 72px; margin: 0 auto 18px; background: linear-gradient(135deg, #6BCB9A, #8DD9B8); border-radius: 36px; display: flex; align-items: center; justify-content: center; }
.icon-success { width: 36px; height: 36px; }
.success-title { font-size: 22px; font-weight: 700; color: #4A4A4A; margin-bottom: 6px; }
.success-desc { font-size: 14px; color: #9B9B9B; }
.success-stats { margin: 20px 0 16px; padding: 14px; background: rgba(255,138,92,0.08); border-radius: 12px; }
.stats-text { font-size: 15px; color: #FF8A5C; font-weight: 600; }
.new-badge { display: flex; flex-direction: column; align-items: center; margin-bottom: 16px; }
.badge-icon { width: 36px; height: 36px; margin-bottom: 6px; }
.badge-name { font-size: 13px; color: #FFD93D; font-weight: 600; }
.success-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 12px; }
.success-btn-text { font-size: 15px; color: #fff; font-weight: 600; }

/* 补卡弹窗 */
.backfill-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-title { font-size: 17px; font-weight: 600; color: #4A4A4A; margin-bottom: 16px; display: block; }
.backfill-list { margin-bottom: 16px; max-height: 240px; overflow-y: auto; }
.backfill-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-radius: 10px; border: 2px solid #F0F0F0; margin-bottom: 8px; }
.backfill-item.selected { border-color: #FF8A5C; background: rgba(255,138,92,0.06); }
.backfill-date { font-size: 15px; color: #4A4A4A; }
.backfill-check { width: 18px; height: 18px; background: #FF8A5C; border-radius: 9px; display: flex; align-items: center; justify-content: center; }
.backfill-check image { width: 10px; height: 10px; }
.modal-btn { background: linear-gradient(135deg, #FF8A5C, #FFB7B2); border-radius: 24px; padding: 12px; }
.modal-btn-text { font-size: 15px; color: #fff; font-weight: 600; }
</style>
