import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { WeeklyPlannerService } from '../../Services/weekly-planner.service';
import { MonthStateService } from '../../Services/month-state.service';
import { AlarmType, PlannerTask, PrayerSlot, TaskPriority, WeekGroup } from '../../Models/weekly-planner';
import {
  AlarmChallenge, CONFIRM_CHALLENGE_LABELS, CONFIRM_CHALLENGE_TYPES, ConfirmChallengeType, MAX_CHALLENGES
} from '../../Models/alarm-challenge';
import { FormsModule } from '@angular/forms';
import { WakeCodeService, MAX_WAKE_CODES } from '../../Services/wake-code.service';
import { WakeChallengeService } from '../../Services/wake-challenge.service';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-weekly-planner',
  imports: [CommonModule, FormsModule],
  templateUrl: './weekly-planner.html',
  styleUrl: './weekly-planner.css',
})
export class WeeklyPlanner {
  planner = inject(WeeklyPlannerService);
  monthState = inject(MonthStateService);
  wakeCode = inject(WakeCodeService);
  private wakeChallenge = inject(WakeChallengeService);
  // تسجيل الكود والتحدي بيتعملوا على الفون بس (الموقع بيبعت الاختيار للفون)
  readonly isNative = Capacitor.isNativePlatform();
  isTimerExpanded = signal<boolean>(false);
  selectedWeekNumber = signal<number>(1);
  todayStr = this.planner.formatDate(new Date());

  // التحكم في الـ Modal بتاع اليوم
  isDayModalOpen = signal<boolean>(false);
  selectedDateStr = signal<string>(this.todayStr);

  // التحكم في لوحة تخصيص مدد التايمر والبريك
  isTimerSettingsOpen = signal<boolean>(false);
  editFocusMins = 25;
  editShortBreakMins = 5;
  editLongBreakMins = 15;

  // بيانات إضافة مهمة جديدة
  newTaskTitle = '';
  newTaskSlot: PrayerSlot = 'fajr';
  newTaskPriority: TaskPriority = 'medium';
  newTaskAlarmType: AlarmType = 'none';
  newTaskAlarmTime = '09:00';
  newTaskChallenge: AlarmChallenge = 'none';
  newTaskChallenges: ConfirmChallengeType[] = [];

  // تسجيل (أو تغيير) كود الصحيان بالكاميرا
  registerWakeCode(): void {
    void this.wakeChallenge.register();
  }

  // أقصى عدد أكواد صحيان (بيظهر في "الأكواد المسجّلة: n من 10")
  readonly maxWakeCodes = MAX_WAKE_CODES;

  clearWakeCodes(): void {
    if (confirm('تمسحي كود الصحيان المسجّل؟')) this.wakeCode.clear();
  }

  // ===== تحديات الصحيان: عدد التحديات ونوع كل تحدي =====
  readonly challengeCountOptions = Array.from({ length: MAX_CHALLENGES }, (_, i) => i + 1);
  readonly challengeTypes = CONFIRM_CHALLENGE_TYPES;
  readonly challengeLabels = CONFIRM_CHALLENGE_LABELS;

  // في تحدي "مسح كود" ضمن التحديات؟ (عشان نظهر تسجيل الأكواد)
  get usesScan(): boolean {
    return this.newTaskChallenges.includes('scan');
  }

  setChallengeCount(count: number): void {
    const n = Math.min(Math.max(1, count), MAX_CHALLENGES);
    const next = this.newTaskChallenges.slice(0, n);
    while (next.length < n) next.push('math');
    this.newTaskChallenges = next;
  }

  setChallengeType(index: number, type: ConfirmChallengeType): void {
    this.newTaskChallenges = this.newTaskChallenges.map((t, i) => (i === index ? type : t));
    // اختارت مسح كود ومفيش كود متسجّل على الفون: نفتح تسجيل كود
    if (type === 'scan' && this.isNative && !this.wakeCode.hasCode()) this.registerWakeCode();
  }

  // لو اختارت تحدي ومفيش كود متسجل (على الفون)، نفتح الكاميرا فوراً عشان تسجله
  onChallengeChange(value: AlarmChallenge): void {
    this.newTaskChallenge = value;
    // أول ما التحديات تتفعّل نبدأ بتحدي واحد (مسألة)، وتقدري تغيّريه وتزودي
    if (value === 'scan' && this.newTaskChallenges.length === 0) this.newTaskChallenges = ['math'];
    if (value === 'none') this.newTaskChallenges = [];
  }

  // منتقي وقت المنبه بنظام 12 ساعة (التخزين يفضل HH:mm بنظام 24)
  readonly hours12 = Array.from({ length: 12 }, (_, i) => i + 1);
  readonly minutes60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  get alarmHour12(): number {
    return Number(this.newTaskAlarmTime.split(':')[0]) % 12 || 12;
  }

  get alarmMinute(): string {
    return this.newTaskAlarmTime.split(':')[1] ?? '00';
  }

  get alarmPeriod(): 'AM' | 'PM' {
    return Number(this.newTaskAlarmTime.split(':')[0]) >= 12 ? 'PM' : 'AM';
  }

  setAlarmPart(hour12: number, minute: string, period: 'AM' | 'PM'): void {
    let h = hour12 % 12;
    if (period === 'PM') h += 12;
    this.newTaskAlarmTime = `${String(h).padStart(2, '0')}:${minute}`;
  }

  // عرض وقت المنبه بصيغة 12 ساعة (ص/م)
  formatAlarmTime(time?: string): string {
    const match = /^(\d{1,2}):(\d{2})$/.exec(time ?? '');
    if (!match) return time ?? '';
    const hours = Number(match[1]);
    return `${hours % 12 || 12}:${match[2]} ${hours >= 12 ? 'م' : 'ص'}`;
  }

