'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  Award,
  Users,
  Settings as SettingsIcon,
  Bell,
  CheckCircle2,
  Circle,
  Gamepad2,
  Sparkles,
  Flame,
  TrendingUp,
  Info,
  Plus,
  ShieldCheck,
  Calendar,
  BookOpen,
  Sliders,
  HeartHandshake,
  Sunrise,
  X,
  Wind,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

// --- Types ---
type ThemeMode = 'light' | 'dark' | 'system';
type PageId = 'home' | 'sleep' | 'mindfulness' | 'device' | 'rewards' | 'parent' | 'settings';

interface MindfulnessSession {
  id: string;
  title: string;
  category: 'Breathing' | 'Pre-Sleep' | 'Mindfulness' | 'Body Relaxation';
  description: string;
  inhaleSec: number;
  holdSec: number;
  exhaleSec: number;
  steps: string[];
}

interface CompletedMindfulnessLog {
  id: string;
  sessionTitle: string;
  durationMin: number;
  completedAt: string;
}

interface RoutineItem {
  id: string;
  label: string;
  subtitle: string;
  completed: boolean;
  xp: number;
}

interface SleepEntry {
  id: string;
  day: string;
  date: string;
  bedtime: string;
  wakeup: string;
  durationHours: number;
  consistency: number;
  note?: string;
}

interface AppUsageItem {
  name: string;
  category: 'Gaming' | 'Education' | 'Social' | 'Entertainment';
  minutes: number;
  color: string;
}

// --- Initial Simulated Data ---
const INITIAL_ROUTINE: RoutineItem[] = [
  {
    id: 'r1',
    label: 'Finish gaming session',
    subtitle: 'Wrap up at least 60 min before sleep',
    completed: true,
    xp: 25,
  },
  {
    id: 'r2',
    label: 'Put devices away',
    subtitle: 'Charge phone outside the bedroom',
    completed: false,
    xp: 25,
  },
  {
    id: 'r3',
    label: 'Prepare for bedtime',
    subtitle: 'Brush teeth, dim room lights',
    completed: false,
    xp: 25,
  },
  {
    id: 'r4',
    label: 'Complete wind-down routine',
    subtitle: 'Read, stretch, or calm breathing',
    completed: false,
    xp: 25,
  },
];

const INITIAL_SLEEP_ENTRIES: SleepEntry[] = [
  { id: 's1', day: 'Mon', date: 'Dec 24', bedtime: '21:45', wakeup: '06:00', durationHours: 8.25, consistency: 92, note: 'Felt refreshed' },
  { id: 's2', day: 'Tue', date: 'Dec 25', bedtime: '22:10', wakeup: '06:05', durationHours: 7.9, consistency: 84, note: 'Late reading' },
  { id: 's3', day: 'Wed', date: 'Dec 26', bedtime: '21:35', wakeup: '05:55', durationHours: 8.3, consistency: 95, note: 'Great rhythm' },
  { id: 's4', day: 'Thu', date: 'Dec 27', bedtime: '22:30', wakeup: '06:15', durationHours: 7.75, consistency: 78, note: 'Slightly tired' },
  { id: 's5', day: 'Fri', date: 'Dec 28', bedtime: '22:50', wakeup: '06:30', durationHours: 7.65, consistency: 72, note: 'Weekend gaming' },
  { id: 's6', day: 'Sat', date: 'Dec 29', bedtime: '22:20', wakeup: '06:20', durationHours: 8.0, consistency: 85, note: 'Recovered well' },
  { id: 's7', day: 'Sun', date: 'Dec 30', bedtime: '22:40', wakeup: '06:00', durationHours: 7.33, consistency: 86, note: 'Last night' },
];

const INITIAL_APP_USAGE: AppUsageItem[] = [
  { name: 'BlockCraft Online', category: 'Gaming', minutes: 48, color: '#2e0054' },
  { name: 'Starlight Racers', category: 'Gaming', minutes: 27, color: '#54217d' },
  { name: 'StudyHub & Docs', category: 'Education', minutes: 65, color: '#78A895' },
  { name: 'Video Streaming', category: 'Entertainment', minutes: 42, color: '#D9AD75' },
  { name: 'Chat Friends', category: 'Social', minutes: 28, color: '#777481' },
];

const BEDTIME_GAMING_DATA = [
  { day: 'Mon', minutesBeforeBed: 75, sleepQuality: 88 },
  { day: 'Tue', minutesBeforeBed: 50, sleepQuality: 78 },
  { day: 'Wed', minutesBeforeBed: 85, sleepQuality: 92 },
  { day: 'Thu', minutesBeforeBed: 35, sleepQuality: 71 },
  { day: 'Fri', minutesBeforeBed: 25, sleepQuality: 65 },
  { day: 'Sat', minutesBeforeBed: 45, sleepQuality: 80 },
  { day: 'Sun', minutesBeforeBed: 60, sleepQuality: 84 },
];

const MINDFULNESS_SESSIONS: MindfulnessSession[] = [
  {
    id: 'm-breath',
    title: '4-4-6 Calming Breath',
    category: 'Breathing',
    description: 'Slow your heart rate and ease tension after gaming or studying.',
    inhaleSec: 4,
    holdSec: 4,
    exhaleSec: 6,
    steps: [
      'Sit comfortably with your shoulders relaxed.',
      'Inhale gently through your nose for 4 seconds.',
      'Hold softly without straining for 4 seconds.',
      'Exhale slowly through your mouth for 6 seconds.',
    ],
  },
  {
    id: 'm-presleep',
    title: 'Pre-Sleep Wind-Down',
    category: 'Pre-Sleep',
    description: 'Quiet a busy mind before bed with steady, unhurried breathing.',
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 6,
    steps: [
      'Dim your room lights and place your phone face down.',
      'Let your eyes rest softly or close them.',
      'Notice the weight of your body against the bed.',
      'With each exhale, let go of one thought from today.',
    ],
  },
  {
    id: 'm-mindful',
    title: 'Short Mindfulness Reset',
    category: 'Mindfulness',
    description: 'A brief pause to ground your attention in the present moment.',
    inhaleSec: 4,
    holdSec: 2,
    exhaleSec: 4,
    steps: [
      'Notice three quiet sounds around you right now.',
      'Bring your focus to the cool air entering as you inhale.',
      'When thoughts drift, gently guide attention back to your breath.',
      'Finish with one deep, easy breath.',
    ],
  },
  {
    id: 'm-body',
    title: 'Body Relaxation Scan',
    category: 'Body Relaxation',
    description: 'Release tight muscles from jaw to toes before sleep.',
    inhaleSec: 5,
    holdSec: 2,
    exhaleSec: 7,
    steps: [
      'Unclench your jaw and let your tongue rest softly.',
      'Drop your shoulders away from your ears on the exhale.',
      'Relax your hands, forearms, and back against the surface.',
      'Soften your legs and feet until your body feels heavy and calm.',
    ],
  },
];

