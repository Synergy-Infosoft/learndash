'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/admin/dashboard';
      case 'INSTRUCTOR': return '/instructor/dashboard';
      default: return '/student/dashboard';
    }
  };

  const renderWelcomeSection = () => {
    if (!user) {
      return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
          >
            Start Learning — ₹2,999
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto border border-gray-700 hover:bg-gray-800 text-gray-300 font-medium px-8 py-3 rounded-xl transition-all"
          >
            Student Login
          </Link>
        </div>
      );
    }

    if (user.role === 'STUDENT') {
      return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-emerald-900/30 rounded-2xl p-8 max-w-2xl mx-auto animate-fade-in">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {user.name}! 🎓</h2>
          <p className="text-gray-400 mb-6">Ready to continue your German journey today?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <Link
              href="/student/dashboard"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2"
            >
              <span>▶</span> Continue Learning
            </Link>
          </div>
        </div>
      );
    }

    if (user.role === 'INSTRUCTOR') {
      return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-purple-900/30 rounded-2xl p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-2 text-purple-100">Instructor Dashboard 👨‍🏫</h2>
          <p className="text-gray-400 mb-6">Manage your lessons and live sessions.</p>
           <Link
              href="/instructor/dashboard"
              className="inline-block bg-purple-600 hover:bg-purple-500 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-purple-500/25"
            >
              Go to Dashboard
            </Link>
        </div>
      );
    }

    if (user.role === 'ADMIN') {
      return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-blue-900/30 rounded-2xl p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-2 text-blue-100">Admin Control Panel 🛡️</h2>
          <p className="text-gray-400 mb-6">Overview of platform performance.</p>
           <Link
              href="/admin/dashboard"
              className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25"
            >
              Open Admin Dashboard
            </Link>
        </div>
      );
    }
  };

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-gray-950 to-cyan-900/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
          <div className="text-center max-w-3xl mx-auto">
            {!user && (
              <div className="inline-flex items-center gap-2 bg-gray-800/50 border border-gray-700 rounded-full px-4 py-1.5 mb-6">
                <span className="text-lg">🇩🇪</span>
                <span className="text-sm text-emerald-400 font-medium">German Level A1 — Now Open</span>
              </div>
            )}

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Learn German A1 — <br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Structured, Guided, & Live
              </span>
            </h1>

            <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
              Join our comprehensive A1 course with 10 structured video lessons, live weekly sessions with native
              instructors, and a supportive community. Start speaking German in weeks, not months.
            </p>

            {renderWelcomeSection()}
          </div>
        </div>
      </section>

      {/* Features Grid - Only show for potential students (guests or students) */}
      {(!user || user.role === 'STUDENT') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Passing A1</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
                { icon: '🎥', title: '10 Video Lessons', desc: 'High-quality recorded lessons covering all A1 topics from alphabet to exam prep.' },
                { icon: '🎓', title: 'Expert Instructors', desc: 'Learn from native German speakers with years of teaching experience.' },
                { icon: '💬', title: 'Live Q&A Sessions', desc: 'Weekly live Google Meet sessions for doubt clearing and conversation practice.' },
                { icon: '📱', title: 'Learn Anywhere', desc: 'Access lessons from any device — desktop, tablet, or mobile.' },
                { icon: '🎯', title: 'Structured Curriculum', desc: 'Step-by-step curriculum aligned with the CEFR A1 standard.' },
                { icon: '📜', title: 'Course Certificate', desc: 'Receive a completion certificate upon finishing all lessons and quizzes.' },
            ].map((feature, i) => (
                <div
                key={i}
                className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 hover:border-emerald-800 transition-colors"
                >
                <span className="text-3xl mb-4 block">{feature.icon}</span>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
            ))}
            </div>
        </section>
      )}

      {/* Pricing Section (Hide for Admin/Instructor, customized for Student) */}
      {(!user || user.role === 'STUDENT') && (
      <section className="bg-gray-900/30 border-y border-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-400">One-time payment. Lifetime access. No hidden fees.</p>
          </div>
          
          <div className="max-w-lg mx-auto bg-gray-900 border border-emerald-900/50 rounded-3xl p-8 relative overflow-hidden transition-transform hover:scale-105 duration-300">
            {!user && <div className="absolute top-0 right-0 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>}
            <h3 className="text-xl font-semibold mb-2">Complete A1 Course</h3>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-bold">₹2,999</span>
              <span className="text-gray-500 line-through">₹5,999</span>
            </div>
            
            <ul className="space-y-3 mb-8">
              {[
                'Full access to 10+ Video Lessons',
                'Weekly Live Q&A Sessions',
                'Downloadable Worksheets',
                'Mobile-friendly access',
                'Lifetime updates',
                'Certificate of Completion'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-300">
                  <span className="text-emerald-400">✓</span> {item}
                </li>
              ))}
            </ul>
            
            {user ? (
                 <Link
                 href="/student/dashboard"
                 className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
               >
                 Go to My Dashboard
               </Link>
            ) : (
                <Link
                href="/signup"
                className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                Enroll Now
                </Link>
            )}
            
            <p className="text-center text-xs text-gray-500 mt-4">Secure payment via Razorpay. 7-day refund policy.</p>
          </div>
        </div>
      </section>
      )}

      {/* Testimonials (Static) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">What Our Students Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
            <p className="text-gray-300 italic mb-4">"The structured approach really helped me. I tried apps before, but the live sessions made the difference."</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-900/50 rounded-full flex items-center justify-center text-emerald-400 font-bold">R</div>
              <div>
                <p className="font-semibold">Rahul Sharma</p>
                <p className="text-xs text-gray-500">Student, Mumbai</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
            <p className="text-gray-300 italic mb-4">"Excellent video quality and the instructor explains grammar very clearly. Highly recommended for beginners."</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-900/50 rounded-full flex items-center justify-center text-purple-400 font-bold">P</div>
              <div>
                <p className="font-semibold">Priya Patel</p>
                <p className="text-xs text-gray-500">Student, Bangalore</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-gray-800">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {[
            { q: 'Is this course suitable for complete beginners?', a: 'Yes! The course is designed for absolute beginners with no prior knowledge of German.' },
            { q: 'How long do I have access to the course?', a: 'You get lifetime access to all course materials, including future updates.' },
            { q: 'Can I watch the videos on my phone?', a: 'Absolutely. Our platform is mobile-optimized so you can learn on the go.' },
            { q: 'What if I am not satisfied?', a: 'We offer a 7-day money-back guarantee. No questions asked.' },
          ].map((item, i) => (
            <div key={i} className="bg-gray-900/30 rounded-xl p-6">
              <h3 className="font-semibold text-lg mb-2">{item.q}</h3>
              <p className="text-gray-400">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-xl font-bold mb-4">LMS Platform</h3>
              <p className="text-gray-400 text-sm max-w-md">
                Master the German language with our structured comprehensive A1 course.
                Join thousands of successful students today.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Course</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/signup" className="hover:text-emerald-400">A1 For Beginners</Link></li>
                <li><Link href="/login" className="hover:text-emerald-400">Student Login</Link></li>
                <li><Link href="/instructor/login" className="hover:text-emerald-400">Instructor Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/terms" className="hover:text-emerald-400">Terms & Conditions</Link></li>
                <li><Link href="/privacy" className="hover:text-emerald-400">Privacy Policy</Link></li>
                <li><Link href="/refund" className="hover:text-emerald-400">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-sm text-gray-600 pt-8 border-t border-gray-900">
            © 2026 LMS Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
