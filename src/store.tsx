import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppNotification,
  AppTab,
  GrievanceCategory,
  GrievancePriority,
  GrievanceStatus,
  HRState,
  LeaveType,
  Role,
} from './types';

const STORAGE_KEY = 'smart_hr_assistant_state_v1';
const ACCOUNTS_STORAGE_KEY = 'smart_hr_accounts_v1';

const HR_ADMIN_EMAIL = 'ananya.admin@smarthr.io';
const HR_ADMIN_PASSWORD = 'HR@Admin2026!';

export type RegistrationDepartment = 'Sales' | 'Operations' | 'Field' | 'Admin';

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: RegistrationDepartment;
  role: 'employee' | 'manager';
  title: string;
  managerId: string;
  avatarInitials: string;
}

const DEFAULT_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'emp-ramesh',
    name: 'Ramesh Kumar',
    email: 'ramesh@company.com',
    phone: '9876543210',
    department: 'Sales',
    role: 'employee',
    title: 'Sales Executive',
    managerId: 'mgr-vikram',
    avatarInitials: 'RK',
  },
  {
    id: 'mgr-vikram',
    name: 'Vikram Mehta',
    email: 'vikram@company.com',
    phone: '9876500002',
    department: 'Sales',
    role: 'manager',
    title: 'Sales Manager',
    managerId: 'mgr-vikram',
    avatarInitials: 'VM',
  },
];

const isoOffset = (daysFromToday: number): string => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
};

export const calcDaysInclusive = (from: string, to: string): number => {
  const a = new Date(from + 'T00:00:00');
  const b = new Date(to + 'T00:00:00');
  const diff = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
};

export const getTodayIso = (): string => isoOffset(0);

const DEFAULT_INDUCTION_LABELS = [
  'ID Card Made',
  'Company Rules Explained',
  'Introduced to Team',
  'Work Assigned',
  'Email ID Created',
];