  readonly prayerSections: { key: PrayerSlot; label: string; icon: string }[] = [
    { key: 'fajr', label: 'بعد الفجر', icon: '🌅' },
    { key: 'dhuhr', label: 'بعد الظهر', icon: '☀️' },
    { key: 'asr', label: 'بعد العصر', icon: '🌤️' },
    { key: 'maghrib', label: 'بعد المغرب', icon: '🌇' },
    { key: 'isha', label: 'بعد العشاء', icon: '🌙' }
  ];

  constructor() {
    effect(() => {
      const current = this.monthState.currentDate();
      const now = new Date();
      if (current.getFullYear() === now.getFullYear() && current.getMonth() === now.getMonth()) {
        const weekIndex = Math.ceil(now.getDate() / 7);
        this.selectedWeekNumber.set(weekIndex);
      } else {
        this.selectedWeekNumber.set(1);
      }
    });
  }

  monthWeeks = computed<WeekGroup[]>(() => {
    const current = this.monthState.currentDate();
    const year = current.getFullYear();
    const month = current.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    const weeks: WeekGroup[] = [];
    let currentWeek: WeekGroup = { weekNumber: 1, label: 'الأسبوع 1', days: [] };

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dateStr = this.planner.formatDate(dateObj);

      currentWeek.days.push({
        dateStr,
        dayName: dayNames[dateObj.getDay()],
        dayNumber: day,
        isToday: dateStr === this.todayStr
      });

      if (currentWeek.days.length === 7 || day === daysInMonth) {
        weeks.push(currentWeek);
        currentWeek = {
          weekNumber: weeks.length + 1,
          label: `الأسبوع ${weeks.length + 1}`,
          days: []
        };
      }
    }

    return weeks;
  });

  currentWeekDays = computed(() => {
    const weeks = this.monthWeeks();
    return weeks.find(w => w.weekNumber === this.selectedWeekNumber())?.days || weeks[0]?.days || [];
  });

  selectedDateArabicLabel = computed(() => {
    const [y, m, d] = this.selectedDateStr().split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const monthNames = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return `${dayNames[dateObj.getDay()]}، ${d} ${monthNames[m - 1]} ${y}`;
  });

  selectedDayTasks = computed(() => {
    return this.planner.tasks().filter(t => t.date === this.selectedDateStr());
  });

  selectedDayProgress = computed(() => {
    const list = this.selectedDayTasks();
    if (list.length === 0) return 0;
    const completed = list.filter(t => t.completed).length;
    return Math.round((completed / list.length) * 100);
  });

  activeTask = computed(() => {
    const id = this.planner.activeTaskId();
    if (!id) return null;
    return this.planner.tasks().find(t => t.id === id) || null;
  });

  openTimerSettings(): void {
    this.editFocusMins = this.planner.focusMinutes();
    this.editShortBreakMins = this.planner.shortBreakMinutes();
    this.editLongBreakMins = this.planner.longBreakMinutes();
    this.isTimerSettingsOpen.set(!this.isTimerSettingsOpen());
  }

  saveTimerSettings(): void {
    this.planner.updateModeDurations(
      this.editFocusMins,
      this.editShortBreakMins,
      this.editLongBreakMins
    );
    this.isTimerSettingsOpen.set(false);
  }

  openDayModal(dateStr: string): void {
    this.selectedDateStr.set(dateStr);
    this.planner.ensureCoreHabitsForDate(dateStr);
    this.isDayModalOpen.set(true);
  }

  closeDayModal(): void {
    this.isDayModalOpen.set(false);
  }

  getTasksForSlot(slot: PrayerSlot): PlannerTask[] {
    const validSlots = this.prayerSections.map(s => s.key);

    // أي مهمة وقتها فاضي أو غلط تتعرض في الفجر
    const slotTasks = this.selectedDayTasks().filter(
      t => (validSlots.includes(t.timeSlot) ? t.timeSlot : 'fajr') === slot
    );

    const custom = slotTasks.filter(t => !t.isCoreHabit);
    const core = slotTasks.filter(t => t.isCoreHabit);
    return [...core, ...custom];
  }

  getTasksForDay(dateStr: string): PlannerTask[] {
    return this.planner.tasks().filter(t => t.date === dateStr);
  }

  getDayProgress(dateStr: string): number {
    const list = this.getTasksForDay(dateStr);
    if (list.length === 0) return 0;
    const completed = list.filter(t => t.completed).length;
    return Math.round((completed / list.length) * 100);
  }

  createTask(): void {
    if (!this.newTaskTitle.trim()) return;

    const persistentChallenges: ConfirmChallengeType[] =
      this.newTaskAlarmType === 'persistent_alarm' && this.newTaskChallenge === 'scan'
        ? [...this.newTaskChallenges]
        : [];

    this.planner.addTask(
      this.newTaskTitle,
      this.selectedDateStr(),
      this.newTaskSlot,
      this.newTaskPriority,
      {
        type: this.newTaskAlarmType,
        time: this.newTaskAlarmType !== 'none' ? this.newTaskAlarmTime : undefined,
        isAcknowledged: false,
        snoozeCount: 0,
        // challenge = 'scan' معناها "التحديات شغالة"، والتحديات الفعلية (بالترتيب) في challenges
        challenge: persistentChallenges.length > 0 ? 'scan' : 'none',
        challenges: persistentChallenges
      }
    );

    this.newTaskTitle = '';
    this.newTaskChallenge = 'none';
    this.newTaskChallenges = [];
  }
}