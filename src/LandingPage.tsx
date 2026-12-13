import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BellRing,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  HeartHandshake,
  KeyRound,
  Lock,
  LogIn,
  Menu,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { RegistrationDepartment, useHRStore } from './store';

const AnimatedCounter: React.FC<{ target: number; suffix?: string }> = ({
  target,
  suffix = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 700;
    const stepTime = 20;
    const steps = Math.max(1, Math.floor(duration / stepTime));
    const increment = target / steps;
    const timer = window.setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        window.clearInterval(timer);
      } else {
        setCount(Math.round(start));
      }
    }, stepTime);
    return () => window.clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
};

export const LandingPage: React.FC = () => {
  const { state, registerAccount, signInWithOtp, signInAdmin, resetDemoData } =
    useHRStore();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'register' | 'admin'>(
    'signin'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'leaves' | 'grievance' | 'pulse'>(
    'leaves'
  );
  const [resetToast, setResetToast] = useState(false);

  // Sign-In state (strictly blank defaults, generic placeholders)
  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPin, setSignInPin] = useState('');
  const [signInError, setSignInError] = useState('');

  // Create Account state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDept, setRegDept] = useState<RegistrationDepartment>('Sales');
  const [regRole, setRegRole] = useState<'employee' | 'manager'>('employee');
  const [regError, setRegError] = useState('');

  // Admin Login state (strictly blank defaults, zero hints)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  const openAuthModal = (tab: 'signin' | 'register' | 'admin' = 'signin') => {
    setAuthTab(tab);
    setSignInError('');
    setRegError('');
    setAdminError('');
    setAuthOpen(true);
  };

  const pendingLeaves = state.leaves.filter(
    (l) => l.status === 'Pending Manager' || l.status === 'Pending HR'
  ).length;
  const openGrievances = state.grievances.filter(
    (g) => g.status !== 'Solved'
  ).length;
  const priyaJoiner = state.joiners[0];
  const inductionDone = priyaJoiner
    ? priyaJoiner.steps.filter((s) => s.completed).length
    : 0;
  const inductionTotal = priyaJoiner ? priyaJoiner.steps.length : 5;

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');
    const res = signInWithOtp({
      identifier: signInIdentifier,
      pin: signInPin,
    });
    if (!res.ok) {
      setSignInError(res.error || 'Unable to sign in.');
      return;
    }
    setAuthOpen(false);
    setSignInPin('');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    const res = registerAccount({
      name: regName,
      email: regEmail,
      phone: regPhone,
      department: regDept,
      role: regRole,
    });
    if (!res.ok) {
      setRegError(res.error || 'Please check your details.');
      return;
    }
    setAuthOpen(false);
    setRegName('');
    setRegEmail('');
    setRegPhone('');
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    const res = signInAdmin({
      email: adminEmail,
      password: adminPassword,
    });
    if (!res.ok) {
      setAdminError(res.error || 'Invalid admin credentials');
      return;
    }
    setAuthOpen(false);
    setAdminEmail('');
    setAdminPassword('');
  };

  const handleReset = () => {
    resetDemoData();
    setResetToast(true);
    setTimeout(() => setResetToast(false), 2600);
  };

  const workflowSteps = [
    {
      step: '01',
      title: 'Login',
      desc: 'Quick registration & PIN access for Employees, Managers & HR.',
      icon: LogIn,
    },
    {
      step: '02',
      title: 'Input',
      desc: '30-second mobile forms replace messy WhatsApp messages & paper slips.',
      icon: Smartphone,
    },
    {
      step: '03',
      title: 'Notification',
      desc: 'Instant smart routing ensures zero lost approvals or buried complaints.',
      icon: BellRing,
    },
    {
      step: '04',
      title: 'Action',
      desc: '2-button Manager & HR review with automatic leave balance deduction.',
      icon: Zap,
    },
    {
      step: '05',
      title: 'Outcome',
      desc: 'Live KPI dashboard, induction tracking & month-end salary reports.',
      icon: FileSpreadsheet,
    },
  ];

  const bentoModules = [
    {
      id: 'leaves',
      title: 'Leave Management & Payroll',
      subtitle:
        '30-sec leave requests with past-date guards, Manager → HR 2-step sign-off, auto-deduction, and month-end salary report.',
      statValue: state.leaves.length,
      statSuffix: ' active',
      statLabel: 'Tracked requests & live payroll table',
      icon: CalendarCheck2,
      span: 'md:col-span-2',
      highlight: true,
    },
    {
      id: 'grievances',
      title: 'Anonymous Grievances',
      subtitle:
        'Safe whistleblowing toggle masks employee identity from everyone & routes straight to HR Admin—never Managers.',
      statValue: 100,
      statSuffix: '%',
      statLabel: 'Manager-isolated privacy guarantee',
      icon: ShieldAlert,
      span: 'md:col-span-1',
    },
    {
      id: 'induction',
      title: 'New Joiner Induction',
      subtitle:
        'Auto-generates the 5-step Day-1 checklist (ID, Rules, Team Intro, Work, Email) with live completion progress.',
      statValue: Math.round((inductionDone / Math.max(1, inductionTotal)) * 100),
      statSuffix: '%',
      statLabel: `${priyaJoiner?.name || 'New joiner'} onboarding progress`,
      icon: ClipboardCheck,
      span: 'md:col-span-1',
    },
    {
      id: 'training',
      title: 'Training Tracker & Feedback',
      subtitle:
        'Schedule workshops, collect 1-tap attendance confirmations, and capture 3-question feedback scores automatically.',
      statValue: state.trainings.length,
      statSuffix: ' sessions',
      statLabel: 'Scheduled this month',
      icon: BookOpen,
      span: 'md:col-span-1',
    },
    {
      id: 'engagement',
      title: 'Culture & Pulse Engagement',
      subtitle:
        'Employee-of-the-Month voting, Birthday wish board, and 5-question Pulse Surveys aggregated by department.',
      statValue: state.nominees.reduce((acc, n) => acc + n.votes, 0),
      statSuffix: ' votes',
      statLabel: 'Live recognition & team health pulse',
      icon: HeartHandshake,
      span: 'md:col-span-1',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-violet-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D28D9] text-white shadow-sm shadow-violet-300 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Smart HR <span className="text-[#6D28D9]">Assistant</span>
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Mini-HRMS for SMBs & NGOs
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="transition hover:text-[#6D28D9]">
              How It Works
            </a>
            <a href="#modules" className="transition hover:text-[#6D28D9]">
              5 Modules
            </a>
            <a href="#live-demo" className="transition hover:text-[#6D28D9]">
              Get Started
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => openAuthModal('signin')}
              className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-[#6D28D9] transition hover:border-[#6D28D9] hover:bg-violet-50 cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => openAuthModal('register')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800 cursor-pointer"
            >
              Sign In / Register
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-violet-100 bg-white md:hidden"
            >
              <div className="flex flex-col gap-3 px-4 py-4">
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-slate-700"
                >
                  How It Works
                </a>
                <a
                  href="#modules"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-slate-700"
                >
                  5 Modules
                </a>
                <a
                  href="#live-demo"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-slate-700"
                >
                  Get Started
                </a>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('signin');
                    }}
                    className="rounded-xl border border-violet-200 py-2.5 text-sm font-semibold text-[#6D28D9]"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('register');
                    }}
                    className="rounded-xl bg-[#6D28D9] py-2.5 text-sm font-semibold text-white"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-violet-50/70 via-white to-white pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-violet-200/35 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9] shadow-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#6D28D9]" />
              Built for 20–50 Person Businesses & NGOs
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
              Replace WhatsApp & Paper HR{' '}
              <span className="bg-gradient-to-r from-[#6D28D9] to-violet-500 bg-clip-text text-transparent">
                in 30 Seconds
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              One mobile-first workspace for leave approvals, anonymous employee
              grievances, Day-1 inductions, training feedback, and team pulse —
              zero spreadsheets, zero lost messages.
            </p>

            {/* Primary Auth CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#6D28D9] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                Sign In / Register
              </motion.button>

              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openAuthModal('signin')}
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-white px-6 py-3.5 text-sm font-bold text-[#6D28D9] shadow-xs transition hover:border-[#6D28D9] hover:bg-violet-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                Employee & Manager Sign In
              </motion.button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                12 paid leaves credited on registration
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-[#6D28D9]" />
                Role-scoped access & HR-only grievances
              </span>
            </div>
          </motion.div>

          {/* Floating Interactive Live-Metrics Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-3xl border border-violet-100 bg-white p-5 shadow-2xl shadow-violet-200/50 sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
                    Live Workspace Pulse
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Org Snapshot ({state.totalHeadcount} Staff)
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Synced
                </span>
              </div>

              {/* Interactive Mini Tabs */}
              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-violet-50/80 p-1 text-xs font-semibold">
                <button
                  onClick={() => setPreviewTab('leaves')}
                  className={`rounded-lg py-1.5 transition cursor-pointer ${
                    previewTab === 'leaves'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Leaves ({pendingLeaves})
                </button>
                <button
                  onClick={() => setPreviewTab('grievance')}
                  className={`rounded-lg py-1.5 transition cursor-pointer ${
                    previewTab === 'grievance'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Grievances ({openGrievances})
                </button>
                <button
                  onClick={() => setPreviewTab('pulse')}
                  className={`rounded-lg py-1.5 transition cursor-pointer ${
                    previewTab === 'pulse'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Onboarding
                </button>
              </div>

              <div className="mt-4 min-h-[168px]">
                {previewTab === 'leaves' && (
                  <div className="space-y-2.5">
                    {state.leaves.slice(0, 2).map((lv) => (
                      <div
                        key={lv.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {lv.employeeName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {lv.type} • {lv.days} day(s) • {lv.fromDate}
                          </p>
                        </div>
                        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold text-[#6D28D9]">
                          {lv.status}
                        </span>
                      </div>
                    ))}
                    <button
                      onClick={() => openAuthModal('signin')}
                      className="mt-1 flex w-full items-center justify-center gap-1 rounded-xl bg-violet-50 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-violet-100 cursor-pointer"
                    >
                      Sign In to Manage Leaves{' '}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {previewTab === 'grievance' && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6D28D9]">
                          <Lock className="h-3.5 w-3.5" /> Anonymous Employee
                        </span>
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          Protected
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-700">
                        Confidential reports mask employee identity and route
                        exclusively to HR Admin.
                      </p>
                    </div>
                    <button
                      onClick={() => openAuthModal('register')}
                      className="flex w-full items-center justify-center gap-1 rounded-xl bg-violet-50 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-violet-100 cursor-pointer"
                    >
                      Create Account to Access{' '}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {previewTab === 'pulse' && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                      <div className="flex items-center justify-between text-sm font-semibold">
                        <span>{priyaJoiner?.name || 'New Joiner'}</span>
                        <span className="text-[#6D28D9]">
                          {inductionDone}/{inductionTotal} Steps
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-violet-100">
                        <div
                          className="h-full rounded-full bg-[#6D28D9] transition-all"
                          style={{
                            width: `${
                              (inductionDone / Math.max(1, inductionTotal)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        5-step Day-1 onboarding checklist synced in real time
                      </p>
                    </div>
                    <button
                      onClick={() => openAuthModal('register')}
                      className="flex w-full items-center justify-center gap-1 rounded-xl bg-violet-50 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-violet-100 cursor-pointer"
                    >
                      Sign In / Register <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Scroll-Triggered 5-Step Master Workflow */}
      <section
        id="how-it-works"
        className="border-t border-slate-100 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
              5-Step Master Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From Employee Tap to Payroll Report
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every action syncs in real time across Employee, Manager, and HR
              Admin views — no chasing people on chat.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {workflowSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="group relative rounded-2xl border border-violet-100 bg-white p-5 shadow-xs transition hover:border-[#6D28D9]/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-[#6D28D9] transition group-hover:bg-[#6D28D9] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-xs font-bold text-violet-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scroll-Animated 5-Module Bento Grid */}
      <section id="modules" className="bg-violet-50/45 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
                Complete Mini-HRMS Suite
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                5 Modules Built for Lean Teams
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-600">
              Register an Employee or Manager account in seconds to access the
              full interactive workspace.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {bentoModules.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  whileHover={{ y: -6 }}
                  onClick={() => openAuthModal('register')}
                  className={`${mod.span} flex cursor-pointer flex-col justify-between rounded-3xl border p-6 transition shadow-xs hover:shadow-xl ${
                    mod.highlight
                      ? 'border-[#6D28D9] bg-gradient-to-br from-[#6D28D9] to-violet-800 text-white shadow-violet-200'
                      : 'border-violet-100 bg-white text-slate-900 hover:border-violet-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                          mod.highlight
                            ? 'bg-white/15 text-white'
                            : 'bg-violet-50 text-[#6D28D9]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          mod.highlight
                            ? 'bg-white/15 text-violet-100'
                            : 'bg-violet-50 text-[#6D28D9]'
                        }`}
                      >
                        Get Access <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold">
                      {mod.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        mod.highlight ? 'text-violet-100' : 'text-slate-600'
                      }`}
                    >
                      {mod.subtitle}
                    </p>
                  </div>

                  <div
                    className={`mt-6 border-t pt-4 ${
                      mod.highlight ? 'border-white/15' : 'border-slate-100'
                    }`}
                  >
                    <div className="font-display text-2xl font-extrabold">
                      <AnimatedCounter
                        target={mod.statValue}
                        suffix={mod.statSuffix}
                      />
                    </div>
                    <div
                      className={`text-xs ${
                        mod.highlight ? 'text-violet-200' : 'text-slate-500'
                      }`}
                    >
                      {mod.statLabel}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Get Started CTA */}
      <section id="live-demo" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="rounded-3xl bg-[#6D28D9] p-8 text-center text-white shadow-xl shadow-violet-200 sm:p-12"
          >
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-violet-100">
              <Award className="h-3.5 w-3.5" /> Role-Based & Persistent
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
              Start Your Team Workspace in 30 Seconds
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-violet-100 sm:text-base">
              Register as an Employee or Manager with 12 starting leaves, or sign
              in to your existing account to manage requests and team culture.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => openAuthModal('register')}
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#6D28D9] shadow-sm transition hover:bg-violet-50 cursor-pointer"
              >
                Create Account
              </button>
              <button
                onClick={() => openAuthModal('signin')}
                className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20 cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-slate-50/60 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6D28D9] text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-sm font-bold text-slate-900">
                Smart HR Assistant
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Mini-HRMS for small businesses & NGOs (20–50 staff).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <button
              onClick={() => openAuthModal('signin')}
              className="text-slate-600 hover:text-[#6D28D9] cursor-pointer"
            >
              Sign In
            </button>
            <span className="text-slate-300">•</span>
            <button
              onClick={() => openAuthModal('register')}
              className="text-slate-600 hover:text-[#6D28D9] cursor-pointer"
            >
              Register Account
            </button>
            <button
              onClick={handleReset}
              className="ml-2 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:border-rose-300 hover:text-rose-600 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Workspace Data
            </button>
          </div>
        </div>

        <AnimatePresence>
          {resetToast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-lg"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Workspace data reset cleanly
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>

      {/* Interactive Sign-In / Create Account / Private Admin Login Modal */}
      <AnimatePresence>
        {authOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            onClick={() => setAuthOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-violet-100 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {authTab === 'register'
                      ? 'Create Your Account'
                      : authTab === 'admin'
                      ? 'Admin Sign In'
                      : 'Sign In to Smart HR'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {authTab === 'register'
                      ? 'Join as Employee or Manager with 12 starting leaves'
                      : authTab === 'admin'
                      ? 'Restricted HR Command Center access'
                      : 'Use your registered email or mobile and 4-digit PIN'}
                  </p>
                </div>
                <button
                  onClick={() => setAuthOpen(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* 3 Auth Tabs */}
              <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-violet-50 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signin');
                    setSignInError('');
                  }}
                  className={`rounded-lg py-2 transition cursor-pointer ${
                    authTab === 'signin'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setRegError('');
                  }}
                  className={`rounded-lg py-2 transition cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('admin');
                    setAdminError('');
                  }}
                  className={`rounded-lg py-2 transition cursor-pointer ${
                    authTab === 'admin'
                      ? 'bg-white text-[#6D28D9] shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  Admin Login
                </button>
              </div>

              {/* TAB 1: SIGN IN */}
              {authTab === 'signin' && (
                <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email or Mobile Number
                    </label>
                    <input
                      type="text"
                      required
                      value={signInIdentifier}
                      onChange={(e) => setSignInIdentifier(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      4-Digit PIN / OTP
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      value={signInPin}
                      onChange={(e) =>
                        setSignInPin(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="••••"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm tracking-[0.35em] focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  {signInError && (
                    <p className="text-xs font-semibold text-rose-600">
                      {signInError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#6D28D9] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-800 cursor-pointer"
                  >
                    Sign In
                  </button>
                  <p className="text-center text-xs text-slate-500">
                    New team member?{' '}
                    <button
                      type="button"
                      onClick={() => setAuthTab('register')}
                      className="font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </p>
                </form>
              )}

              {/* TAB 2: CREATE ACCOUNT */}
              {authTab === 'register' && (
                <form
                  onSubmit={handleRegisterSubmit}
                  className="mt-5 space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="10-digit mobile"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Department
                      </label>
                      <select
                        value={regDept}
                        onChange={(e) =>
                          setRegDept(e.target.value as RegistrationDepartment)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                      >
                        <option value="Sales">Sales</option>
                        <option value="Operations">Operations</option>
                        <option value="Field">Field</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Role
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(['employee', 'manager'] as const).map((r) => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => setRegRole(r)}
                          className={`rounded-xl border py-2 text-xs font-bold capitalize transition cursor-pointer ${
                            regRole === r
                              ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                  {regError && (
                    <p className="text-xs font-semibold text-rose-600">
                      {regError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#6D28D9] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-800 cursor-pointer"
                  >
                    Create Account & Enter Dashboard
                  </button>
                </form>
              )}

              {/* TAB 3: PRIVATE ADMIN LOGIN (STRICT ZERO-EXPOSURE) */}
              {authTab === 'admin' && (
                <form
                  onSubmit={handleAdminSubmit}
                  autoComplete="off"
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="Enter admin email"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="off"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Enter password"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                  {adminError && (
                    <p className="text-xs font-semibold text-rose-600">
                      {adminError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#6D28D9] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-800 cursor-pointer"
                  >
                    Sign In to Admin Console
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
