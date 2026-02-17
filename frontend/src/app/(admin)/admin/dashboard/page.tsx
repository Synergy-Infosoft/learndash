'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { User, Course, Payment, Enrollment, AdminAnalytics } from '@/types';

const courseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().min(0, 'Price must be positive'),
});

type CourseFormData = z.infer<typeof courseSchema>;

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [tab, setTab] = useState<'overview' | 'users' | 'courses' | 'payments' | 'enrollments'>('overview');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  const courseForm = useForm<CourseFormData>({ resolver: zodResolver(courseSchema) as any });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [analyticsRes, usersRes, coursesRes, paymentsRes, enrollmentsRes] = await Promise.all([
          api.get('/admin/analytics'),
          api.get('/users'),
          api.get('/courses'),
          api.get('/payments'),
          api.get('/enrollments'),
        ]);
        setAnalytics(analyticsRes.data.data);
        setUsers(usersRes.data.data || []);
        setCourses(coursesRes.data.data || []);
        setPayments(paymentsRes.data.data || []);
        setEnrollments(enrollmentsRes.data.data || []);
      } catch (err) {
        console.error('Failed to fetch admin data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const showMsg = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const toggleCourse = async (id: string) => {
    try {
      const res = await api.patch(`/courses/${id}/toggle`);
      setCourses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isActive: res.data.data.isActive } : c))
      );
      showMsg(res.data.message);
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error toggling course');
    }
  };

  const onCreateCourse = async (data: CourseFormData) => {
    try {
      if (editingCourse) {
        // Implement update logic if enabled in UI
      } else {
        const res = await api.post('/courses', data);
        setCourses((prev) => [...prev, res.data.data]);
        showMsg('Course created successfully');
      }
      setShowCourseForm(false);
      courseForm.reset();
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error creating course');
    }
  };

  const updateRole = async (userId: string, role: string) => {
    try {
      await api.patch(`/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: role as User['role'] } : u)));
      showMsg('Role updated');
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error updating role');
    }
  };

  const statCards = analytics
    ? [
        { label: 'Total Users', value: analytics.totalUsers, icon: '👥', color: 'from-blue-600 to-blue-800' },
        { label: 'Students', value: analytics.totalStudents, icon: '🎓', color: 'from-emerald-600 to-emerald-800' },
        { label: 'Enrollments', value: analytics.totalEnrollments, icon: '📋', color: 'from-purple-600 to-purple-800' },
        { label: 'Revenue', value: `₹${analytics.totalRevenue.toLocaleString()}`, icon: '💰', color: 'from-amber-600 to-amber-800' },
      ]
    : [];

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'users', label: `Users (${users.length})` },
    { key: 'courses', label: `Courses (${courses.length})` },
    { key: 'payments', label: `Payments (${payments.length})` },
    { key: 'enrollments', label: `Enrollments (${enrollments.length})` },
  ] as const;

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome, {user?.name}</p>
        </div>

        {message && (
          <div className="bg-emerald-900/20 border border-emerald-800 text-emerald-400 text-sm rounded-lg p-3 mb-6">
            {message}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-t-2 border-emerald-500 rounded-full"></div>
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map((stat) => (
                <div
                  key={stat.label}
                  className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 relative overflow-hidden`}
                >
                  <div className="absolute top-3 right-3 text-2xl opacity-30">{stat.icon}</div>
                  <p className="text-sm text-white/70">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-800 mb-6 overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                    tab === t.key
                      ? 'border-emerald-500 text-emerald-400'
                      : 'border-transparent text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Overview */}
            {tab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold mb-4">Recent Payments</h3>
                  <div className="space-y-3">
                    {payments.slice(0, 5).map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-300">{p.user?.name || 'Unknown'}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-gray-400">₹{p.amount.toLocaleString()}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            p.status === 'SUCCESS' ? 'bg-emerald-900/30 text-emerald-400' :
                            p.status === 'FAILED' ? 'bg-red-900/30 text-red-400' :
                            'bg-yellow-900/30 text-yellow-400'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {payments.length === 0 && <p className="text-gray-600 text-sm">No payments yet</p>}
                  </div>
                </div>

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold mb-4">Recent Users</h3>
                  <div className="space-y-3">
                    {users.slice(0, 5).map((u) => (
                      <div key={u.id} className="flex items-center justify-between text-sm">
                        <div>
                          <span className="text-gray-300">{u.name}</span>
                          <span className="text-gray-600 ml-2">{u.email}</span>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">{u.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {tab === 'users' && (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800/50">
                      <tr>
                        <th className="text-left p-4 text-gray-400 font-medium">Name</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Email</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Role</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Verified</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-800/30">
                          <td className="p-4">{u.name}</td>
                          <td className="p-4 text-gray-400">{u.email}</td>
                          <td className="p-4">
                            <select
                              value={u.role}
                              onChange={(e) => updateRole(u.id, e.target.value)}
                              className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-emerald-500"
                            >
                              <option value="STUDENT">STUDENT</option>
                              <option value="INSTRUCTOR">INSTRUCTOR</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <span className={u.isVerified ? 'text-emerald-400' : 'text-gray-600'}>
                              {u.isVerified ? '✓' : '✗'}
                            </span>
                          </td>
                          <td className="p-4 text-gray-600 text-xs">{u.id.slice(0, 8)}...</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Courses Tab */}
            {tab === 'courses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">All Courses</h3>
                  <button
                    onClick={() => {
                      setEditingCourse(null);
                      courseForm.reset({ price: 0 });
                      setShowCourseForm(true);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                  >
                    + Create Course
                  </button>
                </div>

                {showCourseForm && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">{editingCourse ? 'Edit Course' : 'New Course'}</h3>
                    <form onSubmit={courseForm.handleSubmit((data) => onCreateCourse(data as unknown as CourseFormData))} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm text-gray-300 mb-1">Course Title</label>
                        <input {...courseForm.register('title')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {courseForm.formState.errors.title && <p className="text-red-400 text-xs mt-1">{courseForm.formState.errors.title.message}</p>}
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm text-gray-300 mb-1">Description</label>
                        <textarea {...courseForm.register('description')} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {courseForm.formState.errors.description && <p className="text-red-400 text-xs mt-1">{courseForm.formState.errors.description.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Price (₹)</label>
                        <input type="number" {...courseForm.register('price')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {courseForm.formState.errors.price && <p className="text-red-400 text-xs mt-1">{courseForm.formState.errors.price.message}</p>}
                      </div>
                      <div className="md:col-span-2 flex gap-3 mt-2">
                        <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-6 py-2 rounded-lg transition-colors">
                          {editingCourse ? 'Update' : 'Create'}
                        </button>
                        <button type="button" onClick={() => { setShowCourseForm(false); setEditingCourse(null); }} className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-6 py-2 rounded-lg transition-colors">
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="space-y-4">
                  {courses.map((c) => (
                    <div key={c.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{c.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">₹{c.price.toLocaleString()} • {c._count?.lessons || 0} lessons • {c._count?.enrollments || 0} enrollments</p>
                      </div>
                      <button
                        onClick={() => toggleCourse(c.id)}
                        className={`text-sm px-4 py-2 rounded-lg transition-colors ${
                          c.isActive
                            ? 'bg-red-900/20 text-red-400 hover:bg-red-900/30'
                            : 'bg-emerald-900/20 text-emerald-400 hover:bg-emerald-900/30'
                        }`}
                      >
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payments Tab */}
            {tab === 'payments' && (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800/50">
                      <tr>
                        <th className="text-left p-4 text-gray-400 font-medium">Student</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Amount</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Order ID</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {payments.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-800/30">
                          <td className="p-4">{p.user?.name || 'N/A'}</td>
                          <td className="p-4">₹{p.amount.toLocaleString()}</td>
                          <td className="p-4">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              p.status === 'SUCCESS' ? 'bg-emerald-900/30 text-emerald-400' :
                              p.status === 'FAILED' ? 'bg-red-900/30 text-red-400' :
                              'bg-yellow-900/30 text-yellow-400'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 text-gray-500 text-xs font-mono">{p.razorpayOrderId || '—'}</td>
                          <td className="p-4 text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {payments.length === 0 && <p className="text-gray-600 text-sm text-center py-8">No payments yet</p>}
              </div>
            )}

            {/* Enrollments Tab */}
            {tab === 'enrollments' && (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800/50">
                      <tr>
                        <th className="text-left p-4 text-gray-400 font-medium">Student</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Course</th>
                        <th className="text-left p-4 text-gray-400 font-medium">Enrolled At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {enrollments.map((e: any) => (
                        <tr key={e.id} className="hover:bg-gray-800/30">
                          <td className="p-4">{e.user?.name || 'N/A'} <span className="text-gray-600 text-xs">{e.user?.email}</span></td>
                          <td className="p-4">{e.course?.title || 'N/A'}</td>
                          <td className="p-4 text-gray-500">{new Date(e.enrolledAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {enrollments.length === 0 && <p className="text-gray-600 text-sm text-center py-8">No enrollments yet</p>}
              </div>
            )}
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