// --- Helper Functions ---
function formatHoursMinutes(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

function formatMinutesToHM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

function calculateSleepDurationHours(bedtime: string, wakeup: string): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeup.split(':').map(Number);
  const bedMinutes = bh * 60 + bm;
  let wakeMinutes = wh * 60 + wm;
  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 24 * 60;
  }
  return Number(((wakeMinutes - bedMinutes) / 60).toFixed(2));
}

function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, storedValue, isHydrated]);

  return [storedValue, setStoredValue];
}

// --- Custom Logo Component ---
const KnockoutLogo: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm transition-colors"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #54217d 0%, #2e0054 100%)'
          : 'linear-gradient(135deg, #2e0054 0%, #54217d 100%)',
      }}
    >
      <Moon className="w-5 h-5 text-white fill-white/20" />
    </div>
    <div>
      <span className="font-semibold tracking-[0.04em] text-base block leading-none">
        KNOCKOUT
      </span>
      <span className="text-[9px] tracking-[0.14em] uppercase opacity-70 block mt-0.5 font-medium">
        Reset Your Rhythm
      </span>
    </div>
  </div>
);

// --- Main Application ---
export default function KnockoutApp() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [viewMode, setViewMode] = useState<'child' | 'parent'>('child');

  // Theme State (light | dark | system)
  const [themeMode, setThemeMode] = useLocalStorage<ThemeMode>('knockout_theme', 'system');
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);

  // Interactive Demo State (Persisted to localStorage)
  const [routine, setRoutine] = useLocalStorage<RoutineItem[]>('knockout_routine', INITIAL_ROUTINE);
  const [sleepEntries, setSleepEntries] = useLocalStorage<SleepEntry[]>('knockout_sleep_entries', INITIAL_SLEEP_ENTRIES);
  const [gamingAllowanceMin, setGamingAllowanceMin] = useLocalStorage<number>('knockout_gaming_allowance', 120);
  const [bonusXp, setBonusXp] = useLocalStorage<number>('knockout_bonus_xp', 425);
  const [downtimeEnabled, setDowntimeEnabled] = useLocalStorage<boolean>('knockout_downtime', true);
  const [notificationsEnabled, setNotificationsEnabled] = useLocalStorage<boolean>('knockout_notifications', true);
  const [bedtimeReminder, setBedtimeReminder] = useLocalStorage<string>('knockout_bedtime_reminder', '21:00');
  const [gamingCutoff, setGamingCutoff] = useLocalStorage<string>('knockout_gaming_cutoff', '20:30');
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sleep Diary Form State
  const [newBedtime, setNewBedtime] = useState('21:30');
  const [newWakeup, setNewWakeup] = useState('06:00');
  const [newSleepNote, setNewSleepNote] = useState('');

  // Mindfulness & Meditation Coach State
  const [selectedSessionId, setSelectedSessionId] = useState<string>(MINDFULNESS_SESSIONS[0].id);
  const [sessionDurationMin, setSessionDurationMin] = useState<3 | 5 | 10>(3);
  const [isSessionRunning, setIsSessionRunning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3 * 60);
  const [cycleElapsed, setCycleElapsed] = useState(0);
  const [mindfulnessLogs, setMindfulnessLogs] = useLocalStorage<CompletedMindfulnessLog[]>(
    'knockout_mindfulness_logs',
    [
      { id: 'ml-1', sessionTitle: 'Pre-Sleep Wind-Down', durationMin: 5, completedAt: 'Yesterday • 21:15' },
      { id: 'ml-2', sessionTitle: '4-4-6 Calming Breath', durationMin: 3, completedAt: 'Mon • 21:05' },
    ]
  );

  const selectedSession = useMemo(
    () => MINDFULNESS_SESSIONS.find((s) => s.id === selectedSessionId) || MINDFULNESS_SESSIONS[0],
    [selectedSessionId]
  );

  const cycleLengthSec = selectedSession.inhaleSec + selectedSession.holdSec + selectedSession.exhaleSec;
  const breathPhase: 'Inhale' | 'Hold' | 'Exhale' = !isSessionRunning
    ? 'Inhale'
    : cycleElapsed < selectedSession.inhaleSec
      ? 'Inhale'
      : cycleElapsed < selectedSession.inhaleSec + selectedSession.holdSec
        ? 'Hold'
        : 'Exhale';

  useEffect(() => {
    if (!isSessionRunning) return;
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsSessionRunning(false);
          setMindfulnessLogs((logs) => [
            {
              id: `ml-${Date.now()}`,
              sessionTitle: selectedSession.title,
              durationMin: sessionDurationMin,
              completedAt: 'Just now',
            },
            ...logs.slice(0, 6),
          ]);
          showToast(`Session completed: ${selectedSession.title}`);
          return sessionDurationMin * 60;
        }
        return prev - 1;
      });
      setCycleElapsed((prev) => (prev + 1) % cycleLengthSec);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSessionRunning, cycleLengthSec, selectedSession.title, sessionDurationMin, setMindfulnessLogs]);

  const selectMindfulnessSession = (id: string) => {
    setSelectedSessionId(id);
    setIsSessionRunning(false);
    setSecondsRemaining(sessionDurationMin * 60);
    setCycleElapsed(0);
  };

  const selectMindfulnessDuration = (min: 3 | 5 | 10) => {
    setSessionDurationMin(min);
    setIsSessionRunning(false);
    setSecondsRemaining(min * 60);
    setCycleElapsed(0);
  };

  const resetMindfulnessSession = () => {
    setIsSessionRunning(false);
    setSecondsRemaining(sessionDurationMin * 60);
    setCycleElapsed(0);
  };

  const markMindfulnessComplete = () => {
    setIsSessionRunning(false);
    setMindfulnessLogs((logs) => [
      {
        id: `ml-${Date.now()}`,
        sessionTitle: selectedSession.title,
        durationMin: sessionDurationMin,
        completedAt: 'Just now',
      },
      ...logs.slice(0, 6),
    ]);
    setSecondsRemaining(sessionDurationMin * 60);
    setCycleElapsed(0);
    showToast('Recorded in your calm log');
  };

  // Simulated today gaming time
  const gamingTodayMin = 75; // 1h 15m
  const totalScreenTimeMin = INITIAL_APP_USAGE.reduce((sum, a) => sum + a.minutes, 0);

  // Toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2800);
  };

  // Theme Color Tokens
  const colors = useMemo(
    () =>
      isDark
        ? {
            bg: '#15141B',
            surface: '#211F2A',
            elevated: '#2B2836',
            purple: '#9e6bd1',
            sage: '#91C6AE',
            sunrise: '#E8BD83',
            text: '#F4F1FA',
            muted: '#AAA5B6',
            border: '#393543',
            chartGrid: '#332F3E',
          }
        : {
            bg: '#F3EFF7',
            surface: '#FFFFFF',
            elevated: '#F7F3FB',
            purple: '#2e0054',
            sage: '#78A895',
            sunrise: '#D9AD75',
            text: '#272330',
            muted: '#777481',
            border: '#E2D8EC',
            chartGrid: '#E9E0F2',
          },
    [isDark]
  );

  // Computed Metrics
  const completedRoutineCount = routine.filter((r) => r.completed).length;
  const routineProgressPct = Math.round((completedRoutineCount / routine.length) * 100);
  const routineXp = routine.filter((r) => r.completed).reduce((sum, r) => sum + r.xp, 0);
  const totalXp = bonusXp + routineXp;
  const remainingGamingMin = Math.max(0, gamingAllowanceMin - gamingTodayMin);
  const gamingPct = Math.min(100, Math.round((gamingTodayMin / gamingAllowanceMin) * 100));

  const avgSleepHours = useMemo(() => {
    if (sleepEntries.length === 0) return 0;
    return sleepEntries.reduce((sum, e) => sum + e.durationHours, 0) / sleepEntries.length;
  }, [sleepEntries]);

  const avgConsistency = useMemo(() => {
    if (sleepEntries.length === 0) return 0;
    return Math.round(sleepEntries.reduce((sum, e) => sum + e.consistency, 0) / sleepEntries.length);
  }, [sleepEntries]);

  // Handlers
  const toggleRoutineItem = (id: string) => {
    setRoutine((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = !item.completed;
          showToast(next ? `Completed! +${item.xp} XP earned` : 'Item unchecked');
          return { ...item, completed: next };
        }
        return item;
      })
    );
  };

  const handleAddSleepEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const duration = calculateSleepDurationHours(newBedtime, newWakeup);
    const consistency = duration >= 7.5 && duration <= 9.5 ? 92 : 76;
    const entry: SleepEntry = {
      id: `s-${Date.now()}`,
      day: 'New',
      date: 'Today',
      bedtime: newBedtime,
      wakeup: newWakeup,
      durationHours: duration,
      consistency,
      note: newSleepNote.trim() || 'Added via demo diary',
    };
    setSleepEntries((prev) => [...prev.slice(-6), entry]);
    setBonusXp((prev) => prev + 50);
    setNewSleepNote('');
    showToast(`Sleep entry added (${formatHoursMinutes(duration)}) • +50 XP`);
  };

  const cycleTheme = () => {
    const next: ThemeMode = isDark ? 'light' : 'dark';
    setThemeMode(next);
    showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`);
  };

  const handleParentChildToggle = (mode: 'child' | 'parent') => {
    setViewMode(mode);
    setActivePage(mode === 'parent' ? 'parent' : 'home');
  };

  const navItems: { id: PageId; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'sleep', label: 'Sleep', icon: Moon },
    { id: 'mindfulness', label: 'Breathe', icon: Wind },
    { id: 'device', label: 'Device', icon: Smartphone },
    { id: 'rewards', label: 'Rewards', icon: Award },
    { id: 'parent', label: 'Parent', icon: Users },
  ];

  // Shared card styles
  const cardStyle: React.CSSProperties = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    boxShadow: isDark ? 'none' : '0 4px 20px rgba(39, 35, 48, 0.04)',
  };

  const currentDateStr = 'Wednesday, Dec 30, 2026';

  // --- Sub-Renderers ---
  const renderHome = () => (
    <div className="space-y-5 md:space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug"
            style={{ color: colors.text }}
          >
            Good evening, Alex!
          </h1>
          <p className="text-sm mt-1 flex items-center gap-1.5 tabular-nums" style={{ color: colors.muted }}>
            <Calendar className="w-3.5 h-3.5" />
            {currentDateStr} • Sleep target: 21:30 – 06:00
          </p>
        </div>

        {/* Child / Parent View Switcher */}
        <div
          className="inline-flex p-1 rounded-xl border self-start sm:self-auto"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
        >
          <button
            onClick={() => handleParentChildToggle('child')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              backgroundColor: viewMode === 'child' ? colors.purple : 'transparent',
              color: viewMode === 'child' ? '#FFFFFF' : colors.muted,
            }}
          >
            Child View
          </button>
          <button
            onClick={() => handleParentChildToggle('parent')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              backgroundColor: viewMode === 'parent' ? colors.purple : 'transparent',
              color: viewMode === 'parent' ? '#FFFFFF' : colors.muted,
            }}
          >
            Parent View
          </button>
        </div>
      </div>

      {/* Top Row: Sleep Overview + Gaming Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Sleep Overview Card */}
        <div className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between" style={cardStyle}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider" style={{ color: colors.muted }}>
                <Moon className="w-3.5 h-3.5" style={{ color: colors.purple }} />
                Last Night&apos;s Sleep
              </div>
              <p className="text-3xl font-semibold tabular-nums mt-2 tracking-[-0.02em]" style={{ color: colors.text }}>
                7h 20m
              </p>
              <p className="text-xs mt-1 tabular-nums" style={{ color: colors.muted }}>
                Schedule: 21:30 – 06:00
              </p>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-xs font-medium tabular-nums"
              style={{
                backgroundColor: isDark ? 'rgba(145,198,174,0.16)' : 'rgba(120,168,149,0.14)',
                color: colors.sage,
              }}
            >
              {avgConsistency}% consistent
            </span>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs mb-1.5 tabular-nums">
              <span style={{ color: colors.muted }}>Goal progress (8h 30m)</span>
              <span className="font-medium" style={{ color: colors.text }}>86%</span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.elevated }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: '86%', backgroundColor: colors.purple }}
              />
            </div>
            <button
              onClick={() => setActivePage('sleep')}
              className="mt-4 text-xs font-medium inline-flex items-center gap-1 hover:opacity-80 transition-opacity"
              style={{ color: colors.purple }}
            >
              Open Sleep Tracker →
            </button>
          </div>
        </div>

        {/* Gaming Activity Card */}
        <div className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between" style={cardStyle}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider" style={{ color: colors.muted }}>
                <Gamepad2 className="w-3.5 h-3.5" style={{ color: colors.sunrise }} />
                Gaming Activity Today
              </div>
              <p className="text-3xl font-semibold tabular-nums mt-2 tracking-[-0.02em]" style={{ color: colors.text }}>
                {formatMinutesToHM(gamingTodayMin)}
              </p>
              <p className="text-xs mt-1 tabular-nums" style={{ color: colors.muted }}>
                Allowance: {formatMinutesToHM(gamingAllowanceMin)}
              </p>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-xs font-medium tabular-nums"
              style={{
                backgroundColor: isDark ? 'rgba(232,189,131,0.16)' : 'rgba(217,173,117,0.16)',
                color: colors.sunrise,
              }}
            >
              {formatMinutesToHM(remainingGamingMin)} left
            </span>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs mb-1.5 tabular-nums">
              <span style={{ color: colors.muted }}>Used of daily allowance</span>
              <span className="font-medium" style={{ color: colors.text }}>{gamingPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.elevated }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${gamingPct}%`,
                  backgroundColor: gamingPct > 85 ? colors.sunrise : colors.sage,
                }}
              />
            </div>
            <button
              onClick={() => setActivePage('device')}
              className="mt-4 text-xs font-medium inline-flex items-center gap-1 hover:opacity-80 transition-opacity"
              style={{ color: colors.sage }}
            >
              Manage Device Settings →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Daily Routine Checklist + AI Sleep Coach */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Daily Routine Checklist */}
        <div className="lg:col-span-2 rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.01em]">
                Daily Wind-Down Routine
              </h2>
              <p className="text-xs mt-0.5 tabular-nums" style={{ color: colors.muted }}>
                {completedRoutineCount} of {routine.length} completed • +{routineXp} XP today
              </p>
            </div>
            <span className="text-xs font-semibold tabular-nums" style={{ color: colors.purple }}>
              {routineProgressPct}%
            </span>
          </div>

          <div className="space-y-2.5">
            {routine.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleRoutineItem(item.id)}
                className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all"
                style={{
                  backgroundColor: item.completed
                    ? isDark
                      ? 'rgba(145, 198, 174, 0.10)'
                      : 'rgba(120, 168, 149, 0.08)'
                    : colors.elevated,
                  borderColor: item.completed ? colors.sage : colors.border,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: colors.sage }} />
                  ) : (
                    <Circle className="w-5 h-5 shrink-0" style={{ color: colors.muted }} />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${item.completed ? 'line-through opacity-70' : ''}`}
                      style={{ color: colors.text }}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: colors.muted }}>
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-lg shrink-0 tabular-nums"
                  style={{
                    backgroundColor: colors.surface,
                    color: item.completed ? colors.sage : colors.muted,
                  }}
                >
                  +{item.xp} XP
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Sleep Coach Card */}
        <div
          className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between"
          style={{
            background: isDark
              ? 'linear-gradient(155deg, #2e0054 0%, #211F2A 100%)'
              : 'linear-gradient(155deg, #F3ECF9 0%, #FFFFFF 100%)',
            borderColor: colors.border,
          }}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider mb-3" style={{ color: colors.purple }}>
              <Sparkles className="w-4 h-4" />
              AI Sleep Coach
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.text }}>
              “You&apos;re building a healthier sleep routine! Try putting your gaming session aside before bedtime and spend the next 30 minutes doing a relaxing activity.”
            </p>
          </div>
          <div className="mt-5 space-y-2.5">
            <button
              onClick={() => setActivePage('sleep')}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: colors.purple }}
            >
              View My Sleep Plan
            </button>
            <button
              onClick={() => setActivePage('mindfulness')}
              className="w-full py-2.5 px-4 rounded-xl border text-xs font-medium transition-all hover:opacity-85"
              style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.sage }}
            >
              Start Calm Breathing
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMindfulness = () => {
    const mins = Math.floor(secondsRemaining / 60);
    const secs = secondsRemaining % 60;
    const formattedTimer = `${mins}:${secs.toString().padStart(2, '0')}`;
    const circleScale = !isSessionRunning
      ? 1
      : breathPhase === 'Inhale'
        ? 1.18
        : breathPhase === 'Hold'
          ? 1.18
          : 0.88;
    const phaseTransitionSec = !isSessionRunning
      ? 0.8
      : breathPhase === 'Inhale'
        ? selectedSession.inhaleSec
        : breathPhase === 'Hold'
          ? 0.6
          : selectedSession.exhaleSec;

    return (
      <div className="space-y-5 md:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">
            Meditation & Mindfulness Coach
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.muted }}>
            Quiet breathing, pre-sleep wind-down, and body relaxation — no scores or pressure.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MINDFULNESS_SESSIONS.map((session) => {
            const active = session.id === selectedSessionId;
            return (
              <button
                key={session.id}
                onClick={() => selectMindfulnessSession(session.id)}
                className="text-left rounded-2xl border p-4 transition-all"
                style={{
                  backgroundColor: active
                    ? isDark
                      ? 'rgba(145, 198, 174, 0.12)'
                      : 'rgba(120, 168, 149, 0.10)'
                    : colors.surface,
                  borderColor: active ? colors.sage : colors.border,
                }}
              >
                <span
                  className="text-[11px] font-medium uppercase tracking-wider"
                  style={{ color: active ? colors.sage : colors.muted }}
                >
                  {session.category}
                </span>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text }}>
                  {session.title}
                </p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: colors.muted }}>
                  {session.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div
            className="lg:col-span-2 rounded-2xl border p-6 sm:p-8 flex flex-col items-center justify-center text-center"
            style={{
              background: isDark
                ? 'linear-gradient(160deg, #211F2A 0%, #1B1923 100%)'
                : 'linear-gradient(160deg, #FFFFFF 0%, #F4F7F5 100%)',
              borderColor: colors.border,
            }}
          >
            <div className="inline-flex p-1 rounded-xl border mb-7" style={{ backgroundColor: colors.elevated, borderColor: colors.border }}>
              {([3, 5, 10] as const).map((min) => (
                <button
                  key={min}
                  onClick={() => selectMindfulnessDuration(min)}
                  className="px-4 py-1.5 rounded-lg text-xs font-medium transition-all tabular-nums"
                  style={{
                    backgroundColor: sessionDurationMin === min ? colors.surface : 'transparent',
                    color: sessionDurationMin === min ? colors.sage : colors.muted,
                  }}
                >
                  {min} min
                </button>
              ))}
            </div>

            <div className="relative w-52 h-52 flex items-center justify-center my-2">
              <div
                className="w-40 h-40 rounded-full flex items-center justify-center"
                style={{
                  transform: `scale(${circleScale})`,
                  transition: `transform ${phaseTransitionSec}s ease-in-out`,
                  backgroundColor: isDark ? 'rgba(145, 198, 174, 0.14)' : 'rgba(120, 168, 149, 0.16)',
                  border: `1.5px solid ${isDark ? 'rgba(145, 198, 174, 0.35)' : 'rgba(120, 168, 149, 0.42)'}`,
                }}
              >
                <div
                  className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <span className="text-xs font-medium tracking-wider uppercase" style={{ color: colors.sage }}>
                    {isSessionRunning ? breathPhase : 'Ready'}
                  </span>
                  <span className="text-2xl font-semibold tabular-nums mt-0.5 tracking-[-0.015em]" style={{ color: colors.text }}>
                    {formattedTimer}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs mt-5 tabular-nums" style={{ color: colors.muted }}>
              Cadence: Inhale {selectedSession.inhaleSec}s • Hold {selectedSession.holdSec}s • Exhale {selectedSession.exhaleSec}s
            </p>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => setIsSessionRunning((v) => !v)}
                className="px-6 py-2.5 rounded-xl text-sm font-medium text-white inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                style={{ backgroundColor: colors.sage }}
              >
                {isSessionRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isSessionRunning ? 'Pause' : 'Begin Session'}
              </button>
              <button
                onClick={resetMindfulnessSession}
                aria-label="Reset session timer"
                className="p-2.5 rounded-xl border transition-colors hover:opacity-80"
                style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.muted }}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={markMindfulnessComplete}
                className="px-4 py-2.5 rounded-xl border text-xs font-medium transition-colors hover:opacity-85"
                style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
              >
                Mark Done
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border p-5" style={cardStyle}>
              <h2 className="text-sm font-semibold mb-3">Guided Instructions</h2>
              <ol className="space-y-3">
                {selectedSession.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed" style={{ color: colors.muted }}>
                    <span
                      className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[11px] font-medium tabular-nums"
                      style={{ backgroundColor: colors.elevated, color: colors.sage }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ color: colors.text }}>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border p-5" style={cardStyle}>
              <h2 className="text-sm font-semibold mb-3">Completed Sessions</h2>
              <div className="space-y-2.5">
                {mindfulnessLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl" style={{ backgroundColor: colors.elevated }}>
                    <div>
                      <p className="font-medium" style={{ color: colors.text }}>{log.sessionTitle}</p>
                      <p className="mt-0.5 tabular-nums" style={{ color: colors.muted }}>{log.completedAt}</p>
                    </div>
                    <span className="font-medium tabular-nums" style={{ color: colors.sage }}>
                      {log.durationMin} min
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSleep = () => (
    <div className="space-y-5 md:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">Sleep Tracker</h1>
        <p className="text-sm mt-1" style={{ color: colors.muted }}>
          Monitor your sleep-wake rhythm, consistency, and daily diary entries.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>Target Schedule</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]">21:30 – 06:00</p>
          <p className="text-xs mt-1" style={{ color: colors.sage }}>8h 30m planned window</p>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>7-Day Average</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]">{formatHoursMinutes(avgSleepHours)}</p>
          <p className="text-xs mt-1" style={{ color: colors.purple }}>Simulated weekly data</p>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>Consistency Score</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]">{avgConsistency}%</p>
          <p className="text-xs mt-1" style={{ color: colors.sunrise }}>Aim for 85%+ regularity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <h2 className="text-base font-semibold tracking-[-0.01em] mb-4">Weekly Sleep Duration (hours)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sleepEntries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.chartGrid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: colors.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: colors.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: '12px',
                    color: colors.text,
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="durationHours" name="Hours Slept" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {sleepEntries.map((entry, idx) => (
                    <Cell key={entry.id} fill={idx === sleepEntries.length - 1 ? colors.sage : colors.purple} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between" style={cardStyle}>
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider mb-3" style={{ color: colors.sage }}>
              <BookOpen className="w-4 h-4" />
              Why Regularity Matters
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.text }}>
              Going to bed and waking up at consistent times helps anchor your internal biological clock (circadian rhythm). Even a 45-minute swing on weekends can make Monday mornings feel harder.
            </p>
          </div>
          <div className="mt-5 p-3.5 rounded-xl text-xs" style={{ backgroundColor: colors.elevated, color: colors.muted }}>
            Tip: Keeping your wake-up time steady is one of the strongest signals for falling asleep easily at night.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleAddSleepEntry} className="rounded-2xl border p-5 sm:p-6 space-y-4" style={cardStyle}>
          <h2 className="text-base font-semibold tracking-[-0.01em] flex items-center gap-2">
            <Plus className="w-4 h-4" style={{ color: colors.purple }} />
            Add Sleep Record
          </h2>
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.muted }}>Bedtime</label>
              <input
                type="time"
                value={newBedtime}
                onChange={(e) => setNewBedtime(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.muted }}>Wake-up</label>
              <input
                type="time"
                value={newWakeup}
                onChange={(e) => setNewWakeup(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
                style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: colors.muted }}>Quick Note (Optional)</label>
            <input
              type="text"
              placeholder="e.g., Read a book before sleep"
              value={newSleepNote}
              onChange={(e) => setNewSleepNote(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
            style={{ backgroundColor: colors.purple }}
          >
            Add Sleep Record (+50 XP)
          </button>
        </form>

        <div className="lg:col-span-2 rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <h2 className="text-base font-semibold tracking-[-0.01em] mb-4">Sleep Diary (Simulated Entries)</h2>
          <div className="divide-y" style={{ borderColor: colors.border }}>
            {sleepEntries.slice().reverse().map((entry) => (
              <div key={entry.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums">
                <div className="flex items-center gap-3">
                  <span
                    className="w-11 text-center py-1 rounded-lg text-xs font-medium"
                    style={{ backgroundColor: colors.elevated, color: colors.purple }}
                  >
                    {entry.day}
                  </span>
                  <div>
                    <p className="font-medium">
                      {entry.bedtime} – {entry.wakeup}
                    </p>
                    <p className="text-xs" style={{ color: colors.muted }}>
                      {entry.date} • {entry.note}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatHoursMinutes(entry.durationHours)}</p>
                  <p className="text-xs" style={{ color: colors.sage }}>{entry.consistency}% match</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDevice = () => (
    <div className="space-y-5 md:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">Device Management</h1>
        <p className="text-sm mt-1" style={{ color: colors.muted }}>
          Screen-time overview, gaming boundaries, and scheduled downtime.
        </p>
      </div>

      <div
        className="rounded-xl border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm"
        style={{
          backgroundColor: isDark ? 'rgba(158, 107, 209, 0.1)' : 'rgba(46, 0, 84, 0.08)',
          borderColor: isDark ? 'rgba(158, 107, 209, 0.28)' : 'rgba(46, 0, 84, 0.25)',
          color: colors.text,
        }}
      >
        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: colors.purple }} />
        <span>Demo mode — device synchronization and app restrictions are not connected.</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>Total Screen Time</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]">{formatMinutesToHM(totalScreenTimeMin)}</p>
          <p className="text-xs mt-1" style={{ color: colors.muted }}>Across all categories</p>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>Gaming Time</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]" style={{ color: colors.purple }}>
            {formatMinutesToHM(gamingTodayMin)}
          </p>
          <p className="text-xs mt-1" style={{ color: colors.sage }}>{formatMinutesToHM(remainingGamingMin)} remaining</p>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: colors.muted }}>Daily Allowance</p>
          <p className="text-xl font-semibold mt-1.5 tracking-[-0.01em]" style={{ color: colors.sunrise }}>
            {formatMinutesToHM(gamingAllowanceMin)}
          </p>
          <p className="text-xs mt-1" style={{ color: colors.muted }}>Adjustable below</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border p-5 sm:p-6 space-y-5" style={cardStyle}>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4" style={{ color: colors.purple }} />
            <h2 className="text-base font-semibold tracking-[-0.01em]">Daily Gaming Allowance</h2>
          </div>

          <div className="space-y-3 tabular-nums">
            <div className="flex justify-between text-sm">
              <span style={{ color: colors.muted }}>Selected limit</span>
              <span className="font-semibold" style={{ color: colors.purple }}>
                {formatMinutesToHM(gamingAllowanceMin)}
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={240}
              step={15}
              value={gamingAllowanceMin}
              onChange={(e) => setGamingAllowanceMin(Number(e.target.value))}
              className="w-full accent-[#2e0054] cursor-pointer"
              aria-label="Daily gaming allowance slider"
            />
            <div className="flex justify-between text-[11px]" style={{ color: colors.muted }}>
              <span>30m</span>
              <span>2h</span>
              <span>4h</span>
            </div>
          </div>

          <div className="pt-3 border-t space-y-3" style={{ borderColor: colors.border }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Scheduled Downtime</p>
                <p className="text-xs" style={{ color: colors.muted }}>21:00 – 06:00 • Quiet evening mode</p>
              </div>
              <button
                onClick={() => {
                  setDowntimeEnabled((v) => !v);
                  showToast(!downtimeEnabled ? 'Scheduled downtime enabled (demo)' : 'Scheduled downtime paused (demo)');
                }}
                className="w-12 h-6 rounded-full p-0.5 transition-colors flex items-center"
                style={{ backgroundColor: downtimeEnabled ? colors.sage : colors.border }}
                aria-label="Toggle scheduled downtime"
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    downtimeEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between text-xs p-3 rounded-xl" style={{ backgroundColor: colors.elevated }}>
              <span style={{ color: colors.muted }}>Recommended Gaming Schedule</span>
              <span className="font-medium">16:00 – {gamingCutoff}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <h2 className="text-base font-semibold tracking-[-0.01em] mb-4">App Usage Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={INITIAL_APP_USAGE}
                    dataKey="minutes"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    {INITIAL_APP_USAGE.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 tabular-nums">
              {INITIAL_APP_USAGE.map((app) => (
                <div key={app.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: app.color }} />
                    <span className="truncate font-medium">{app.name}</span>
                  </div>
                  <span style={{ color: colors.muted }}>{formatMinutesToHM(app.minutes)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRewards = () => {
    const badges = [
      {
        title: 'Early Bird',
        desc: 'Follow your planned wake-up routine',
        progress: 80,
        unlocked: avgConsistency >= 80,
        color: colors.sunrise,
        icon: Sunrise,
      },
      {
        title: 'Wind-Down Hero',
        desc: 'Complete your bedtime routine',
        progress: routineProgressPct,
        unlocked: completedRoutineCount >= 2,
        color: colors.purple,
        icon: Moon,
      },
      {
        title: 'Rhythm Keeper',
        desc: 'Maintain a consistent sleep schedule',
        progress: avgConsistency,
        unlocked: avgConsistency >= 82,
        color: colors.sage,
        icon: TrendingUp,
      },
      {
        title: 'Balance Builder',
        desc: 'Follow your agreed gaming schedule',
        progress: remainingGamingMin > 0 ? 100 : 75,
        unlocked: true,
        color: colors.purple,
        icon: ShieldCheck,
      },
    ];

    return (
      <div className="space-y-5 md:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">
            Rewards & Achievements
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.muted }}>
            Positive reinforcement for every step toward healthier sleep and balance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
          <div className="rounded-2xl border p-5 flex items-center gap-4" style={cardStyle}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(158,107,209,0.18)' : 'rgba(46,0,84,0.12)' }}>
              <Award className="w-6 h-6" style={{ color: colors.purple }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: colors.muted }}>Total XP Earned</p>
              <p className="text-2xl font-semibold tracking-[-0.015em]">{totalXp} XP</p>
            </div>
          </div>

          <div className="rounded-2xl border p-5 flex items-center gap-4" style={cardStyle}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(232,189,131,0.18)' : 'rgba(217,173,117,0.16)' }}>
              <Flame className="w-6 h-6" style={{ color: colors.sunrise }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: colors.muted }}>Current Streak</p>
              <p className="text-2xl font-semibold tracking-[-0.015em]">5 Days</p>
            </div>
          </div>

          <div className="rounded-2xl border p-5 flex items-center gap-4" style={cardStyle}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(145,198,174,0.18)' : 'rgba(120,168,149,0.14)' }}>
              <CheckCircle2 className="w-6 h-6" style={{ color: colors.sage }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: colors.muted }}>Routine Today</p>
              <p className="text-2xl font-semibold tracking-[-0.015em]">{routineProgressPct}%</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div key={badge.title} className="rounded-2xl border p-5 flex items-start gap-4" style={cardStyle}>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: badge.unlocked
                      ? isDark
                        ? 'rgba(158,107,209,0.16)'
                        : 'rgba(46,0,84,0.10)'
                      : colors.elevated,
                  }}
                >
                  <Icon className="w-6 h-6" style={{ color: badge.unlocked ? badge.color : colors.muted }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{badge.title}</h3>
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: badge.unlocked
                          ? isDark
                            ? 'rgba(145,198,174,0.16)'
                            : 'rgba(120,168,149,0.14)'
                          : colors.elevated,
                        color: badge.unlocked ? colors.sage : colors.muted,
                      }}
                    >
                      {badge.unlocked ? 'Unlocked' : 'In Progress'}
                    </span>
                  </div>
                  <p className="text-xs mt-1" style={{ color: colors.muted }}>{badge.desc}</p>
                  <div className="mt-3 w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: isDark ? '#2B2836' : '#ECE8F3' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${badge.progress}%`, backgroundColor: badge.color }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderParent = () => (
    <div className="space-y-5 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">
            Parent Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.muted }}>
            Supportive overview of Alex&apos;s weekly sleep rhythm and gaming patterns.
          </p>
        </div>
        <button
          onClick={() => handleParentChildToggle('child')}
          className="px-4 py-2 rounded-xl border text-xs font-medium self-start sm:self-auto hover:opacity-90 transition-opacity"
          style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.purple }}
        >
          Switch to Child View
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs" style={{ color: colors.muted }}>Avg Sleep Duration</p>
          <p className="text-xl font-semibold mt-1 tracking-[-0.01em]">{formatHoursMinutes(avgSleepHours)}</p>
        </div>
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs" style={{ color: colors.muted }}>Schedule Consistency</p>
          <p className="text-xl font-semibold mt-1 tracking-[-0.01em]" style={{ color: colors.sage }}>{avgConsistency}%</p>
        </div>
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs" style={{ color: colors.muted }}>Daily Gaming Avg</p>
          <p className="text-xl font-semibold mt-1 tracking-[-0.01em]" style={{ color: colors.sunrise }}>1h 20m</p>
        </div>
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs" style={{ color: colors.muted }}>Routine Completion</p>
          <p className="text-xl font-semibold mt-1 tracking-[-0.01em]" style={{ color: colors.purple }}>{routineProgressPct}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border p-5 sm:p-6" style={cardStyle}>
          <h2 className="text-base font-semibold tracking-[-0.01em] mb-1">
            Bedtime Gaming Pattern vs. Sleep Quality
          </h2>
          <p className="text-xs mb-4" style={{ color: colors.muted }}>
            Buffer minutes between ending gaming and bedtime (higher buffer often supports calmer sleep)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BEDTIME_GAMING_DATA} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.chartGrid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: colors.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: colors.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutesBeforeBed"
                  name="Buffer (min)"
                  stroke={colors.sage}
                  fill={colors.sage}
                  fillOpacity={0.18}
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="sleepQuality"
                  name="Sleep Quality"
                  stroke={colors.purple}
                  fill={colors.purple}
                  fillOpacity={0.12}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border p-5 sm:p-6 flex flex-col justify-between" style={cardStyle}>
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider mb-3" style={{ color: colors.purple }}>
              <HeartHandshake className="w-4 h-4" />
              Parent Guidance
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.text }}>
              “Try establishing a consistent bedtime routine together. Encourage your child to participate in setting realistic gaming boundaries.”
            </p>
            <ul className="mt-4 space-y-2.5 text-xs" style={{ color: colors.muted }}>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: colors.sage }} />
                Celebrate consistency rather than only limiting hours.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: colors.purple }} />
                Keep charging stations outside the bedroom overnight.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-5 md:space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] leading-snug">Settings</h1>
        <p className="text-sm mt-1" style={{ color: colors.muted }}>
          Customize your theme, reminders, and demo preferences.
        </p>
      </div>

      <div className="rounded-2xl border p-5 sm:p-6 space-y-4" style={cardStyle}>
        <h2 className="text-base font-semibold tracking-[-0.01em]">Appearance</h2>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => {
                  setThemeMode(opt.id);
                  showToast(`Theme set to ${opt.label}`);
                }}
                className="flex flex-col items-center gap-2 p-3.5 rounded-xl border text-xs font-medium transition-all"
                style={{
                  backgroundColor: active ? (isDark ? 'rgba(158,107,209,0.16)' : 'rgba(46,0,84,0.10)') : colors.elevated,
                  borderColor: active ? colors.purple : colors.border,
                  color: active ? colors.purple : colors.text,
                }}
              >
                <Icon className="w-4 h-4" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border p-5 sm:p-6 space-y-4" style={cardStyle}>
        <h2 className="text-base font-semibold tracking-[-0.01em]">Profile & Reminders</h2>
        <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: colors.border }}>
          <div>
            <p className="text-sm font-medium">Alex (Demo Profile)</p>
            <p className="text-xs" style={{ color: colors.muted }}>Age group: Adolescent • Local demo storage</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full" style={{ backgroundColor: colors.elevated, color: colors.purple }}>
            Active
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-medium">Notifications</p>
            <p className="text-xs" style={{ color: colors.muted }}>Gentle evening wind-down nudges</p>
          </div>
          <button
            onClick={() => {
              setNotificationsEnabled((v) => !v);
              showToast(!notificationsEnabled ? 'Notifications enabled' : 'Notifications muted');
            }}
            className="w-12 h-6 rounded-full p-0.5 transition-colors flex items-center"
            style={{ backgroundColor: notificationsEnabled ? colors.sage : colors.border }}
            aria-label="Toggle notifications"
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: colors.muted }}>Sleep Reminder</label>
            <input
              type="time"
              value={bedtimeReminder}
              onChange={(e) => setBedtimeReminder(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: colors.muted }}>Gaming Cutoff</label>
            <input
              type="time"
              value={gamingCutoff}
              onChange={(e) => setGamingCutoff(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border p-5 sm:p-6 space-y-2" style={cardStyle}>
        <h2 className="text-base font-semibold tracking-[-0.01em]">About KNOCKOUT</h2>
        <p className="text-xs leading-relaxed" style={{ color: colors.muted }}>
          KNOCKOUT — RESET YOUR RHYTHM. RECLAIM YOUR DAY. An interactive prototype designed to support healthier sleep-wake consistency and balanced gaming habits.
        </p>
        <div
          className="mt-3 p-3.5 rounded-xl border text-xs flex items-start gap-2"
          style={{
            backgroundColor: colors.elevated,
            borderColor: colors.border,
            color: colors.text,
          }}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: colors.sunrise }} />
          <span>KNOCKOUT is a wellness support demo and is not a diagnostic or medical treatment tool.</span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen transition-colors duration-300 flex antialiased"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
      }}
    >
      {/* Desktop Left Sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 shrink-0 border-r p-5 sticky top-0 h-screen"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <div className="mb-8 px-1">
          <KnockoutLogo isDark={isDark} />
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  backgroundColor: active
                    ? isDark
                      ? 'rgba(158, 107, 209, 0.16)'
                      : 'rgba(46, 0, 84, 0.10)'
                    : 'transparent',
                  color: active ? colors.purple : colors.muted,
                }}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t space-y-1.5" style={{ borderColor: colors.border }}>
          <button
            onClick={() => setActivePage('settings')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              backgroundColor: activePage === 'settings' ? colors.elevated : 'transparent',
              color: activePage === 'settings' ? colors.purple : colors.muted,
            }}
          >
            <SettingsIcon className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={cycleTheme}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-85"
            style={{ color: colors.muted }}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
          style={{
            backgroundColor: isDark ? 'rgba(33, 31, 42, 0.88)' : 'rgba(255, 255, 255, 0.88)',
            borderColor: colors.border,
          }}
        >
          <div className="lg:hidden">
            <KnockoutLogo isDark={isDark} />
          </div>

          <nav className="hidden md:flex lg:hidden items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
                  style={{
                    backgroundColor: active ? colors.elevated : 'transparent',
                    color: active ? colors.purple : colors.muted,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block text-xs font-medium" style={{ color: colors.muted }}>
            RESET YOUR RHYTHM. RECLAIM YOUR DAY.
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              onClick={cycleTheme}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl border transition-colors hover:opacity-80"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowNotifPanel((v) => !v)}
              aria-label="Open notifications"
              className="p-2 rounded-xl border relative transition-colors hover:opacity-80"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            >
              <Bell className="w-4 h-4" />
              {notificationsEnabled && (
                <span className="w-2 h-2 rounded-full absolute top-1.5 right-1.5" style={{ backgroundColor: colors.sunrise }} />
              )}
            </button>

            <button
              onClick={() => setActivePage('settings')}
              aria-label="Open settings"
              className="lg:hidden p-2 rounded-xl border transition-colors hover:opacity-80"
              style={{ backgroundColor: colors.elevated, borderColor: colors.border, color: colors.text }}
            >
              <SettingsIcon className="w-4 h-4" />
            </button>

            {showNotifPanel && (
              <div
                className="absolute right-0 top-12 w-72 rounded-2xl border p-4 shadow-xl z-50"
                style={{ backgroundColor: colors.surface, borderColor: colors.border }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider">Notifications</span>
                  <button onClick={() => setShowNotifPanel(false)} aria-label="Close notifications">
                    <X className="w-4 h-4" style={{ color: colors.muted }} />
                  </button>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-xl" style={{ backgroundColor: colors.elevated }}>
                    <p className="font-medium">Wind-down starts at {bedtimeReminder}</p>
                    <p className="mt-0.5" style={{ color: colors.muted }}>Put devices away 30m early for calmer sleep.</p>
                  </div>
                  <div className="p-2.5 rounded-xl" style={{ backgroundColor: colors.elevated }}>
                    <p className="font-medium">5-day streak active!</p>
                    <p className="mt-0.5" style={{ color: colors.muted }}>Keep checking off your evening routine.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10">
          {activePage === 'home' && renderHome()}
          {activePage === 'sleep' && renderSleep()}
          {activePage === 'mindfulness' && renderMindfulness()}
          {activePage === 'device' && renderDevice()}
          {activePage === 'rewards' && renderRewards()}
          {activePage === 'parent' && renderParent()}
          {activePage === 'settings' && renderSettings()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-2 py-2 flex items-center justify-around"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className="flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors"
              style={{ color: active ? colors.purple : colors.muted }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Interactive Feedback Toast */}
      {toastMessage && (
        <div
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-medium text-white shadow-lg transition-all"
          style={{ backgroundColor: colors.purple }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
