export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
  isVerified: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  isActive: boolean;
  createdAt: string;
  _count?: { lessons: number; enrollments: number };
  lessons?: LessonSummary[];
}

export interface LessonSummary {
  id: string;
  title: string;
  order: number;
  dripDays: number | null;
  courseId: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  vimeoVideoId: string;
  order: number;
  dripDays: number | null;
  course: { id: string; title: string };
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  course: { id: string; title: string; description: string; isActive: boolean };
}

export interface Payment {
  id: string;
  userId: string;
  razorpayOrderId: string | null;
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  createdAt: string;
  user?: { id: string; name: string; email: string };
}

export interface LiveSession {
  id: string;
  courseId: string;
  title: string | null;
  meetingLink: string;
  scheduledAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: { field: string; message: string }[];
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalStudents: number;
  totalEnrollments: number;
  totalRevenue: number;
  totalPayments: number;
}
