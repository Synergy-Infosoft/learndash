'use client';

// ... imports
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Enrollment, Course, LiveSession } from '@/types'; // Ensure LiveSession type exists or add it

interface LiveSessionWithCourse extends LiveSession {
  courseTitle: string;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<LiveSessionWithCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollRes, courseRes] = await Promise.all([
          api.get('/enrollments/my'),
          api.get('/courses'),
        ]);
        
        const myEnrollments: Enrollment[] = enrollRes.data.data || [];
        setEnrollments(myEnrollments);
        setCourses(courseRes.data.data || []);

        // Fetch live sessions for enrolled courses
        if (myEnrollments.length > 0) {
          const sessionsPromises = myEnrollments.map(async (enrollment) => {
            try {
              const res = await api.get(`/live-sessions/course/${enrollment.courseId}`);
              return (res.data.data as LiveSession[]).map(s => ({
                ...s,
                courseTitle: enrollment.course.title
              }));
            } catch (e) {
              return [];
            }
          });
          
          const sessionsArrays = await Promise.all(sessionsPromises);
          const allSessions = sessionsArrays.flat();
          
          // Filter for upcoming (next 24h) or currently live
          const now = new Date();
          const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          
          const relevant = allSessions.filter(s => {
            const date = new Date(s.scheduledAt);
            // Show if it's within next 24h OR if it started less than 90 mins ago (still live)
            const timeDiff = date.getTime() - now.getTime();
            return (date <= tomorrow && timeDiff > -90 * 60 * 1000); 
          }).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

          setUpcomingSessions(relevant);
        }

      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const enrolledCourseIds = enrollments.map((e) => e.courseId);
  const availableCourses = courses.filter((c) => !enrolledCourseIds.includes(c.id));

  const handlePurchase = async (courseId: string) => {
    try {
      const { data } = await api.post('/payments/create-order', { courseId });
      const order = data.data.order;

      // Mock verification (in real mode, this would be Razorpay checkout)
      const verifyRes = await api.post('/payments/verify', {
        razorpayOrderId: order.orderId,
        razorpayPaymentId: `pay_mock_${Date.now()}`,
        razorpaySignature: 'mock_signature',
        courseId,
      });

      if (verifyRes.data.success) {
        // Refresh enrollments
        const enrollRes = await api.get('/enrollments/my');
        setEnrollments(enrollRes.data.data || []);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Purchase failed');
    }
  };

  const getSessionStatus = (dateString: string) => {
    const scheduled = new Date(dateString);
    const now = new Date();
    const diffMins = (scheduled.getTime() - now.getTime()) / (1000 * 60);

    if (diffMins <= 15 && diffMins > -90) return 'live'; // Starts in 15m or started 90m ago
    return 'upcoming';
  };

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Welcome, {user?.name} 👋</h1>
          <p className="text-gray-400 text-sm mt-1">Your learning dashboard</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-t-2 border-emerald-500 rounded-full"></div>
          </div>
        ) : (
          <>
             {/* Live Sessions Banner */}
             {upcomingSessions.length > 0 && (
              <section className="mb-12">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                  Live Sessions
                </h2>
                <div className="space-y-4">
                  {upcomingSessions.map(session => {
                    const status = getSessionStatus(session.scheduledAt);
                    return (
                      <div key={session.id} className="bg-gradient-to-r from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-900/30 px-2 py-1 rounded">
                              {session.courseTitle}
                            </span>
                            <span className="text-gray-400 text-sm">
                              {new Date(session.scheduledAt).toLocaleString()}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold">{session.title}</h3>
                        </div>
                        
                        {status === 'live' ? (
                          <a
                            href={session.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-red-500/20 transition-all flex items-center gap-2 animate-pulse"
                          >
                            📹 Join Live Now
                          </a>
                        ) : (
                          <button disabled className="bg-gray-700 text-gray-400 px-6 py-3 rounded-xl cursor-not-allowed">
                            Starts soon
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Enrolled Courses */}
            <section className="mb-12">
              <h2 className="text-xl font-semibold mb-4">My Courses</h2>
              {enrollments.length === 0 ? (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
                  <p className="text-gray-400">You haven&apos;t enrolled in any course yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrollments.map((enrollment) => (
                    <Link
                      key={enrollment.id}
                      href={`/student/courses/${enrollment.courseId}`}
                      className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors group"
                    >
                      <div className="text-2xl mb-3">🇩🇪</div>
                      <h3 className="text-lg font-semibold group-hover:text-emerald-400 transition-colors">
                        {enrollment.course.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                        {enrollment.course.description}
                      </p>
                      <p className="text-xs text-gray-600 mt-3">
                        Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Available Courses */}
            {availableCourses.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Available Courses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableCourses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
                    >
                      <div className="text-2xl mb-3">📚</div>
                      <h3 className="text-lg font-semibold">{course.title}</h3>
                      <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                        {course.description}
                      </p>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-emerald-400 font-bold">₹{course.price.toLocaleString()}</span>
                        <button
                          onClick={() => handlePurchase(course.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                        >
                          Purchase
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
