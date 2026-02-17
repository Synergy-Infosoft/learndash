'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import api from '@/lib/api';
import { Course, LessonSummary, LiveSession } from '@/types';

export default function CoursePage() {
  const params = useParams();
  const courseId = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, lessonRes, sessionRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get(`/lessons/course/${courseId}`),
          api.get(`/live-sessions/course/${courseId}`),
        ]);
        const courseData = courseRes.data.data;
        courseData.lessons = lessonRes.data.data;
        setCourse(courseData);
        setSessions(sessionRes.data.data || []);
      } catch (err) {
        console.error('Failed to fetch course', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-t-2 border-emerald-500 rounded-full"></div>
      </div>
    );
  }

  if (!course) {
    return <div className="text-center py-20 text-gray-400">Course not found</div>;
  }

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/student/dashboard" className="text-sm text-gray-500 hover:text-gray-300 mb-4 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <p className="text-gray-400 mt-2">{course.description}</p>
        </div>

        {/* Lessons */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Lessons</h2>
          <div className="space-y-3">
            {(course.lessons as LessonSummary[])?.map((lesson, index) => (
              <Link
                key={lesson.id}
                href={`/student/lessons/${lesson.id}`}
                className="flex items-center gap-4 bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-emerald-800 transition-colors group"
              >
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-mono text-emerald-400 group-hover:bg-emerald-900/30">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium group-hover:text-emerald-400 transition-colors truncate">
                    {lesson.title}
                  </h3>
                  {lesson.dripDays ? (
                    <span className="text-xs text-gray-600">Available after {lesson.dripDays} days</span>
                  ) : null}
                </div>
                <span className="text-gray-600 text-sm">▶</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Live Sessions */}
        {sessions.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4">Upcoming Live Sessions</h2>
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-medium">{session.title || 'Live Session'}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(session.scheduledAt).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <a
                    href={session.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                  >
                    Join Meet
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </ProtectedRoute>
  );
}
