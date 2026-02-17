export default function RefundPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold mb-8">Refund Policy</h1>
      <div className="prose prose-invert max-w-none text-gray-300">
        <p className="mb-4">Last updated: February 16, 2026</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">1. 7-Day Money-Back Guarantee</h2>
        <p>We want you to be satisfied with your purchase. If you are not happy with the course, you can request a full refund within 7 days of your purchase date.</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">2. Eligibility for Refund</h2>
        <ul className="list-disc pl-6 mb-4">
          <li>The request is made within 7 days of purchase.</li>
          <li>You provide a valid reason for the refund (this helps us improve).</li>
          <li>Accounts that have completed more than 50% of the course content may be reviewed before approval to prevent abuse.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-4">3. How to Request a Refund</h2>
        <p>To request a refund, please email us at support@lmsplatform.com with your Order ID and the email address used for purchase. We will process your request within 3-5 business days.</p>

        <h2 className="text-xl font-semibold mt-8 mb-4">4. Late or Missing Refunds</h2>
        <p>If you haven’t received a refund yet, first check your bank account again. Then contact your credit card company, it may take some time before your refund is officially posted.</p>
      </div>
    </div>
  );
}
