import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="max-w-md mx-auto mt-20 px-4 text-center">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
        <div className="text-4xl mb-4">🚫</div>
        <h1 className="text-xl font-bold mb-2">Access Denied</h1>
        <p className="text-gray-400 text-sm mb-6">
          You don&apos;t have permission to view this page.
        </p>
        <Link
          href="/"
          className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-6 py-2.5 rounded-lg transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
