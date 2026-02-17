export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
      <div className="prose prose-invert max-w-none text-gray-300">
        <p className="mb-4">Last updated: February 16, 2026</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">1. Information We Collect</h2>
        <p>We collect information you provide directly to us, such as when you create an account, purchase a course, or contact us. This includes:</p>
        <ul className="list-disc pl-6 mb-4">
          <li>Name and email address</li>
          <li>Payment information (processed securely by Razorpay)</li>
          <li>Course progress and performance data</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-4">2. How We Use Your Information</h2>
        <p>We use the information we collect to:</p>
        <ul className="list-disc pl-6 mb-4">
          <li>Provide, maintain, and improve our services</li>
          <li>Process transactions and send related information</li>
          <li>Send you technical notices, updates, and support messages</li>
          <li>Respond to your comments and questions</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-4">3. Data Security</h2>
        <p>We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">4. Cookies</h2>
        <p>We use cookies to maintain your session and improve your experience. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">5. Third-Party Services</h2>
        <p>We may use third-party services (such as Vimeo for video hosting and Razorpay for payments) that collect, monitor, and analyze this type of information.</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">6. Contact Us</h2>
        <p>If you have any questions about this Privacy Policy, please contact us at privacy@lmsplatform.com.</p>
      </div>
    </div>
  );
}