const buildInitialState = (): HRState => ({
  currentView: 'landing',
  currentRole: 'employee',
  activeTab: 'dashboard',
  totalHeadcount: 45,
  users: {
    employee: {
      id: 'emp-ramesh',
      name: 'Ramesh Kumar',
      role: 'employee',
      title: 'Sales Executive',
      department: 'Sales',
      managerId: 'mgr-vikram',
      leaveBalance: 10,
      avatarInitials: 'RK',
      phone: '9876543210',
    },
    manager: {
      id: 'mgr-vikram',
      name: 'Vikram Mehta',
      role: 'manager',
      title: 'Sales Manager',
      department: 'Sales',
      leaveBalance: 14,
      avatarInitials: 'VM',
      phone: '9876500002',
    },
    hr: {
      id: 'hr-ananya',
      name: 'Ananya Sharma',
      role: 'hr',
      title: 'HR Admin',
      department: 'People & Ops',
      leaveBalance: 16,
      avatarInitials: 'AS',
      phone: '9876500003',
    },
  },
  directory: [
    {
      id: 'emp-ramesh',
      name: 'Ramesh Kumar',
      title: 'Sales Executive',
      department: 'Sales',
      managerId: 'mgr-vikram',
      leaveBalance: 10,
      avatarInitials: 'RK',
    },
    {
      id: 'emp-suresh',
      name: 'Suresh Yadav',
      title: 'Field Sales Rep',
      department: 'Sales',
      managerId: 'mgr-vikram',
      leaveBalance: 9,
      avatarInitials: 'SY',
    },
    {
      id: 'emp-priya',
      name: 'Priya Nair',
      title: 'Program Coordinator',
      department: 'Operations',
      managerId: 'mgr-ops',
      leaveBalance: 12,
      avatarInitials: 'PN',
    },
    {
      id: 'emp-meera',
      name: 'Meera Joshi',
      title: 'Community Lead',
      department: 'Operations',
      managerId: 'mgr-ops',
      leaveBalance: 8,
      avatarInitials: 'MJ',
    },
    {
      id: 'emp-karthik',
      name: 'Karthik Rao',
      title: 'Accounts Officer',
      department: 'Finance',
      managerId: 'hr-ananya',
      leaveBalance: 11,
      avatarInitials: 'KR',
    },
  ],
  leaves: [
    {
      id: 'lv-1',
      employeeId: 'emp-ramesh',
      employeeName: 'Ramesh Kumar',
      department: 'Sales',
      managerId: 'mgr-vikram',
      type: 'Sick',
      fromDate: isoOffset(1),
      toDate: isoOffset(2),
      days: 2,
      reason: 'Seasonal viral fever & doctor follow-up consultation.',
      status: 'Pending Manager',
      createdAt: 'Today, 09:30 AM',
    },
    {
      id: 'lv-2',
      employeeId: 'emp-suresh',
      employeeName: 'Suresh Yadav',
      department: 'Sales',
      managerId: 'mgr-vikram',
      type: 'Festival',
      fromDate: isoOffset(4),
      toDate: isoOffset(5),
      days: 2,
      reason: 'Family festival travel to hometown.',
      status: 'Pending HR',
      managerComment: 'Approved — field targets covered by Ramesh.',
      createdAt: 'Yesterday, 04:15 PM',
    },
    {
      id: 'lv-3',
      employeeId: 'emp-meera',
      employeeName: 'Meera Joshi',
      department: 'Operations',
      managerId: 'mgr-ops',
      type: 'Personal',
      fromDate: isoOffset(0),
      toDate: isoOffset(1),
      days: 2,
      reason: 'Home registration paperwork.',
      status: 'Approved',
      managerComment: 'Approved',
      hrComment: 'Confirmed & deducted from leave balance.',
      createdAt: '2 days ago',
    },
  ],
  grievances: [
    {
      id: 'gr-1',
      employeeId: 'emp-suresh',
      employeeName: 'Suresh Yadav',
      category: 'Salary Issue',
      description:
        'Overtime field travel allowance for last month has not been credited in the recent salary slip.',
      isAnonymous: true,
      priority: 'High',
      actionTaken: '',
      status: 'Open',
      createdAt: 'Today, 10:15 AM',
    },
    {
      id: 'gr-2',
      employeeId: 'emp-ramesh',
      employeeName: 'Ramesh Kumar',
      category: 'Work Environment',
      description:
        'Cooling unit in the ground-floor Sales bay needs servicing before afternoon client calls.',
      isAnonymous: false,
      priority: 'Medium',
      actionTaken: 'Facility technician booked for tomorrow 11 AM.',
      status: 'In Review',
      createdAt: 'Yesterday',
    },
  ],
  joiners: [
    {
      id: 'jn-1',
      name: 'Priya Nair',
      post: 'Program Coordinator',
      department: 'Operations',
      joiningDate: isoOffset(-3),
      steps: DEFAULT_INDUCTION_LABELS.map((label, idx) => ({
        id: `jn-1-step-${idx + 1}`,
        label,
        completed: idx < 2,
      })),
    },
  ],
  trainings: [
    {
      id: 'tr-1',
      title: 'Excel Basics',
      date: isoOffset(2),
      trainer: 'Ananya Sharma',
      department: 'All Teams',
      confirmedEmployeeIds: ['emp-suresh', 'emp-meera'],
      feedbacks: [
        {
          id: 'fb-1',
          employeeId: 'emp-meera',
          employeeName: 'Meera Joshi',
          useful: 'Yes',
          understood: 'Yes',
          nextTopic: 'Pivot Tables for NGO Donor Reports',
          score: 5,
          createdAt: 'Yesterday',
        },
      ],
    },
    {
      id: 'tr-2',
      title: 'Workplace Safety',
      date: isoOffset(6),
      trainer: 'Rohan Verma',
      department: 'Field & Sales',
      confirmedEmployeeIds: ['emp-suresh'],
      feedbacks: [],
    },
  ],
  nominees: [
    {
      id: 'nom-1',
      name: 'Priya Nair',
      role: 'Program Coordinator',
      department: 'Operations',
      reason: 'Coordinated 3 community health camps seamlessly in week 1.',
      votes: 5,
      avatarInitials: 'PN',
    },
    {
      id: 'nom-2',
      name: 'Ramesh Kumar',
      role: 'Sales Executive',
      department: 'Sales',
      reason: 'Closed 120% of monthly NGO partner onboarding target.',
      votes: 4,
      avatarInitials: 'RK',
    },
    {
      id: 'nom-3',
      name: 'Suresh Yadav',
      role: 'Field Sales Rep',
      department: 'Sales',
      reason: 'Supported weekend rural outreach drive without missing a beat.',
      votes: 3,
      avatarInitials: 'SY',
    },
    {
      id: 'nom-4',
      name: 'Meera Joshi',
      role: 'Community Lead',
      department: 'Operations',
      reason: 'Mentored 4 field volunteers with zero onboarding friction.',
      votes: 2,
      avatarInitials: 'MJ',
    },
  ],
  votedNomineeId: null,
  birthdays: [
    {
      id: 'bd-1',
      name: 'Priya Nair',
      department: 'Operations',
      dateLabel: '15 Dec',
      wishesCount: 6,
    },
    {
      id: 'bd-2',
      name: 'Vikram Mehta',
      department: 'Sales',
      dateLabel: '19 Dec',
      wishesCount: 4,
    },
    {
      id: 'bd-3',
      name: 'Ramesh Kumar',
      department: 'Sales',
      dateLabel: '24 Dec',
      wishesCount: 8,
    },
  ],
  wishedBirthdayIds: [],
  pulseResponses: [
    {
      id: 'ps-1',
      employeeId: 'emp-suresh',
      department: 'Sales',
      scores: [4, 5, 4, 4, 4],
      submittedAt: '2 days ago',
    },
    {
      id: 'ps-2',
      employeeId: 'emp-meera',
      department: 'Operations',
      scores: [5, 4, 4, 5, 5],
      submittedAt: 'Yesterday',
    },
    {
      id: 'ps-3',
      employeeId: 'emp-karthik',
      department: 'Finance',
      scores: [4, 4, 3, 4, 4],
      submittedAt: 'Yesterday',
    },
  ],
  notifications: [
    {
      id: 'nt-1',
      targetRole: 'manager',
      title: 'New Leave Request',
      message: 'Ramesh Kumar applied for 2 days Sick leave.',
      timestamp: '09:30 AM',
      read: false,
      moduleTab: 'leaves',
    },
    {
      id: 'nt-2',
      targetRole: 'hr',
      title: 'Anonymous Grievance Filed',
      message: 'Anonymous Employee reported a High-priority Salary Issue.',
      timestamp: '10:15 AM',
      read: false,
      moduleTab: 'grievances',
    },
    {
      id: 'nt-3',
      targetRole: 'hr',
      title: 'Leave Ready for HR Confirmation',
      message: 'Vikram Mehta approved Suresh Yadav’s 2-day Festival leave.',
      timestamp: 'Yesterday',
      read: false,
      moduleTab: 'leaves',
    },
    {
      id: 'nt-4',
      targetRole: 'employee',
      title: 'Upcoming Training: Excel Basics',
      message: 'Confirm your attendance for Excel Basics with Ananya Sharma.',
      timestamp: 'Today',
      read: false,
      moduleTab: 'training',
    },
  ],
});

