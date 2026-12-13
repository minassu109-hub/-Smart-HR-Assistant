export type Role = 'employee' | 'manager' | 'hr';

export type AppTab =
  | 'dashboard'
  | 'leaves'
  | 'grievances'
  | 'induction'
  | 'training'
  | 'engagement';

export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  title: string;
  department: string;
  managerId?: string;
  leaveBalance: number;
  avatarInitials: string;
  phone: string;
}

export interface DirectoryEmployee {
  id: string;
  name: string;
  title: string;
  department: string;
  managerId: string;
  leaveBalance: number;
  avatarInitials: string;
}

export type LeaveType = 'Sick' | 'Personal' | 'Festival';

export type LeaveStatus =
  | 'Pending Manager'
  | 'Pending HR'
  | 'Approved'
  | 'Rejected';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  managerId: string;
  type: LeaveType;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  managerComment?: string;
  hrComment?: string;
  createdAt: string;
}

export type GrievanceCategory =
  | 'Salary Issue'
  | 'Manager Behaviour'
  | 'Workload'
  | 'Work Environment'
  | 'Other';

export type GrievancePriority = 'High' | 'Medium' | 'Low';
export type GrievanceStatus = 'Open' | 'In Review' | 'Solved';

export interface Grievance {
  id: string;
  employeeId: string;
  employeeName: string;
  category: GrievanceCategory;
  description: string;
  isAnonymous: boolean;
  priority: GrievancePriority;
  actionTaken: string;
  status: GrievanceStatus;
  createdAt: string;
}

export interface InductionStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface NewJoiner {
  id: string;
  name: string;
  post: string;
  department: string;
  joiningDate: string;
  steps: InductionStep[];
}

export interface TrainingFeedback {
  id: string;
  employeeId: string;
  employeeName: string;
  useful: 'Yes' | 'Somewhat' | 'No';
  understood: 'Yes' | 'Mostly' | 'No';
  nextTopic: string;
  score: number; // 1 to 5
  createdAt: string;
}

export interface Training {
  id: string;
  title: string;
  date: string;
  trainer: string;
  department: string;
  confirmedEmployeeIds: string[];
  feedbacks: TrainingFeedback[];
}

export interface Nominee {
  id: string;
  name: string;
  role: string;
  department: string;
  reason: string;
  votes: number;
  avatarInitials: string;
}

export interface BirthdayPerson {
  id: string;
  name: string;
  department: string;
  dateLabel: string;
  wishesCount: number;
}

export interface PulseResponse {
  id: string;
  employeeId: string;
  department: string;
  scores: number[]; // 5 questions, each 1..5
  submittedAt: string;
}

export interface AppNotification {
  id: string;
  targetRole: Role;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  moduleTab?: AppTab;
}

export interface HRState {
  currentView: 'landing' | 'app';
  currentRole: Role;
  activeTab: AppTab;
  totalHeadcount: number;
  users: Record<Role, UserProfile>;
  directory: DirectoryEmployee[];
  leaves: LeaveRequest[];
  grievances: Grievance[];
  joiners: NewJoiner[];
  trainings: Training[];
  nominees: Nominee[];
  votedNomineeId: string | null;
  birthdays: BirthdayPerson[];
  wishedBirthdayIds: string[];
  pulseResponses: PulseResponse[];
  notifications: AppNotification[];
}
