'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Course, LessonSummary, LiveSession } from '@/types';

const lessonSchema = z.object({
  courseId: z.string().min(1, 'Select a course'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  vimeoVideoId: z.string().min(1, 'Vimeo video ID is required'),
  order: z.coerce.number().int().positive('Order must be positive'),
  dripDays: z.coerce.number().int().min(0).optional(),
});

const liveSessionSchema = z.object({
  courseId: z.string().min(1, 'Select a course'),
  title: z.string().optional(),
  meetingLink: z.string().url('Must be a valid URL'),
  scheduledAt: z.string().min(1, 'Date/time is required'),
});

type LessonFormData = z.infer<typeof lessonSchema>;
type LiveSessionFormData = z.infer<typeof liveSessionSchema>;

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [tab, setTab] = useState<'lessons' | 'live-sessions'>('lessons');
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const lessonForm = useForm<LessonFormData>({ resolver: zodResolver(lessonSchema) as any });
  const sessionForm = useForm<LiveSessionFormData>({ resolver: zodResolver(liveSessionSchema) as any });

  useEffect(() => {
    api.get('/courses').then((res) => {
      setCourses(res.data.data || []);
      if (res.data.data?.length > 0) {
        setSelectedCourse(res.data.data[0].id);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedCourse) return;
    Promise.all([
      api.get(`/lessons/course/${selectedCourse}`),
      api.get(`/live-sessions/course/${selectedCourse}`),
    ]).then(([lessonRes, sessionRes]) => {
      setLessons(lessonRes.data.data || []);
      setSessions(sessionRes.data.data || []);
    }).catch(() => {});
  }, [selectedCourse]);

  const showMsg = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const onCreateLesson = async (data: LessonFormData) => {
    try {
      if (editingLesson) {
        await api.patch(`/lessons/${editingLesson}`, data);
        showMsg('Lesson updated');
      } else {
        await api.post('/lessons', data);
        showMsg('Lesson created');
      }
      const res = await api.get(`/lessons/course/${selectedCourse}`);
      setLessons(res.data.data || []);
      setShowLessonForm(false);
      setEditingLesson(null);
      lessonForm.reset();
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error saving lesson');
    }
  };

  const onDeleteLesson = async (id: string) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/lessons/${id}`);
      setLessons((prev) => prev.filter((l) => l.id !== id));
      showMsg('Lesson deleted');
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error deleting lesson');
    }
  };

  const onEditLesson = async (id: string) => {
    try {
      const res = await api.get(`/lessons/${id}`);
      const lesson = res.data.data;
      lessonForm.reset({
        courseId: lesson.courseId,
        title: lesson.title,
        description: lesson.description || '',
        vimeoVideoId: lesson.vimeoVideoId,
        order: lesson.order,
        dripDays: lesson.dripDays || 0,
      });
      setEditingLesson(id);
      setShowLessonForm(true);
    } catch {
      showMsg('Error loading lesson');
    }
  };

  const onCreateSession = async (data: LiveSessionFormData) => {
    try {
      await api.post('/live-sessions', {
        ...data,
        scheduledAt: new Date(data.scheduledAt).toISOString(),
      });
      const res = await api.get(`/live-sessions/course/${selectedCourse}`);
      setSessions(res.data.data || []);
      setShowSessionForm(false);
      sessionForm.reset();
      showMsg('Live session created');
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error creating session');
    }
  };

  const onDeleteSession = async (id: string) => {
    if (!confirm('Delete this session?')) return;
    try {
      await api.delete(`/live-sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showMsg('Session deleted');
    } catch (err: any) {
      showMsg(err.response?.data?.message || 'Error deleting session');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Welcome, {user?.name}</p>
          </div>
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
            {/* Course Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-1">Select Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm w-full max-w-md focus:outline-none focus:border-emerald-500"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-800 mb-6">
              <button
                onClick={() => setTab('lessons')}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === 'lessons' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Lessons ({lessons.length})
              </button>
              <button
                onClick={() => setTab('live-sessions')}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === 'live-sessions' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Live Sessions ({sessions.length})
              </button>
            </div>

            {/* Lessons Tab */}
            {tab === 'lessons' && (
              <div>
                <button
                  onClick={() => {
                    setEditingLesson(null);
                    lessonForm.reset({ courseId: selectedCourse, order: lessons.length + 1, dripDays: 0 });
                    setShowLessonForm(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded-lg mb-6 transition-colors"
                >
                  + Add Lesson
                </button>

                {showLessonForm && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">{editingLesson ? 'Edit Lesson' : 'New Lesson'}</h3>
                    <form onSubmit={lessonForm.handleSubmit((data) => onCreateLesson(data as unknown as LessonFormData))} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input type="hidden" {...lessonForm.register('courseId')} value={selectedCourse} />
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Title</label>
                        <input {...lessonForm.register('title')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {lessonForm.formState.errors.title && <p className="text-red-400 text-xs mt-1">{lessonForm.formState.errors.title.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Vimeo Video ID</label>
                        <input {...lessonForm.register('vimeoVideoId')} placeholder="e.g. 123456789" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {lessonForm.formState.errors.vimeoVideoId && <p className="text-red-400 text-xs mt-1">{lessonForm.formState.errors.vimeoVideoId.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Order</label>
                        <input type="number" {...lessonForm.register('order')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Drip Days (optional)</label>
                        <input type="number" {...lessonForm.register('dripDays')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm text-gray-300 mb-1">Description (optional)</label>
                        <textarea {...lessonForm.register('description')} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div className="md:col-span-2 flex gap-3">
                        <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-6 py-2 rounded-lg transition-colors">
                          {editingLesson ? 'Update' : 'Create'}
                        </button>
                        <button type="button" onClick={() => { setShowLessonForm(false); setEditingLesson(null); }} className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-6 py-2 rounded-lg transition-colors">
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="space-y-3">
                  {lessons.map((lesson) => (
                    <div key={lesson.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-mono text-emerald-400">
                          {lesson.order}
                        </span>
                        <div>
                          <h4 className="font-medium">{lesson.title}</h4>
                          {lesson.dripDays ? <span className="text-xs text-gray-600">Drip: {lesson.dripDays} days</span> : null}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => onEditLesson(lesson.id)} className="text-sm text-gray-400 hover:text-white px-3 py-1 rounded-lg hover:bg-gray-800 transition-colors">Edit</button>
                        <button onClick={() => onDeleteLesson(lesson.id)} className="text-sm text-red-400 hover:text-red-300 px-3 py-1 rounded-lg hover:bg-red-900/20 transition-colors">Delete</button>
                      </div>
                    </div>
                  ))}
                  {lessons.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No lessons yet. Create one above.</p>
                  )}
                </div>
              </div>
            )}

            {/* Live Sessions Tab */}
            {tab === 'live-sessions' && (
              <div>
                <button
                  onClick={() => {
                    sessionForm.reset({ courseId: selectedCourse });
                    setShowSessionForm(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg mb-6 transition-colors"
                >
                  + Add Live Session
                </button>

                {showSessionForm && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">New Live Session</h3>
                    <form onSubmit={sessionForm.handleSubmit((data) => onCreateSession(data as unknown as LiveSessionFormData))} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input type="hidden" {...sessionForm.register('courseId')} value={selectedCourse} />
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Title (optional)</label>
                        <input {...sessionForm.register('title')} placeholder="e.g. Week 3: Grammar Q&A" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Google Meet Link</label>
                        <input {...sessionForm.register('meetingLink')} placeholder="https://meet.google.com/..." className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {sessionForm.formState.errors.meetingLink && <p className="text-red-400 text-xs mt-1">{sessionForm.formState.errors.meetingLink.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1">Date & Time</label>
                        <input type="datetime-local" {...sessionForm.register('scheduledAt')} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500" />
                        {sessionForm.formState.errors.scheduledAt && <p className="text-red-400 text-xs mt-1">{sessionForm.formState.errors.scheduledAt.message}</p>}
                      </div>
                      <div className="md:col-span-2 flex gap-3">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-6 py-2 rounded-lg transition-colors">Create</button>
                        <button type="button" onClick={() => setShowSessionForm(false)} className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-6 py-2 rounded-lg transition-colors">Cancel</button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="space-y-3">
                  {sessions.map((session) => (
                    <div key={session.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{session.title || 'Live Session'}</h4>
                        <p className="text-sm text-gray-500">
                          {new Date(session.scheduledAt).toLocaleDateString('en-IN', {
                            weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                        <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline">
                          {session.meetingLink}
                        </a>
                      </div>
                      <button onClick={() => onDeleteSession(session.id)} className="text-sm text-red-400 hover:text-red-300 px-3 py-1 rounded-lg hover:bg-red-900/20 transition-colors">Delete</button>
                    </div>
                  ))}
                  {sessions.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No upcoming live sessions.</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