interface HRContextValue {
  state: HRState;
  registerAccount: (input: {
    name: string;
    email: string;
    phone: string;
    department: RegistrationDepartment;
    role: 'employee' | 'manager';
  }) => { ok: boolean; error?: string };
  signInWithOtp: (input: {
    identifier: string;
    pin: string;
  }) => { ok: boolean; error?: string };
  signInAdmin: (input: {
    email: string;
    password: string;
  }) => { ok: boolean; error?: string };
  signOut: () => void;
  goToLanding: () => void;
  setActiveTab: (tab: AppTab) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: Role) => void;
  submitLeave: (input: {
    type: LeaveType;
    fromDate: string;
    toDate: string;
    reason: string;
  }) => { ok: boolean; error?: string };
  managerDecideLeave: (
    leaveId: string,
    decision: 'approve' | 'reject',
    comment?: string
  ) => void;
  hrDecideLeave: (
    leaveId: string,
    decision: 'confirm' | 'reject',
    comment?: string
  ) => void;
  submitGrievance: (input: {
    category: GrievanceCategory;
    description: string;
    isAnonymous: boolean;
  }) => void;
  updateGrievanceByHR: (
    grievanceId: string,
    updates: {
      priority: GrievancePriority;
      actionTaken: string;
      status: GrievanceStatus;
    }
  ) => void;
  addNewJoiner: (input: {
    name: string;
    post: string;
    department: string;
    joiningDate: string;
  }) => void;
  toggleInductionStep: (joinerId: string, stepId: string) => void;
  scheduleTraining: (input: {
    title: string;
    date: string;
    trainer: string;
    department: string;
  }) => void;
  toggleTrainingAttendance: (trainingId: string) => void;
  submitTrainingFeedback: (
    trainingId: string,
    input: {
      useful: 'Yes' | 'Somewhat' | 'No';
      understood: 'Yes' | 'Mostly' | 'No';
      nextTopic: string;
    }
  ) => void;
  voteForNominee: (nomineeId: string) => boolean;
  sendBirthdayWish: (birthdayId: string) => void;
  submitPulseSurvey: (scores: number[]) => void;
  resetDemoData: () => void;
}

