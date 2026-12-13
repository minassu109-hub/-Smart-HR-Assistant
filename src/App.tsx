import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { DashboardApp } from './DashboardApp';
import { LandingPage } from './LandingPage';
import { HRProvider, useHRStore } from './store';
import { AppTab } from './types';

const DemoGuideDrawer: React.FC = () => {
  const { state, setActiveTab, resetDemoData } = useHRStore();
  const [open, setOpen] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const isInApp = state.currentView === 'app';
  const role = state.currentRole;

  const steps: {
    num: number;
    title: string;
    detail: string;
    tab?: AppTab;
  }[] = [
    {
      num: 1,
      title: 'Register or Sign In',
      detail:
        'Click Sign In / Register to create an Employee or Manager account (starts with 12 leaves).',
    },
    {
      num: 2,
      title: 'Apply for Leave in 30 Seconds',
      detail:
        'Submit Sick, Personal, or Festival leave with past-date protection and live balance tracking.',
      tab: 'leaves',
    },
    {
      num: 3,
      title: 'Manager Team Approvals',
      detail:
        'Sign in as a Manager to approve or reject leave requests for your department.',
      tab: 'leaves',
    },
    {
      num: 4,
      title: 'Confidential Grievances & Induction',
      detail:
        'Employees can toggle anonymous complaints; HR & staff track the 5-step onboarding checklist.',
      tab: role === 'manager' ? 'induction' : 'grievances',
    },
    {
      num: 5,
      title: 'Training, Recognition & Pulse',
      detail:
        'Confirm training seats, vote for Employee of the Month, send birthday wishes & rate team pulse.',
      tab: 'engagement',
    },
  ];

  const toggleDone = (num: number) => {
    setCompletedSteps((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  return (
    <div className="fixed right-4 bottom-20 z-50 md:bottom-5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="mb-3 w-80 max-w-[calc(100vw-2rem)] rounded-3xl border border-violet-200 bg-white p-4 shadow-2xl shadow-violet-200/60 sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#6D28D9] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    1-Minute Walkthrough
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {completedSteps.length}/{steps.length} steps explored
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close Walkthrough Guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {steps.map((s) => {
                const done = completedSteps.includes(s.num);
                return (
                  <div
                    key={s.num}
                    className={`rounded-2xl border p-3 transition ${
                      done
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-100 bg-slate-50/70'
                    }`}
                  >
                    <button
                      onClick={() => toggleDone(s.num)}
                      className="flex items-start gap-2 text-left cursor-pointer"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          done ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {s.num}. {s.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                          {s.detail}
                        </p>
                      </div>
                    </button>

                    {isInApp && s.tab && (
                      <div className="mt-2 flex justify-end">
                        <button
                          onClick={() => {
                            if (!done) toggleDone(s.num);
                            setActiveTab(s.tab!);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-[#6D28D9] transition hover:bg-[#6D28D9] hover:text-white cursor-pointer"
                        >
                          Open Tab
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
              <span className="text-slate-500">
                Session:{' '}
                <strong className="text-[#6D28D9]">
                  {isInApp ? state.users[role].name : 'Signed Out'}
                </strong>
              </span>
              <button
                onClick={() => {
                  resetDemoData();
                  setCompletedSteps([]);
                }}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-rose-600 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset Data
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2.5 text-xs font-bold text-[#6D28D9] shadow-lg shadow-violet-200/60 transition hover:border-[#6D28D9] hover:bg-violet-50 cursor-pointer"
      >
        <Compass className="h-4 w-4" />
        <span>1-Min Guide</span>
      </button>
    </div>
  );
};

const RootRouter: React.FC = () => {
  const { state } = useHRStore();
  return (
    <>
      {state.currentView === 'landing' ? <LandingPage /> : <DashboardApp />}
      <DemoGuideDrawer />
    </>
  );
};

export function App() {
  return (
    <HRProvider>
      <RootRouter />
    </HRProvider>
  );
}

export default App;
