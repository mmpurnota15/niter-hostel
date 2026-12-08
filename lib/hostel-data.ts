export type RentStatus = 'paid' | 'due'

export type Student = {
  id: string
  name: string
  roomNo: string
  rentStatus: RentStatus
  mealsLeft: number
}

export type VisitorLog = {
  id: string
  name: string
  visitingLabel: string
  checkInTime: string
}

export const hostel = {
  name: 'NITER Girls Hostel',
  tagline: 'Residence Management',
}

export const warden = {
  name: 'Admin',
  role: 'Warden',
}

export const MEAL_PLAN_TOTAL = 30

export const dashboardMetrics = {
  totalStudents: 120,
  roomsAvailable: 15,
  pendingComplaints: 4,
  mealsServedToday: 210,
}

export const activeStudents: Student[] = [
  { id: 'stu-001', name: 'Aanya Sharma', roomNo: 'A-101', rentStatus: 'paid', mealsLeft: 22 },
  { id: 'stu-002', name: 'Meera Iyer', roomNo: 'A-104', rentStatus: 'due', mealsLeft: 9 },
  { id: 'stu-003', name: 'Riya Kapoor', roomNo: 'B-203', rentStatus: 'paid', mealsLeft: 15 },
  { id: 'stu-004', name: 'Sara Khan', roomNo: 'B-207', rentStatus: 'paid', mealsLeft: 28 },
  { id: 'stu-005', name: 'Divya Nair', roomNo: 'C-302', rentStatus: 'due', mealsLeft: 3 },
  { id: 'stu-006', name: 'Ishita Verma', roomNo: 'C-305', rentStatus: 'paid', mealsLeft: 17 },
]

export const recentVisitorLogs: VisitorLog[] = [
  {
    id: 'visit-001',
    name: 'Dr. Neha Joshi',
    visitingLabel: 'Medical visit · Divya Nair (C-302)',
    checkInTime: '11:48 AM',
  },
  {
    id: 'visit-002',
    name: 'Pooja Mehta',
    visitingLabel: 'Friend of Aanya Sharma (A-101)',
    checkInTime: '10:24 AM',
  },
  {
    id: 'visit-003',
    name: 'Anjali Gupta',
    visitingLabel: 'Mother of Sara Khan (B-207)',
    checkInTime: '09:15 AM',
  },
]