const HRContext = createContext<HRContextValue | null>(null);

const createNotification = (
  targetRole: Role,
  title: string,
  message: string,
  moduleTab?: AppTab
): AppNotification => ({
  id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  targetRole,
  title,
  message,
  timestamp: 'Just now',
  read: false,
  moduleTab,
});

export const HRProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<HRState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HRState;
        if (parsed && parsed.users && parsed.leaves) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed data
    }
    return buildInitialState();
  });

  const [accounts, setAccounts] = useState<RegisteredAccount[]>(() => {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RegisteredAccount[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_ACCOUNTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  const registerAccount = (input: {
    name: string;
    email: string;
    phone: string;
    department: RegistrationDepartment;
    role: 'employee' | 'manager';
  }): { ok: boolean; error?: string } => {
    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPhone = input.phone.replace(/\D/g, '');

    if (!cleanName) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (cleanPhone.length < 10) {
      return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    const exists = accounts.some(
      (a) => a.email === cleanEmail || a.phone === cleanPhone
    );
    if (exists) {
      return {
        ok: false,
        error: 'An account with this email or mobile already exists. Please Sign In.',
      };
    }

    const id = `${input.role === 'manager' ? 'mgr' : 'emp'}-${Date.now()}`;
    const initials = cleanName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
    const title =
      input.role === 'manager'
        ? `${input.department} Manager`
        : `${input.department} Associate`;
    const managerId =
      input.role === 'manager'
        ? id
        : input.department === 'Sales'
        ? 'mgr-vikram'
        : 'mgr-ops';

    const newAccount: RegisteredAccount = {
      id,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      department: input.department,
      role: input.role,
      title,
      managerId,
      avatarInitials: initials || 'HR',
    };

    setAccounts((prev) => [...prev, newAccount]);

    setState((prev) => ({
      ...prev,
      currentView: 'app',
      currentRole: input.role,
      activeTab: 'dashboard',
      totalHeadcount: prev.totalHeadcount + 1,
      users: {
        ...prev.users,
        [input.role]: {
          id,
          name: cleanName,
          role: input.role,
          title,
          department: input.department,
          managerId,
          leaveBalance: 12,
          avatarInitials: initials || 'HR',
          phone: cleanPhone,
        },
      },
      directory: [
        ...prev.directory,
        {
          id,
          name: cleanName,
          title,
          department: input.department,
          managerId,
          leaveBalance: 12,
          avatarInitials: initials || 'HR',
        },
      ],
    }));

    return { ok: true };
  };

  const signInWithOtp = (input: {
    identifier: string;
    pin: string;
  }): { ok: boolean; error?: string } => {
    const rawId = input.identifier.trim();
    const lowerId = rawId.toLowerCase();
    const digitsId = rawId.replace(/\D/g, '');
    const cleanPin = input.pin.trim();

    if (!rawId) {
      return { ok: false, error: 'Please enter your registered email or mobile.' };
    }
    if (!/^\d{4}$/.test(cleanPin)) {
      return { ok: false, error: 'Please enter any 4-digit PIN / OTP.' };
    }

    const found = accounts.find(
      (a) =>
        a.email === lowerId ||
        (digitsId.length >= 10 && a.phone === digitsId)
    );
    if (!found) {
      return {
        ok: false,
        error: 'Account not found. Please switch to Create Account first.',
      };
    }

    setState((prev) => {
      const dirEntry = prev.directory.find((d) => d.id === found.id);
      const balance = dirEntry ? dirEntry.leaveBalance : 12;
      return {
        ...prev,
        currentView: 'app',
        currentRole: found.role,
        activeTab: 'dashboard',
        users: {
          ...prev.users,
          [found.role]: {
            id: found.id,
            name: found.name,
            role: found.role,
            title: found.title,
            department: found.department,
            managerId: found.managerId,
            leaveBalance: balance,
            avatarInitials: found.avatarInitials,
            phone: found.phone,
          },
        },
      };
    });

    return { ok: true };
  };

  const signInAdmin = (input: {
    email: string;
    password: string;
  }): { ok: boolean; error?: string } => {
    if (
      input.email.trim().toLowerCase() === HR_ADMIN_EMAIL &&
      input.password === HR_ADMIN_PASSWORD
    ) {
      setState((prev) => ({
        ...prev,
        currentView: 'app',
        currentRole: 'hr',
        activeTab: 'dashboard',
      }));
      return { ok: true };
    }
    return { ok: false, error: 'Invalid admin credentials' };
  };

  const signOut = () => {
    setState((prev) => ({
      ...prev,
      currentView: 'landing',
      activeTab: 'dashboard',
    }));
  };

  const goToLanding = () => {
    setState((prev) => ({ ...prev, currentView: 'landing' }));
  };

  const setActiveTab = (tab: AppTab) => {
    setState((prev) => {
      if (prev.currentRole === 'manager' && tab === 'grievances') {
        return prev;
      }
      return { ...prev, activeTab: tab };
    });
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = (role: Role) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === role ? { ...n, read: true } : n
      ),
    }));
  };

  const submitLeave = (input: {
    type: LeaveType;
    fromDate: string;
    toDate: string;
    reason: string;
  }): { ok: boolean; error?: string } => {
    const today = getTodayIso();
    if (!input.fromDate || !input.toDate) {
      return { ok: false, error: 'Please select both From and To dates.' };
    }
    if (input.fromDate < today) {
      return { ok: false, error: 'Past dates are not allowed for leave requests.' };
    }
    if (input.toDate < input.fromDate) {
      return { ok: false, error: 'To Date cannot be earlier than From Date.' };
    }
    if (!input.reason.trim()) {
      return { ok: false, error: 'Please add a short reason for your leave.' };
    }

    const days = calcDaysInclusive(input.fromDate, input.toDate);
    const emp = state.users.employee;

    setState((prev) => ({
      ...prev,
      leaves: [
        {
          id: `lv-${Date.now()}`,
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department,
          managerId: emp.managerId || 'mgr-vikram',
          type: input.type,
          fromDate: input.fromDate,
          toDate: input.toDate,
          days,
          reason: input.reason.trim(),
          status: 'Pending Manager',
          createdAt: 'Just now',
        },
        ...prev.leaves,
      ],
      notifications: [
        createNotification(
          'manager',
          'New Leave Request',
          `${emp.name} requested ${days} day(s) of ${input.type} leave (${input.fromDate}).`,
          'leaves'
        ),
        ...prev.notifications,
      ],
    }));

    return { ok: true };
  };

  const managerDecideLeave = (
    leaveId: string,
    decision: 'approve' | 'reject',
    comment?: string
  ) => {
    setState((prev) => {
      const target = prev.leaves.find((l) => l.id === leaveId);
      if (!target) return prev;

      const nextStatus = decision === 'approve' ? 'Pending HR' : 'Rejected';
      const newNotifs: AppNotification[] =
        decision === 'approve'
          ? [
              createNotification(
                'hr',
                'Leave Awaiting HR Confirmation',
                `${prev.users.manager.name} approved ${target.employeeName}'s ${target.days}-day ${target.type} leave.`,
                'leaves'
              ),
              createNotification(
                'employee',
                'Manager Approved Your Leave',
                `${prev.users.manager.name} approved your ${target.type} leave. Sent to HR for final confirmation.`,
                'leaves'
              ),
            ]
          : [
              createNotification(
                'employee',
                'Leave Request Rejected',
                `${prev.users.manager.name} declined your ${target.type} leave${
                  comment ? `: "${comment}"` : '.'
                }`,
                'leaves'
              ),
            ];

      return {
        ...prev,
        leaves: prev.leaves.map((l) =>
          l.id === leaveId
            ? {
                ...l,
                status: nextStatus,
                managerComment: comment?.trim() || (decision === 'approve' ? 'Approved' : 'Rejected'),
              }
            : l
        ),
        notifications: [...newNotifs, ...prev.notifications],
      };
    });
  };

  const hrDecideLeave = (
    leaveId: string,
    decision: 'confirm' | 'reject',
    comment?: string
  ) => {
    setState((prev) => {
      const target = prev.leaves.find((l) => l.id === leaveId);
      if (!target) return prev;

      const isConfirm = decision === 'confirm';
      const wasAlreadyApproved = target.status === 'Approved';
      const deductDays = isConfirm && !wasAlreadyApproved ? target.days : 0;

      const updatedDirectory = prev.directory.map((d) =>
        d.id === target.employeeId
          ? { ...d, leaveBalance: d.leaveBalance - deductDays }
          : d
      );

      const updatedEmployeeBalance =
        target.employeeId === prev.users.employee.id
          ? prev.users.employee.leaveBalance - deductDays
          : prev.users.employee.leaveBalance;

      const notif = isConfirm
        ? createNotification(
            'employee',
            'Leave Confirmed & Balance Updated',
            `HR confirmed ${target.employeeName}'s ${target.days}-day ${target.type} leave. Balance deducted by ${deductDays} day(s).`,
            'leaves'
          )
        : createNotification(
            'employee',
            'Leave Declined by HR',
            `HR declined ${target.employeeName}'s ${target.type} leave${
              comment ? `: "${comment}"` : '.'
            }`,
            'leaves'
          );

      return {
        ...prev,
        users: {
          ...prev.users,
          employee: {
            ...prev.users.employee,
            leaveBalance: updatedEmployeeBalance,
          },
        },
        directory: updatedDirectory,
        leaves: prev.leaves.map((l) =>
          l.id === leaveId
            ? {
                ...l,
                status: isConfirm ? 'Approved' : 'Rejected',
                hrComment:
                  comment?.trim() ||
                  (isConfirm ? 'Confirmed & deducted from balance.' : 'Declined by HR.'),
              }
            : l
        ),
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const submitGrievance = (input: {
    category: GrievanceCategory;
    description: string;
    isAnonymous: boolean;
  }) => {
    setState((prev) => {
      const emp = prev.users.employee;
      const reporterLabel = input.isAnonymous ? 'Anonymous Employee' : emp.name;
      return {
        ...prev,
        grievances: [
          {
            id: `gr-${Date.now()}`,
            employeeId: emp.id,
            employeeName: emp.name,
            category: input.category,
            description: input.description.trim(),
            isAnonymous: input.isAnonymous,
            priority: 'Medium',
            actionTaken: '',
            status: 'Open',
            createdAt: 'Just now',
          },
          ...prev.grievances,
        ],
        // Strictly notify HR Admin ONLY (never Manager)
        notifications: [
          createNotification(
            'hr',
            'New Confidential Grievance',
            `${reporterLabel} submitted a ${input.category} report.`,
            'grievances'
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const updateGrievanceByHR = (
    grievanceId: string,
    updates: {
      priority: GrievancePriority;
      actionTaken: string;
      status: GrievanceStatus;
    }
  ) => {
    setState((prev) => {
      const target = prev.grievances.find((g) => g.id === grievanceId);
      if (!target) return prev;

      const notif = createNotification(
        'employee',
        updates.status === 'Solved'
          ? 'Grievance Marked Solved'
          : 'Grievance Status Updated',
        `HR updated "${target.category}" to ${updates.status}${
          updates.actionTaken ? ` — Action: ${updates.actionTaken}` : '.'
        }`,
        'grievances'
      );

      return {
        ...prev,
        grievances: prev.grievances.map((g) =>
          g.id === grievanceId
            ? {
                ...g,
                priority: updates.priority,
                actionTaken: updates.actionTaken,
                status: updates.status,
              }
            : g
        ),
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const addNewJoiner = (input: {
    name: string;
    post: string;
    department: string;
    joiningDate: string;
  }) => {
    const id = `jn-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      totalHeadcount: prev.totalHeadcount + 1,
      joiners: [
        {
          id,
          name: input.name.trim(),
          post: input.post.trim(),
          department: input.department.trim(),
          joiningDate: input.joiningDate,
          steps: DEFAULT_INDUCTION_LABELS.map((label, idx) => ({
            id: `${id}-step-${idx + 1}`,
            label,
            completed: false,
          })),
        },
        ...prev.joiners,
      ],
      notifications: [
        createNotification(
          'employee',
          'Welcome New Joiner!',
          `${input.name.trim()} joined ${input.department.trim()} as ${input.post.trim()}. Check the induction checklist.`,
          'induction'
        ),
        ...prev.notifications,
      ],
    }));
  };

  const toggleInductionStep = (joinerId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      joiners: prev.joiners.map((j) =>
        j.id === joinerId
          ? {
              ...j,
              steps: j.steps.map((s) =>
                s.id === stepId ? { ...s, completed: !s.completed } : s
              ),
            }
          : j
      ),
    }));
  };

  const scheduleTraining = (input: {
    title: string;
    date: string;
    trainer: string;
    department: string;
  }) => {
    setState((prev) => ({
      ...prev,
      trainings: [
        {
          id: `tr-${Date.now()}`,
          title: input.title.trim(),
          date: input.date,
          trainer: input.trainer.trim(),
          department: input.department.trim(),
          confirmedEmployeeIds: [],
          feedbacks: [],
        },
        ...prev.trainings,
      ],
      notifications: [
        createNotification(
          'employee',
          'New Training Scheduled',
          `"${input.title.trim()}" on ${input.date} by ${input.trainer.trim()}. Confirm your seat!`,
          'training'
        ),
        ...prev.notifications,
      ],
    }));
  };

  const toggleTrainingAttendance = (trainingId: string) => {
    setState((prev) => {
      const empId = prev.users[prev.currentRole].id;
      return {
        ...prev,
        trainings: prev.trainings.map((t) => {
          if (t.id !== trainingId) return t;
          const exists = t.confirmedEmployeeIds.includes(empId);
          return {
            ...t,
            confirmedEmployeeIds: exists
              ? t.confirmedEmployeeIds.filter((id) => id !== empId)
              : [...t.confirmedEmployeeIds, empId],
          };
        }),
      };
    });
  };

  const submitTrainingFeedback = (
    trainingId: string,
    input: {
      useful: 'Yes' | 'Somewhat' | 'No';
      understood: 'Yes' | 'Mostly' | 'No';
      nextTopic: string;
    }
  ) => {
    const scoreMap = {
      useful: { Yes: 3, Somewhat: 2, No: 1 },
      understood: { Yes: 2, Mostly: 1.5, No: 1 },
    };
    const computedScore = Math.min(
      5,
      Math.max(
        1,
        Math.round(
          (scoreMap.useful[input.useful] + scoreMap.understood[input.understood]) * 10
        ) / 10
      )
    );

    setState((prev) => {
      const emp = prev.users.employee;
      return {
        ...prev,
        trainings: prev.trainings.map((t) =>
          t.id === trainingId
            ? {
                ...t,
                feedbacks: [
                  {
                    id: `fb-${Date.now()}`,
                    employeeId: emp.id,
                    employeeName: emp.name,
                    useful: input.useful,
                    understood: input.understood,
                    nextTopic: input.nextTopic.trim() || 'None specified',
                    score: computedScore,
                    createdAt: 'Just now',
                  },
                  ...t.feedbacks,
                ],
              }
            : t
        ),
        notifications: [
          createNotification(
            'hr',
            'Training Feedback Received',
            `${emp.name} rated a training session (${computedScore}/5).`,
            'training'
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const voteForNominee = (nomineeId: string): boolean => {
    if (state.votedNomineeId) return false;
    setState((prev) => ({
      ...prev,
      votedNomineeId: nomineeId,
      nominees: prev.nominees.map((n) =>
        n.id === nomineeId ? { ...n, votes: n.votes + 1 } : n
      ),
    }));
    return true;
  };

  const sendBirthdayWish = (birthdayId: string) => {
    setState((prev) => {
      if (prev.wishedBirthdayIds.includes(birthdayId)) return prev;
      return {
        ...prev,
        wishedBirthdayIds: [...prev.wishedBirthdayIds, birthdayId],
        birthdays: prev.birthdays.map((b) =>
          b.id === birthdayId ? { ...b, wishesCount: b.wishesCount + 1 } : b
        ),
      };
    });
  };

  const submitPulseSurvey = (scores: number[]) => {
    setState((prev) => {
      const emp = prev.users.employee;
      const filtered = prev.pulseResponses.filter(
        (p) => p.employeeId !== emp.id
      );
      return {
        ...prev,
        pulseResponses: [
          {
            id: `ps-${Date.now()}`,
            employeeId: emp.id,
            department: emp.department,
            scores,
            submittedAt: 'Just now',
          },
          ...filtered,
        ],
        notifications: [
          createNotification(
            'hr',
            'Pulse Survey Updated',
            `${emp.department} team pulse score updated by ${emp.name}.`,
            'engagement'
          ),
          ...prev.notifications,
        ],
      };
    });
  };

  const resetDemoData = () => {
    const fresh = buildInitialState();
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setAccounts(DEFAULT_ACCOUNTS);
    setState(fresh);
  };

  return (
    <HRContext.Provider
      value={{
        state,
        registerAccount,
        signInWithOtp,
        signInAdmin,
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
        resetDemoData,
      }}
    >
      {children}
    </HRContext.Provider>
  );
};

export const useHRStore = (): HRContextValue => {
  const ctx = useContext(HRContext);
  if (!ctx) throw new Error('useHRStore must be used inside HRProvider');
  return ctx;
};
