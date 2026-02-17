'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import VideoPlayer from '@/components/VideoPlayer';
import api from '@/lib/api';
import { Lesson } from '@/types';

export default function LessonPage() {
  const params = useParams();
  const lessonId = params.id as string;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/lessons/${lessonId}`)
      .then((res) => setLesson(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load lesson'))
      .finally(() => setLoading(false));
  }, [lessonId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-t-2 border-emerald-500 rounded-full"></div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-red-400">{error || 'Lesson not found'}</p>
        <Link href="/student/dashboard" className="text-emerald-400 text-sm mt-4 inline-block hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href={`/student/courses/${lesson.courseId}`}
          className="text-sm text-gray-500 hover:text-gray-300 mb-4 inline-block"
        >
          ← Back to {lesson.course.title}
        </Link>

        <h1 className="text-2xl font-bold mb-2">{lesson.title}</h1>
        {lesson.description && (
          <p className="text-gray-400 mb-6">{lesson.description}</p>
        )}

        {/* Video Player with watermark */}
        <VideoPlayer vimeoVideoId={lesson.vimeoVideoId} title={lesson.title} />

        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-600">
            Lesson {lesson.order} • {lesson.course.title}
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
