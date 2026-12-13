import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Cake,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Download,
  EyeOff,
  FileSpreadsheet,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquarePlus,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { calcDaysInclusive, getTodayIso, useHRStore } from './store';
import {
  AppTab,
  GrievanceCategory,
  GrievancePriority,
  GrievanceStatus,
  LeaveType,
  Role,
} from './types';

const PULSE_QUESTIONS = [
  'My weekly workload feels balanced and manageable.',
  'I receive clear, supportive guidance from my lead.',
  'I have the tools & info needed to do my job well.',
  'Team collaboration and trust feel strong right now.',
  'Overall, I feel energized & valued at work this week.',
];

export const DashboardApp: React.FC = () => {
  const {
    state,
    signOut,
    goToLanding,
    setActiveTab,
    markNotificationRead,
    markAllNotificationsRead,
    submitLeave,
    managerDecideLeave,
    hrDecideLeave,
    submitGrievance,
    updateGrievanceByHR,
    addNewJoiner,
    toggleInductionStep,
    scheduleTraining,
    toggleTrainingAttendance,
    submitTrainingFeedback,
    voteForNominee,
    sendBirthdayWish,
    submitPulseSurvey,
  } = useHRStore();

  const role = state.currentRole;
  const activeUser = state.users[role];
  const todayIso = getTodayIso();

  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Notifications for current role
  const roleNotifications = useMemo(
    () => state.notifications.filter((n) => n.targetRole === role),
    [state.notifications, role]
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  // Navigation tabs (Strictly exclude Grievances from Manager view)
  const navTabs: { id: AppTab; label: string; icon: React.ElementType }[] =
    useMemo(() => {
      const base: { id: AppTab; label: string; icon: React.ElementType }[] = [
        { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
        { id: 'leaves', label: 'Leaves', icon: CalendarCheck2 },
        { id: 'grievances', label: 'Grievances', icon: ShieldAlert },
        { id: 'induction', label: 'Induction', icon: ClipboardCheck },
        { id: 'training', label: 'Training', icon: BookOpen },
        { id: 'engagement', label: 'Culture', icon: HeartHandshake },
      ];
      return role === 'manager'
        ? base.filter((t) => t.id !== 'grievances')
        : base;
    }, [role]);

  // --- Module 1: Leave Form & Comment State ---
  const [leaveType, setLeaveType] = useState<LeaveType>('Sick');
  const [fromDate, setFromDate] = useState(todayIso);
  const [toDate, setToDate] = useState(todayIso);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveError, setLeaveError] = useState('');
  const [reviewComments, setReviewComments] = useState<Record<string, string>>(
    {}
  );

  const requestedDays =
    fromDate && toDate && toDate >= fromDate
      ? calcDaysInclusive(fromDate, toDate)
      : 1;
  const lowBalanceWarning =
    state.users.employee.leaveBalance <= 3 ||
    requestedDays > state.users.employee.leaveBalance;

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveError('');
    const res = submitLeave({
      type: leaveType,
      fromDate,
      toDate,
      reason: leaveReason,
    });
    if (!res.ok) {
      setLeaveError(res.error || 'Please check your leave dates.');
      return;
    }
    setLeaveReason('');
    showToast('Leave submitted & routed to your Manager!');
  };

  // --- Module 2: Grievance Form & HR Editor State ---
  const [gCategory, setGCategory] = useState<GrievanceCategory>('Salary Issue');
  const [gDescription, setGDescription] = useState('');
  const [gAnonymous, setGAnonymous] = useState(true);
  const [gDrafts, setGDrafts] = useState<
    Record<
      string,
      { priority: GrievancePriority; actionTaken: string; status: GrievanceStatus }
    >
  >({});

  const handleGrievanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gDescription.trim()) return;
    submitGrievance({
      category: gCategory,
      description: gDescription,
      isAnonymous: gAnonymous,
    });
    setGDescription('');
    showToast(
      gAnonymous
        ? 'Anonymous grievance sent confidentially to HR Admin.'
        : 'Grievance sent directly to HR Admin.'
    );
  };

  // --- Module 3: Induction Form State ---
  const [joinerName, setJoinerName] = useState('');
  const [joinerPost, setJoinerPost] = useState('');
  const [joinerDept, setJoinerDept] = useState('Operations');
  const [joinerDate, setJoinerDate] = useState(todayIso);

  const handleAddJoiner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinerName.trim() || !joinerPost.trim()) return;
    addNewJoiner({
      name: joinerName,
      post: joinerPost,
      department: joinerDept,
      joiningDate: joinerDate,
    });
    setJoinerName('');
    setJoinerPost('');
    showToast(`5-step induction checklist created for ${joinerName}!`);
  };

  // --- Module 4: Training Form & Feedback State ---
  const [trTitle, setTrTitle] = useState('');
  const [trDate, setTrDate] = useState(todayIso);
  const [trTrainer, setTrTrainer] = useState('');
  const [trDept, setTrDept] = useState('All Teams');
  const [feedbackOpenId, setFeedbackOpenId] = useState<string | null>(null);
  const [fbUseful, setFbUseful] = useState<'Yes' | 'Somewhat' | 'No'>('Yes');
  const [fbUnderstood, setFbUnderstood] = useState<'Yes' | 'Mostly' | 'No'>(
    'Yes'
  );
  const [fbNextTopic, setFbNextTopic] = useState('');

  const handleScheduleTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trTitle.trim() || !trTrainer.trim()) return;
    scheduleTraining({
      title: trTitle,
      date: trDate,
      trainer: trTrainer,
      department: trDept,
    });
    setTrTitle('');
    setTrTrainer('');
    showToast(`Training "${trTitle}" scheduled & employees notified!`);
  };

  // --- Module 5: Pulse Survey State ---
  const [pulseScores, setPulseScores] = useState<number[]>([4, 4, 4, 5, 4]);
  const [pulseSubmittedMsg, setPulseSubmittedMsg] = useState(false);

  // Derived HR KPIs
  const onLeaveTodayCount = useMemo(
    () =>
      state.leaves.filter(
        (l) =>
          l.status === 'Approved' &&
          l.fromDate <= todayIso &&
          todayIso <= l.toDate
      ).length,
    [state.leaves, todayIso]
  );

  const pendingComplaintsCount = useMemo(
    () => state.grievances.filter((g) => g.status !== 'Solved').length,
    [state.grievances]
  );

  // Manager-scoped leaves (Direct reports or matching department)
  const managerTeamLeaves = useMemo(
    () =>
      state.leaves.filter(
        (l) =>
          l.managerId === activeUser.id ||
          l.department === activeUser.department
      ),
    [state.leaves, activeUser.id, activeUser.department]
  );

  const employeeMyLeaves = useMemo(
    () => state.leaves.filter((l) => l.employeeId === state.users.employee.id),
    [state.leaves, state.users.employee.id]
  );

  const employeeMyGrievances = useMemo(
    () =>
      state.grievances.filter((g) => g.employeeId === state.users.employee.id),
    [state.grievances, state.users.employee.id]
  );

  // Month-End Salary Leave Report data
  const salaryReportRows = useMemo(() => {
    return state.directory.map((emp) => {
      const empApproved = state.leaves.filter(
        (l) => l.employeeId === emp.id && l.status === 'Approved'
      );
      const sick = empApproved
        .filter((l) => l.type === 'Sick')
        .reduce((s, l) => s + l.days, 0);
      const personal = empApproved
        .filter((l) => l.type === 'Personal')
        .reduce((s, l) => s + l.days, 0);
      const festival = empApproved
        .filter((l) => l.type === 'Festival')
        .reduce((s, l) => s + l.days, 0);
      const totalTaken = sick + personal + festival;
      const lopDays = emp.leaveBalance < 0 ? Math.abs(emp.leaveBalance) : 0;
      return {
        ...emp,
        sick,
        personal,
        festival,
        totalTaken,
        lopDays,
      };
    });
  }, [state.directory, state.leaves]);

  const exportSalaryCsv = () => {
    const header = [
      'Employee',
      'Department',
      'Sick Days',
      'Personal Days',
      'Festival Days',
      'Total Taken',
      'Remaining Balance',
      'LOP Days',
    ].join(',');
    const rows = salaryReportRows.map((r) =>
      [
        `"${r.name}"`,
        `"${r.department}"`,
        r.sick,
        r.personal,
        r.festival,
        r.totalTaken,
        r.leaveBalance,
        r.lopDays,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `salary-leave-report-${todayIso}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Month-End Salary Leave Report exported as CSV!');
  };

  // Employee of the Month leader
  const eomLeader = useMemo(() => {
    return [...state.nominees].sort((a, b) => b.votes - a.votes)[0];
  }, [state.nominees]);

  // Department Health Scores from Pulse Responses
  const deptHealthScores = useMemo(() => {
    const byDept: Record<string, number[]> = {};
    state.pulseResponses.forEach((p) => {
      const avg = p.scores.reduce((a, b) => a + b, 0) / p.scores.length;
      if (!byDept[p.department]) byDept[p.department] = [];
      byDept[p.department].push(avg);
    });
    return Object.entries(byDept).map(([dept, vals]) => {
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      return {
        dept,
        score: Math.round(mean * 10) / 10,
        percent: Math.round((mean / 5) * 100),
        responses: vals.length,
      };
    });
  }, [state.pulseResponses]);

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case 'Approved':
      case 'Solved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Pending HR':
      case 'In Review':
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-violet-50 text-[#6D28D9] border-violet-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 text-slate-900 md:pb-12">
      {/* Top App Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-violet-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={goToLanding}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/60 px-3 py-1.5 text-xs font-semibold text-[#6D28D9] transition hover:bg-violet-100 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home Website</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6D28D9] text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <p className="font-display text-sm font-bold text-slate-900">
                  Smart HR
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {activeUser.name} • {activeUser.title}
                </p>
              </div>
            </div>
          </div>

          {/* Signed-in Session Badge (No Role Switcher) */}
          <div className="hidden items-center gap-2 rounded-xl border border-violet-100 bg-violet-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9] sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              {role === 'hr'
                ? 'HR Admin Console'
                : role === 'manager'
                ? `Manager • ${activeUser.department}`
                : `Employee • ${activeUser.department}`}
            </span>
          </div>

          {/* Notification Bell + Sign Out */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-[#6D28D9] hover:text-[#6D28D9] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                    <span className="relative">{unreadCount}</span>
                  </span>
                )}
              </button>

              {/* Notification Dropdown Drawer */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="fixed inset-x-4 top-16 z-50 rounded-2xl border border-violet-100 bg-white p-4 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-80"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Alerts for {activeUser.name.split(' ')[0]} ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllNotificationsRead(role)}
                          className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                      {roleNotifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                          All caught up! No notifications yet.
                        </p>
                      ) : (
                        roleNotifications.slice(0, 8).map((n) => (
                          <button
                            key={n.id}
                            onClick={() => {
                              markNotificationRead(n.id);
                              if (n.moduleTab) setActiveTab(n.moduleTab);
                              setNotifOpen(false);
                            }}
                            className={`w-full rounded-xl border p-2.5 text-left transition cursor-pointer ${
                              n.read
                                ? 'border-slate-100 bg-white text-slate-500'
                                : 'border-violet-200 bg-violet-50/70 text-slate-900'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold">{n.title}</span>
                              <span className="text-[10px] text-slate-400">
                                {n.timestamp}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs leading-snug">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav Module Tabs */}
        <div className="hidden border-t border-slate-100 bg-white md:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = state.activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'text-[#6D28D9]'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {isActive && (
                    <motion.span
                      layoutId="activeTabIndicator"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#6D28D9]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${role}-${state.activeTab}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {/* ================= ROLE HOME DASHBOARD ================= */}
            {state.activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* EMPLOYEE DASHBOARD */}
                {role === 'employee' && (
                  <>
                    <div className="grid gap-5 lg:grid-cols-12">
                      {/* Remaining Leave Balance Hero Card */}
                      <div className="rounded-3xl bg-gradient-to-br from-[#6D28D9] to-violet-800 p-6 text-white shadow-lg shadow-violet-200 lg:col-span-5">
                        <span className="text-xs font-bold uppercase tracking-wider text-violet-200">
                          Employee Wallet • {activeUser.department}
                        </span>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-display text-5xl font-extrabold tabular-nums">
                            {activeUser.leaveBalance}
                          </span>
                          <span className="text-sm font-semibold text-violet-100">
                            Paid Leaves Remaining
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-violet-200">
                          Department: {activeUser.department} • Auto-updates
                          when HR confirms leave.
                        </p>
                        <button
                          onClick={() => setActiveTab('leaves')}
                          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#6D28D9] shadow-xs transition hover:bg-violet-50 cursor-pointer"
                        >
                          <CalendarCheck2 className="h-4 w-4" />
                          Apply Leave in 30s
                        </button>
                      </div>

                      {/* 5 Big Quick-Action Buttons */}
                      <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-xs lg:col-span-7">
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Quick Actions
                        </h2>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {[
                            {
                              tab: 'leaves' as AppTab,
                              label: 'Apply Leave',
                              sub: 'Sick / Personal / Festival',
                              icon: CalendarCheck2,
                            },
                            {
                              tab: 'grievances' as AppTab,
                              label: 'Anonymous Complaint',
                              sub: 'HR-only confidential',
                              icon: ShieldAlert,
                            },
                            {
                              tab: 'induction' as AppTab,
                              label: 'Induction Steps',
                              sub: '5-step checklist',
                              icon: ClipboardCheck,
                            },
                            {
                              tab: 'training' as AppTab,
                              label: 'Join Training',
                              sub: `${state.trainings.length} upcoming`,
                              icon: BookOpen,
                            },
                            {
                              tab: 'engagement' as AppTab,
                              label: 'Vote & Pulse',
                              sub: 'Awards & birthdays',
                              icon: HeartHandshake,
                            },
                          ].map((btn) => {
                            const Icon = btn.icon;
                            return (
                              <button
                                key={btn.tab}
                                onClick={() => setActiveTab(btn.tab)}
                                className="flex flex-col items-start rounded-2xl border border-violet-100 bg-violet-50/40 p-3.5 text-left transition hover:border-[#6D28D9] hover:bg-violet-50 cursor-pointer"
                              >
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D28D9] text-white">
                                  <Icon className="h-4 w-4" />
                                </div>
                                <span className="mt-2.5 text-sm font-bold text-slate-900">
                                  {btn.label}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {btn.sub}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Live Status Tracker for Personal Requests */}
                    <div className="grid gap-5 lg:grid-cols-2">
                      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-base font-bold">
                            My Leave Status Tracker
                          </h3>
                          <button
                            onClick={() => setActiveTab('leaves')}
                            className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                          >
                            View all
                          </button>
                        </div>
                        <div className="mt-4 space-y-3">
                          {employeeMyLeaves.map((lv) => (
                            <div
                              key={lv.id}
                              className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-900">
                                  {lv.type} Leave ({lv.days}d)
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                                    lv.status
                                  )}`}
                                >
                                  {lv.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-500">
                                {lv.fromDate} → {lv.toDate} • {lv.reason}
                              </p>
                              {/* 3-Step Mini Progress */}
                              <div className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold">
                                <span className="text-emerald-600">
                                  1. Applied
                                </span>
                                <span className="text-slate-300">→</span>
                                <span
                                  className={
                                    lv.status === 'Pending Manager'
                                      ? 'text-[#6D28D9]'
                                      : lv.status === 'Rejected'
                                      ? 'text-rose-600'
                                      : 'text-emerald-600'
                                  }
                                >
                                  2. Manager
                                </span>
                                <span className="text-slate-300">→</span>
                                <span
                                  className={
                                    lv.status === 'Approved'
                                      ? 'text-emerald-600'
                                      : lv.status === 'Pending HR'
                                      ? 'text-amber-600'
                                      : 'text-slate-400'
                                  }
                                >
                                  3. HR Confirmed
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-base font-bold">
                            My Confidential Grievances
                          </h3>
                          <button
                            onClick={() => setActiveTab('grievances')}
                            className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                          >
                            Submit new
                          </button>
                        </div>
                        <div className="mt-4 space-y-3">
                          {employeeMyGrievances.map((g) => (
                            <div
                              key={g.id}
                              className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-900">
                                  {g.category}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                                    g.status
                                  )}`}
                                >
                                  {g.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600">
                                {g.description}
                              </p>
                              {g.actionTaken && (
                                <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700">
                                  HR Action: {g.actionTaken}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* MANAGER DASHBOARD */}
                {role === 'manager' && (
                  <div className="space-y-6">
                    <div className="rounded-3xl bg-gradient-to-r from-[#6D28D9] to-violet-700 p-6 text-white shadow-lg shadow-violet-200">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-violet-200">
                            {activeUser.department} Team Lead Console
                          </span>
                          <h2 className="mt-1 font-display text-2xl font-extrabold">
                            Pending Team Approvals
                          </h2>
                          <p className="mt-1 text-xs text-violet-100">
                            Scoped strictly to your {activeUser.department}{' '}
                            team. Confidential HR grievances are isolated from
                            manager view.
                          </p>
                        </div>
                        <div className="rounded-2xl bg-white/15 px-5 py-3 text-center">
                          <div className="font-display text-3xl font-extrabold tabular-nums">
                            {
                              managerTeamLeaves.filter(
                                (l) => l.status === 'Pending Manager'
                              ).length
                            }
                          </div>
                          <div className="text-[11px] font-semibold text-violet-100">
                            Awaiting Your Action
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {activeUser.department} Team Leave Queue
                      </h3>
                      <div className="mt-4 space-y-3">
                        {managerTeamLeaves.map((lv) => (
                          <div
                            key={lv.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-violet-100 bg-violet-50/30 p-4 sm:flex-row sm:items-center"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-900">
                                  {lv.employeeName}
                                </span>
                                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]">
                                  {lv.type} • {lv.days} day(s)
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                                    lv.status
                                  )}`}
                                >
                                  {lv.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600">
                                {lv.fromDate} → {lv.toDate} • "{lv.reason}"
                              </p>
                              {lv.managerComment && (
                                <p className="mt-1 text-xs font-medium text-slate-500">
                                  Note: {lv.managerComment}
                                </p>
                              )}
                            </div>

                            {lv.status === 'Pending Manager' && (
                              <div className="flex flex-col gap-2 sm:items-end">
                                <input
                                  type="text"
                                  placeholder="Optional comment..."
                                  value={reviewComments[lv.id] || ''}
                                  onChange={(e) =>
                                    setReviewComments((prev) => ({
                                      ...prev,
                                      [lv.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-[#6D28D9] focus:outline-none sm:w-52"
                                />
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => {
                                      managerDecideLeave(
                                        lv.id,
                                        'approve',
                                        reviewComments[lv.id]
                                      );
                                      showToast(
                                        `Approved ${lv.employeeName}'s leave — forwarded to HR!`
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      managerDecideLeave(
                                        lv.id,
                                        'reject',
                                        reviewComments[lv.id]
                                      );
                                      showToast(
                                        `Rejected ${lv.employeeName}'s leave.`
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                                  >
                                    <XCircle className="h-3.5 w-3.5" /> Reject
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* HR ADMIN DASHBOARD */}
                {role === 'hr' && (
                  <div className="space-y-6">
                    {/* 4 Live Calculated KPI Cards */}
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                      {[
                        {
                          label: 'Total Employees',
                          value: state.totalHeadcount,
                          sub: 'Across Sales, Ops & Finance',
                          icon: Users,
                          accent: 'bg-violet-50 text-[#6D28D9]',
                          tab: 'induction' as AppTab,
                        },
                        {
                          label: 'On Leave Today',
                          value: onLeaveTodayCount,
                          sub: `${
                            state.leaves.filter(
                              (l) => l.status === 'Pending HR'
                            ).length
                          } awaiting HR confirm`,
                          icon: CalendarCheck2,
                          accent: 'bg-amber-50 text-amber-700',
                          tab: 'leaves' as AppTab,
                        },
                        {
                          label: 'Pending Complaints',
                          value: pendingComplaintsCount,
                          sub: 'Includes anonymous reports',
                          icon: ShieldAlert,
                          accent: 'bg-rose-50 text-rose-700',
                          tab: 'grievances' as AppTab,
                        },
                        {
                          label: 'Trainings This Month',
                          value: state.trainings.length,
                          sub: 'Live attendance & scores',
                          icon: BookOpen,
                          accent: 'bg-emerald-50 text-emerald-700',
                          tab: 'training' as AppTab,
                        },
                      ].map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                          <button
                            key={kpi.label}
                            onClick={() => setActiveTab(kpi.tab)}
                            className="rounded-3xl border border-violet-100 bg-white p-5 text-left shadow-xs transition hover:border-[#6D28D9]/40 hover:shadow-md cursor-pointer"
                          >
                            <div
                              className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${kpi.accent}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="mt-4 font-display text-3xl font-extrabold tabular-nums text-slate-900">
                              {kpi.value}
                            </div>
                            <div className="text-sm font-bold text-slate-800">
                              {kpi.label}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {kpi.sub}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* HR Quick Triage Grid */}
                    <div className="grid gap-5 lg:grid-cols-2">
                      {/* Leaves Awaiting HR */}
                      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-base font-bold">
                            Leaves Awaiting HR Confirmation
                          </h3>
                          <button
                            onClick={() => setActiveTab('leaves')}
                            className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                          >
                            Salary Report →
                          </button>
                        </div>
                        <div className="mt-4 space-y-3">
                          {state.leaves.filter((l) => l.status === 'Pending HR')
                            .length === 0 ? (
                            <p className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
                              No leaves pending HR confirmation right now.
                            </p>
                          ) : (
                            state.leaves
                              .filter((l) => l.status === 'Pending HR')
                              .map((lv) => (
                                <div
                                  key={lv.id}
                                  className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-3.5"
                                >
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">
                                      {lv.employeeName} ({lv.days}d {lv.type})
                                    </p>
                                    <p className="text-xs text-slate-600">
                                      {lv.fromDate} → {lv.toDate} • Mgr:{' '}
                                      {lv.managerComment || 'Approved'}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      hrDecideLeave(lv.id, 'confirm');
                                      showToast(
                                        `Confirmed ${lv.employeeName}'s leave & deducted ${lv.days} day(s)!`
                                      );
                                    }}
                                    className="shrink-0 rounded-xl bg-[#6D28D9] px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-800 cursor-pointer"
                                  >
                                    Confirm & Deduct
                                  </button>
                                </div>
                              ))
                          )}
                        </div>
                      </div>

                      {/* Confidential Grievances Preview */}
                      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-base font-bold">
                            Active Grievances (HR-Only)
                          </h3>
                          <button
                            onClick={() => setActiveTab('grievances')}
                            className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                          >
                            Resolve All →
                          </button>
                        </div>
                        <div className="mt-4 space-y-3">
                          {state.grievances
                            .filter((g) => g.status !== 'Solved')
                            .map((g) => (
                              <div
                                key={g.id}
                                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                    {g.isAnonymous && (
                                      <Lock className="h-3.5 w-3.5 text-[#6D28D9]" />
                                    )}
                                    {g.isAnonymous
                                      ? 'Anonymous Employee'
                                      : g.employeeName}{' '}
                                    • {g.category}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClass(
                                      g.priority
                                    )}`}
                                  >
                                    {g.priority}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                                  {g.description}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= MODULE 1: LEAVE MANAGEMENT & SALARY REPORT ================= */}
            {state.activeTab === 'leaves' && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-slate-900">
                      Leave Management & Salary Report
                    </h2>
                    <p className="text-sm text-slate-500">
                      Flow: Employee submits → Manager approves → HR confirms &
                      auto-deducts balance.
                    </p>
                  </div>
                  {role === 'employee' && (
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-white px-4 py-2 text-xs font-bold text-[#6D28D9]">
                      <CalendarCheck2 className="h-4 w-4" />
                      {activeUser.name.split(' ')[0]}’s Balance:{' '}
                      {activeUser.leaveBalance} days
                    </div>
                  )}
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Employee 30-Sec Leave Form (Visible to Employee, or info banner for Mgr/HR) */}
                  {role === 'employee' ? (
                    <form
                      onSubmit={handleLeaveSubmit}
                      className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-5"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        30-Second Leave Request
                      </h3>
                      <p className="text-xs text-slate-500">
                        Past dates are blocked automatically.
                      </p>

                      {lowBalanceWarning && (
                        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>
                            Low leave balance warning: You have{' '}
                            <strong>{state.users.employee.leaveBalance}</strong>{' '}
                            day(s) remaining and requested{' '}
                            <strong>{requestedDays}</strong> day(s).
                          </span>
                        </div>
                      )}

                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Leave Type
                          </label>
                          <div className="mt-1.5 grid grid-cols-3 gap-2">
                            {(['Sick', 'Personal', 'Festival'] as LeaveType[]).map(
                              (t) => (
                                <button
                                  type="button"
                                  key={t}
                                  onClick={() => setLeaveType(t)}
                                  className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                                    leaveType === t
                                      ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                                  }`}
                                >
                                  {t}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              From Date
                            </label>
                            <input
                              type="date"
                              min={todayIso}
                              value={fromDate}
                              onChange={(e) => setFromDate(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              To Date
                            </label>
                            <input
                              type="date"
                              min={fromDate || todayIso}
                              value={toDate}
                              onChange={(e) => setToDate(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Reason ({requestedDays} day{requestedDays > 1 ? 's' : ''})
                          </label>
                          <textarea
                            rows={3}
                            value={leaveReason}
                            onChange={(e) => setLeaveReason(e.target.value)}
                            placeholder="Brief note for your Manager & HR..."
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                          />
                        </div>

                        {leaveError && (
                          <p className="text-xs font-semibold text-rose-600">
                            {leaveError}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#6D28D9] py-3 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800 cursor-pointer"
                        >
                          Submit Leave Request
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="rounded-3xl border border-violet-100 bg-violet-50/50 p-6 lg:col-span-4">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {role === 'manager'
                          ? 'Manager Approval Rules'
                          : 'HR Confirmation Rules'}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {role === 'manager'
                          ? `As ${activeUser.department} Manager, you review leaves submitted by your ${activeUser.department} team. Approved requests move directly to HR Admin for final payroll deduction.`
                          : 'Confirming a manager-approved leave automatically deducts the leave days from the employee’s live balance and updates the Month-End Salary Report below.'}
                      </p>
                      <div className="mt-5 space-y-2 text-xs font-semibold text-[#6D28D9]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" /> Real-time
                          notifications enabled
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" /> Zero duplicate
                          deductions
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Leave Requests List */}
                  <div
                    className={`rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs ${
                      role === 'employee' ? 'lg:col-span-7' : 'lg:col-span-8'
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {role === 'employee'
                        ? 'My Leave History'
                        : role === 'manager'
                        ? `${activeUser.department} Team Leave Requests`
                        : 'All Company Leave Requests'}
                    </h3>
                    <div className="mt-4 space-y-3">
                      {(role === 'employee'
                        ? employeeMyLeaves
                        : role === 'manager'
                        ? managerTeamLeaves
                        : state.leaves
                      ).map((lv) => (
                        <div
                          key={lv.id}
                          className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">
                                {lv.employeeName}
                              </span>
                              <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-semibold text-[#6D28D9]">
                                {lv.type} • {lv.days} day(s)
                              </span>
                            </div>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                                lv.status
                              )}`}
                            >
                              {lv.status}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-600">
                            <Calendar className="mr-1 inline h-3.5 w-3.5 text-slate-400" />
                            {lv.fromDate} → {lv.toDate} • {lv.reason}
                          </p>
                          {(lv.managerComment || lv.hrComment) && (
                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                              {lv.managerComment && (
                                <span className="rounded-lg bg-white px-2 py-1">
                                  Mgr: {lv.managerComment}
                                </span>
                              )}
                              {lv.hrComment && (
                                <span className="rounded-lg bg-white px-2 py-1">
                                  HR: {lv.hrComment}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Manager Actions */}
                          {role === 'manager' &&
                            lv.status === 'Pending Manager' && (
                              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3">
                                <input
                                  type="text"
                                  placeholder="Optional comment..."
                                  value={reviewComments[lv.id] || ''}
                                  onChange={(e) =>
                                    setReviewComments((p) => ({
                                      ...p,
                                      [lv.id]: e.target.value,
                                    }))
                                  }
                                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-[#6D28D9] focus:outline-none"
                                />
                                <button
                                  onClick={() => {
                                    managerDecideLeave(
                                      lv.id,
                                      'approve',
                                      reviewComments[lv.id]
                                    );
                                    showToast(
                                      `Approved ${lv.employeeName}'s leave!`
                                    );
                                  }}
                                  className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    managerDecideLeave(
                                      lv.id,
                                      'reject',
                                      reviewComments[lv.id]
                                    );
                                    showToast(`Rejected ${lv.employeeName}'s leave.`);
                                  }}
                                  className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            )}

                          {/* HR Actions */}
                          {role === 'hr' && lv.status === 'Pending HR' && (
                            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3">
                              <button
                                onClick={() => {
                                  hrDecideLeave(lv.id, 'confirm');
                                  showToast(
                                    `Confirmed & deducted ${lv.days} day(s) for ${lv.employeeName}!`
                                  );
                                }}
                                className="rounded-xl bg-[#6D28D9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-800 cursor-pointer"
                              >
                                Confirm & Deduct {lv.days}d
                              </button>
                              <button
                                onClick={() => {
                                  hrDecideLeave(lv.id, 'reject');
                                  showToast(`Declined ${lv.employeeName}'s leave.`);
                                }}
                                className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* HR-Only Month-End Salary Leave Report */}
                {role === 'hr' && (
                  <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-[#6D28D9]">
                          <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            Month-End Salary Leave Report
                          </h3>
                          <p className="text-xs text-slate-500">
                            Auto-calculated from HR-confirmed leaves for payroll
                            processing.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={exportSalaryCsv}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-bold text-[#6D28D9] transition hover:bg-violet-100 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        Export CSV
                      </button>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                            <th className="py-3 pr-4">Employee</th>
                            <th className="py-3 pr-4">Dept</th>
                            <th className="py-3 pr-4">Sick</th>
                            <th className="py-3 pr-4">Personal</th>
                            <th className="py-3 pr-4">Festival</th>
                            <th className="py-3 pr-4">Total Taken</th>
                            <th className="py-3 pr-4">Balance</th>
                            <th className="py-3">Payroll Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {salaryReportRows.map((row) => (
                            <tr key={row.id} className="hover:bg-violet-50/30">
                              <td className="py-3 pr-4 font-semibold text-slate-900">
                                {row.name}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-600">
                                {row.department}
                              </td>
                              <td className="py-3 pr-4 tabular-nums">
                                {row.sick}
                              </td>
                              <td className="py-3 pr-4 tabular-nums">
                                {row.personal}
                              </td>
                              <td className="py-3 pr-4 tabular-nums">
                                {row.festival}
                              </td>
                              <td className="py-3 pr-4 font-bold tabular-nums text-[#6D28D9]">
                                {row.totalTaken} d
                              </td>
                              <td className="py-3 pr-4 font-semibold tabular-nums">
                                {row.leaveBalance} d
                              </td>
                              <td className="py-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    row.lopDays > 0
                                      ? 'bg-rose-50 text-rose-700'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  {row.lopDays > 0
                                    ? `${row.lopDays}d Unpaid LOP`
                                    : 'Full Salary'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= MODULE 2: ANONYMOUS GRIEVANCES ================= */}
            {state.activeTab === 'grievances' && role !== 'manager' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Grievance & Anonymous Complaint System
                  </h2>
                  <p className="text-sm text-slate-500">
                    Routes exclusively to HR Admin. Completely hidden from
                    Managers to guarantee psychological safety.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Employee Submission Form */}
                  {role === 'employee' && (
                    <form
                      onSubmit={handleGrievanceSubmit}
                      className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-5"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        Report an Issue Safely
                      </h3>

                      <div className="mt-4 space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Category
                          </label>
                          <select
                            value={gCategory}
                            onChange={(e) =>
                              setGCategory(e.target.value as GrievanceCategory)
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
                          >
                            <option value="Salary Issue">Salary Issue</option>
                            <option value="Manager Behaviour">
                              Manager Behaviour
                            </option>
                            <option value="Workload">Workload</option>
                            <option value="Work Environment">
                              Work Environment
                            </option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Description
                          </label>
                          <textarea
                            rows={4}
                            required
                            value={gDescription}
                            onChange={(e) => setGDescription(e.target.value)}
                            placeholder="Describe what happened cleanly..."
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
                          />
                        </div>

                        {/* Anonymous Toggle */}
                        <div className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/70 p-3.5">
                          <div className="flex items-center gap-2.5">
                            <EyeOff className="h-4 w-4 text-[#6D28D9]" />
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                Keep My Name Hidden (Anonymous)
                              </p>
                              <p className="text-[11px] text-slate-500">
                                HR sees "Anonymous Employee" only
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setGAnonymous((v) => !v)}
                            className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                              gAnonymous ? 'bg-[#6D28D9]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition ${
                                gAnonymous ? 'translate-x-5.5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>

                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#6D28D9] py-3 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800 cursor-pointer"
                        >
                          Submit Confidentially to HR
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Grievance Tracker / HR Console */}
                  <div
                    className={`rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs ${
                      role === 'employee' ? 'lg:col-span-7' : 'lg:col-span-12'
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {role === 'hr'
                        ? 'HR Confidential Grievance Inbox'
                        : 'My Submitted Grievances & HR Updates'}
                    </h3>
                    <div className="mt-4 space-y-4">
                      {(role === 'hr'
                        ? state.grievances
                        : employeeMyGrievances
                      ).map((g) => {
                        const draft = gDrafts[g.id] || {
                          priority: g.priority,
                          actionTaken: g.actionTaken,
                          status: g.status,
                        };
                        return (
                          <div
                            key={g.id}
                            className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                  {g.isAnonymous ? (
                                    <>
                                      <Lock className="h-3.5 w-3.5 text-[#6D28D9]" />
                                      Anonymous Employee
                                    </>
                                  ) : (
                                    g.employeeName
                                  )}
                                </span>
                                <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]">
                                  {g.category}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                                    g.priority
                                  )}`}
                                >
                                  {g.priority} Priority
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                                    g.status
                                  )}`}
                                >
                                  {g.status}
                                </span>
                              </div>
                            </div>

                            <p className="mt-2 text-sm text-slate-700">
                              {g.description}
                            </p>

                            {role === 'employee' && g.actionTaken && (
                              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800">
                                <strong>HR Action Taken:</strong>{' '}
                                {g.actionTaken}
                              </div>
                            )}

                            {/* HR Controls */}
                            {role === 'hr' && (
                              <div className="mt-4 grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-12">
                                <div className="sm:col-span-3">
                                  <label className="block text-[11px] font-bold text-slate-500">
                                    Priority
                                  </label>
                                  <select
                                    value={draft.priority}
                                    onChange={(e) =>
                                      setGDrafts((p) => ({
                                        ...p,
                                        [g.id]: {
                                          ...draft,
                                          priority: e.target
                                            .value as GrievancePriority,
                                        },
                                      }))
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                                  >
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                  </select>
                                </div>
                                <div className="sm:col-span-6">
                                  <label className="block text-[11px] font-bold text-slate-500">
                                    Action Taken
                                  </label>
                                  <input
                                    type="text"
                                    value={draft.actionTaken}
                                    onChange={(e) =>
                                      setGDrafts((p) => ({
                                        ...p,
                                        [g.id]: {
                                          ...draft,
                                          actionTaken: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="Describe resolution step..."
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div className="flex items-end gap-2 sm:col-span-3">
                                  <button
                                    onClick={() => {
                                      updateGrievanceByHR(g.id, {
                                        ...draft,
                                        status: 'Solved',
                                      });
                                      showToast(
                                        'Grievance marked Solved & employee notified!'
                                      );
                                    }}
                                    className="w-full rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                  >
                                    Mark Solved
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= MODULE 3: INDUCTION / NEW JOINER ONBOARDING ================= */}
            {state.activeTab === 'induction' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    New Joiner Induction Checklist
                  </h2>
                  <p className="text-sm text-slate-500">
                    5 standardized Day-1 onboarding steps tracked live by HR and
                    employees.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Add New Joiner Form (HR only) */}
                  {role === 'hr' && (
                    <form
                      onSubmit={handleAddJoiner}
                      className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-4"
                    >
                      <div className="flex items-center gap-2">
                        <UserPlus className="h-5 w-5 text-[#6D28D9]" />
                        <h3 className="font-display text-lg font-bold">
                          Add New Employee
                        </h3>
                      </div>
                      <div className="mt-4 space-y-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={joinerName}
                            onChange={(e) => setJoinerName(e.target.value)}
                            placeholder="e.g., Arjun Verma"
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Role / Post
                          </label>
                          <input
                            type="text"
                            required
                            value={joinerPost}
                            onChange={(e) => setJoinerPost(e.target.value)}
                            placeholder="e.g., Field Associate"
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Department
                            </label>
                            <input
                              type="text"
                              value={joinerDept}
                              onChange={(e) => setJoinerDept(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Joining Date
                            </label>
                            <input
                              type="date"
                              value={joinerDate}
                              onChange={(e) => setJoinerDate(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#6D28D9] py-2.5 text-sm font-bold text-white hover:bg-violet-800 cursor-pointer"
                        >
                          Generate 5-Step Checklist
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Active Joiners & Interactive Checkboxes */}
                  <div
                    className={`space-y-4 ${
                      role === 'hr' ? 'lg:col-span-8' : 'lg:col-span-12'
                    }`}
                  >
                    {state.joiners.map((joiner) => {
                      const done = joiner.steps.filter(
                        (s) => s.completed
                      ).length;
                      const pct = Math.round(
                        (done / joiner.steps.length) * 100
                      );
                      return (
                        <div
                          key={joiner.id}
                          className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-display text-lg font-bold text-slate-900">
                                {joiner.name}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {joiner.post} • {joiner.department} • Joined{' '}
                                {joiner.joiningDate}
                              </p>
                            </div>
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-[#6D28D9]">
                              {done}/{joiner.steps.length} Completed ({pct}%)
                            </span>
                          </div>

                          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-violet-100">
                            <motion.div
                              initial={false}
                              animate={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-[#6D28D9]"
                            />
                          </div>

                          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {joiner.steps.map((step, idx) => (
                              <button
                                key={step.id}
                                onClick={() =>
                                  toggleInductionStep(joiner.id, step.id)
                                }
                                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                                  step.completed
                                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-violet-300'
                                }`}
                              >
                                <div
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                    step.completed
                                      ? 'border-emerald-600 bg-emerald-600 text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {step.completed && (
                                    <Check className="h-3.5 w-3.5" />
                                  )}
                                </div>
                                <span className="text-xs font-semibold">
                                  {idx + 1}. {step.label}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ================= MODULE 4: TRAINING MANAGEMENT ================= */}
            {state.activeTab === 'training' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Training Management & Feedback
                  </h2>
                  <p className="text-sm text-slate-500">
                    1-tap attendance confirmation, 3-question feedback, and live
                    HR training reports.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* HR Schedule Training Form */}
                  {role === 'hr' && (
                    <form
                      onSubmit={handleScheduleTraining}
                      className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-4"
                    >
                      <div className="flex items-center gap-2">
                        <Plus className="h-5 w-5 text-[#6D28D9]" />
                        <h3 className="font-display text-lg font-bold">
                          Schedule Training
                        </h3>
                      </div>
                      <div className="mt-4 space-y-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Session Title
                          </label>
                          <input
                            type="text"
                            required
                            value={trTitle}
                            onChange={(e) => setTrTitle(e.target.value)}
                            placeholder="e.g., POSH & Inclusion"
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Trainer Name
                          </label>
                          <input
                            type="text"
                            required
                            value={trTrainer}
                            onChange={(e) => setTrTrainer(e.target.value)}
                            placeholder="e.g., Meera Joshi"
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Date
                            </label>
                            <input
                              type="date"
                              value={trDate}
                              onChange={(e) => setTrDate(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Department
                            </label>
                            <input
                              type="text"
                              value={trDept}
                              onChange={(e) => setTrDept(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#6D28D9] py-2.5 text-sm font-bold text-white hover:bg-violet-800 cursor-pointer"
                        >
                          Publish Training Session
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Training Sessions List */}
                  <div
                    className={`space-y-4 ${
                      role === 'hr' ? 'lg:col-span-8' : 'lg:col-span-12'
                    }`}
                  >
                    {state.trainings.map((tr) => {
                      const confirmed = tr.confirmedEmployeeIds.includes(
                        activeUser.id
                      );
                      const avgScore =
                        tr.feedbacks.length > 0
                          ? (
                              tr.feedbacks.reduce((a, b) => a + b.score, 0) /
                              tr.feedbacks.length
                            ).toFixed(1)
                          : 'N/A';
                      const alreadySubmittedFb = tr.feedbacks.some(
                        (f) => f.employeeId === state.users.employee.id
                      );

                      return (
                        <div
                          key={tr.id}
                          className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-[#6D28D9]">
                                {tr.department}
                              </span>
                              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                                {tr.title}
                              </h3>
                              <p className="text-xs text-slate-500">
                                Date: {tr.date} • Trainer: {tr.trainer}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                                {tr.confirmedEmployeeIds.length} Confirmed
                              </span>
                              {role !== 'hr' && (
                                <button
                                  onClick={() => {
                                    toggleTrainingAttendance(tr.id);
                                    showToast(
                                      confirmed
                                        ? `Removed attendance for ${tr.title}`
                                        : `Confirmed attendance for ${tr.title}!`
                                    );
                                  }}
                                  className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                                    confirmed
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-[#6D28D9] text-white hover:bg-violet-800'
                                  }`}
                                >
                                  {confirmed
                                    ? '✓ Attendance Confirmed'
                                    : 'Confirm Attendance'}
                                </button>
                              )}
                              {role === 'employee' && !alreadySubmittedFb && (
                                <button
                                  onClick={() =>
                                    setFeedbackOpenId(
                                      feedbackOpenId === tr.id ? null : tr.id
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-[#6D28D9] cursor-pointer"
                                >
                                  <MessageSquarePlus className="h-3.5 w-3.5" />
                                  Give Feedback
                                </button>
                              )}
                            </div>
                          </div>

                          {/* 3-Question Feedback Form */}
                          {role === 'employee' && feedbackOpenId === tr.id && (
                            <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/60 p-4">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                                3-Question Training Feedback
                              </h4>
                              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700">
                                    1. Was it useful?
                                  </label>
                                  <select
                                    value={fbUseful}
                                    onChange={(e) =>
                                      setFbUseful(
                                        e.target.value as
                                          | 'Yes'
                                          | 'Somewhat'
                                          | 'No'
                                      )
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                                  >
                                    <option value="Yes">Yes</option>
                                    <option value="Somewhat">Somewhat</option>
                                    <option value="No">No</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700">
                                    2. Did you understand?
                                  </label>
                                  <select
                                    value={fbUnderstood}
                                    onChange={(e) =>
                                      setFbUnderstood(
                                        e.target.value as
                                          | 'Yes'
                                          | 'Mostly'
                                          | 'No'
                                      )
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                                  >
                                    <option value="Yes">Yes</option>
                                    <option value="Mostly">Mostly</option>
                                    <option value="No">No</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700">
                                    3. What topic do you need next?
                                  </label>
                                  <input
                                    type="text"
                                    value={fbNextTopic}
                                    onChange={(e) =>
                                      setFbNextTopic(e.target.value)
                                    }
                                    placeholder="e.g., Budgeting basics"
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                                  />
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  submitTrainingFeedback(tr.id, {
                                    useful: fbUseful,
                                    understood: fbUnderstood,
                                    nextTopic: fbNextTopic,
                                  });
                                  setFeedbackOpenId(null);
                                  setFbNextTopic('');
                                  showToast(
                                    'Training feedback submitted to HR Report!'
                                  );
                                }}
                                className="mt-3 rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                              >
                                Submit Feedback
                              </button>
                            </div>
                          )}

                          {/* HR Live Training Report */}
                          {role === 'hr' && (
                            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-bold text-slate-800">
                                  Live HR Training Report
                                </span>
                                <span className="font-bold text-[#6D28D9]">
                                  Avg Feedback Score: {avgScore}{' '}
                                  {avgScore !== 'N/A' ? '/ 5.0' : ''} (
                                  {tr.feedbacks.length} responses)
                                </span>
                              </div>
                              {tr.feedbacks.length > 0 && (
                                <div className="mt-2.5 space-y-1.5">
                                  {tr.feedbacks.map((fb) => (
                                    <div
                                      key={fb.id}
                                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs text-slate-600"
                                    >
                                      <span>
                                        <strong>{fb.employeeName}:</strong>{' '}
                                        Useful: {fb.useful} • Understood:{' '}
                                        {fb.understood} • Next: "{fb.nextTopic}"
                                      </span>
                                      <span className="font-bold text-emerald-700">
                                        {fb.score}/5
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ================= MODULE 5: EMPLOYEE ENGAGEMENT & CULTURE ================= */}
            {state.activeTab === 'engagement' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Employee Engagement & Culture
                  </h2>
                  <p className="text-sm text-slate-500">
                    Peer recognition, birthday celebrations, and live department
                    health pulse.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Employee of the Month */}
                  <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Award className="h-5 w-5 text-[#6D28D9]" />
                        <h3 className="font-display text-lg font-bold">
                          Employee of the Month
                        </h3>
                      </div>
                      {eomLeader && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                          <Crown className="h-3.5 w-3.5 text-amber-500" />
                          Leader: {eomLeader.name} ({eomLeader.votes} votes)
                        </span>
                      )}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {state.nominees.map((nom) => {
                        const isVoted = state.votedNomineeId === nom.id;
                        const hasVotedAny = Boolean(state.votedNomineeId);
                        return (
                          <div
                            key={nom.id}
                            className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                              isVoted
                                ? 'border-[#6D28D9] bg-violet-50/70'
                                : 'border-slate-100 bg-slate-50/70'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D28D9] text-xs font-bold text-white">
                                    {nom.avatarInitials}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">
                                      {nom.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      {nom.role} • {nom.department}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-display text-base font-extrabold tabular-nums text-[#6D28D9]">
                                  {nom.votes}
                                </span>
                              </div>
                              <p className="mt-2.5 text-xs text-slate-600">
                                {nom.reason}
                              </p>
                            </div>

                            <button
                              disabled={hasVotedAny}
                              onClick={() => {
                                const ok = voteForNominee(nom.id);
                                if (ok) showToast(`Voted for ${nom.name}!`);
                              }}
                              className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                                isVoted
                                  ? 'bg-[#6D28D9] text-white'
                                  : hasVotedAny
                                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                                  : 'bg-white text-[#6D28D9] border border-violet-200 hover:bg-[#6D28D9] hover:text-white cursor-pointer'
                              }`}
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                              {isVoted
                                ? 'Your Vote Cast'
                                : hasVotedAny
                                ? '1 Vote Limit Used'
                                : 'Vote Colleague'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Birthday Board */}
                  <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-5">
                    <div className="flex items-center gap-2">
                      <Cake className="h-5 w-5 text-[#6D28D9]" />
                      <h3 className="font-display text-lg font-bold">
                        Monthly Birthday Board
                      </h3>
                    </div>
                    <div className="mt-4 space-y-3">
                      {state.birthdays.map((b) => {
                        const wished = state.wishedBirthdayIds.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {b.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {b.department} • {b.dateLabel}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                if (!wished) {
                                  sendBirthdayWish(b.id);
                                  showToast(`Sent birthday wishes to ${b.name}!`);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                                wished
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-[#6D28D9] text-white hover:bg-violet-800 cursor-pointer'
                              }`}
                            >
                              <Send className="h-3.5 w-3.5" />
                              {wished ? 'Wished' : 'Send Wishes'} ({b.wishesCount})
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 5-Question Pulse Survey & HR Department Health Scores */}
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Pulse Survey Form (Employee) */}
                  <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-7">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      5-Question Quick Pulse Survey
                    </h3>
                    <p className="text-xs text-slate-500">
                      Rate 1 (Low) to 5 (Great) — feeds live into HR Department
                      Health Scores.
                    </p>
                    <div className="mt-4 space-y-3.5">
                      {PULSE_QUESTIONS.map((q, idx) => (
                        <div
                          key={q}
                          className="flex flex-col justify-between gap-2 rounded-2xl bg-slate-50/80 p-3.5 sm:flex-row sm:items-center"
                        >
                          <span className="text-xs font-semibold text-slate-800">
                            {idx + 1}. {q}
                          </span>
                          <div className="flex shrink-0 gap-1.5">
                            {[1, 2, 3, 4, 5].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() =>
                                  setPulseScores((prev) =>
                                    prev.map((v, i) => (i === idx ? num : v))
                                  )
                                }
                                className={`h-8 w-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  pulseScores[idx] === num
                                    ? 'bg-[#6D28D9] text-white shadow-xs'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-300'
                                }`}
                              >
                                {num}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          submitPulseSurvey(pulseScores);
                          setPulseSubmittedMsg(true);
                          showToast(
                            'Pulse survey recorded — Sales Health Score updated!'
                          );
                        }}
                        className="rounded-xl bg-[#6D28D9] px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800 cursor-pointer"
                      >
                        {pulseSubmittedMsg
                          ? 'Update My Pulse Scores'
                          : 'Submit Pulse Survey'}
                      </button>
                    </div>
                  </div>

                  {/* Department Health Scores (Visible to HR & all for transparency) */}
                  <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-xs lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        Department Health Scores
                      </h3>
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-[#6D28D9]">
                        Live HR Index
                      </span>
                    </div>
                    <div className="mt-4 space-y-4">
                      {deptHealthScores.map((d) => (
                        <div key={d.dept}>
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-800">
                              {d.dept} ({d.responses} responses)
                            </span>
                            <span className="text-[#6D28D9]">
                              {d.score} / 5.0 ({d.percent}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-violet-100">
                            <div
                              className="h-full rounded-full bg-[#6D28D9] transition-all"
                              style={{ width: `${d.percent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Sticky Bottom Tab Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-violet-100 bg-white/95 backdrop-blur-md md:hidden">
        <div
          className={`grid ${
            navTabs.length === 5 ? 'grid-cols-5' : 'grid-cols-6'
          }`}
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = state.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-bold transition ${
                  isActive ? 'text-[#6D28D9]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Action Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xl md:bottom-6"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
