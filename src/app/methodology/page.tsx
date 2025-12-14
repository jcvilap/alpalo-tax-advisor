import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Methodology | Tax Optimizer',
  description: 'Learn about the assumptions and calculations used in the Tax Optimizer tool.',
};

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Calculator
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Methodology & Assumptions
        </h1>

        {/* Disclaimer */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-yellow-900 mb-2">Important Disclaimer</h2>
          <p className="text-yellow-800">
            This tool is for <strong>educational and planning purposes only</strong>. It is not tax,
            legal, or financial advice. Tax laws are complex, subject to interpretation, and change
            frequently. Always consult a qualified tax professional (CPA, EA, or tax attorney)
            before making any tax-related decisions based on these calculations.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-12">
          {/* Tax Year */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Tax Year 2024</h2>
            <p className="text-gray-600 mb-4">
              All calculations use 2024 federal tax rates, brackets, and contribution limits as
              published by the IRS. The tool is designed to be easily updated for future tax years
              by modifying the configuration files.
            </p>
          </section>

          {/* Federal Income Tax */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Federal Income Tax</h2>
            <p className="text-gray-600 mb-4">
              We apply the 2024 federal income tax brackets progressively:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Rate</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Single</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Married Filing Jointly</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr><td className="py-2 px-4">10%</td><td className="py-2 px-4">$0 - $11,600</td><td className="py-2 px-4">$0 - $23,200</td></tr>
                  <tr><td className="py-2 px-4">12%</td><td className="py-2 px-4">$11,600 - $47,150</td><td className="py-2 px-4">$23,200 - $94,300</td></tr>
                  <tr><td className="py-2 px-4">22%</td><td className="py-2 px-4">$47,150 - $100,525</td><td className="py-2 px-4">$94,300 - $201,050</td></tr>
                  <tr><td className="py-2 px-4">24%</td><td className="py-2 px-4">$100,525 - $191,950</td><td className="py-2 px-4">$201,050 - $383,900</td></tr>
                  <tr><td className="py-2 px-4">32%</td><td className="py-2 px-4">$191,950 - $243,725</td><td className="py-2 px-4">$383,900 - $487,450</td></tr>
                  <tr><td className="py-2 px-4">35%</td><td className="py-2 px-4">$243,725 - $609,350</td><td className="py-2 px-4">$487,450 - $731,200</td></tr>
                  <tr><td className="py-2 px-4">37%</td><td className="py-2 px-4">Over $609,350</td><td className="py-2 px-4">Over $731,200</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Capital Gains */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Capital Gains Tax</h2>
            <p className="text-gray-600 mb-4">
              <strong>Long-term capital gains</strong> (assets held over 1 year) are taxed at
              preferential rates of 0%, 15%, or 20% depending on taxable income.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Short-term capital gains</strong> (assets held 1 year or less) are taxed as
              ordinary income at your marginal tax rate.
            </p>
            <p className="text-gray-600">
              The tool also calculates the <strong>Net Investment Income Tax (NIIT)</strong> of 3.8%
              on investment income for high earners (MAGI over $200,000 single / $250,000 married).
            </p>
          </section>

          {/* Self-Employment Tax */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Self-Employment Tax</h2>
            <p className="text-gray-600 mb-4">
              Self-employment tax applies to sole proprietors and single-member LLCs (Schedule C
              income). The rate is 15.3% on net self-employment income:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
              <li>12.4% Social Security tax on earnings up to $168,600 (2024 wage base)</li>
              <li>2.9% Medicare tax on all earnings</li>
              <li>Additional 0.9% Medicare tax on earnings over $200,000/$250,000</li>
            </ul>
            <p className="text-gray-600">
              The tool applies the 92.35% net earnings multiplier and allows deduction of half the
              SE tax from adjusted gross income.
            </p>
          </section>

          {/* S-Corporation */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">S-Corporation Modeling</h2>
            <p className="text-gray-600 mb-4">
              For S-Corporations, we model:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
              <li>W-2 wages paid to shareholders (subject to FICA payroll taxes)</li>
              <li>Employer portion of payroll taxes (6.2% SS + 1.45% Medicare)</li>
              <li>Distributions to shareholders (not subject to payroll tax, but included in taxable income)</li>
            </ul>
            <p className="text-gray-600">
              <strong>Reasonable Compensation Warning:</strong> The IRS requires S-Corp shareholders
              who provide services to pay themselves &ldquo;reasonable compensation.&rdquo; The tool flags
              scenarios where W-2 wages appear low relative to business income.
            </p>
          </section>

          {/* QBI Deduction */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">QBI Deduction (Section 199A)</h2>
            <p className="text-gray-600 mb-4">
              The Qualified Business Income deduction allows eligible taxpayers to deduct up to 20%
              of qualified business income from pass-through entities.
            </p>
            <p className="text-gray-600 mb-4">
              The deduction phases out for taxable income above $191,950 (single) or $383,900
              (married), with complete phase-out at $50,000/$100,000 above these thresholds.
            </p>
            <p className="text-gray-600">
              <em>Simplified:</em> The tool uses a simplified QBI calculation and does not model
              Specified Service Trade or Business (SSTB) limitations or W-2 wage/property limits
              for high earners.
            </p>
          </section>

          {/* Retirement Contributions */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Retirement Contributions</h2>
            <p className="text-gray-600 mb-4">2024 contribution limits:</p>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
              <li><strong>Solo 401(k) Employee Deferral:</strong> $23,000 ($30,500 with catch-up for age 50+)</li>
              <li><strong>Solo 401(k) Total Limit:</strong> $69,000 ($76,500 with catch-up)</li>
              <li><strong>Solo 401(k) Employer Contribution:</strong> 25% of W-2 wages or net SE income</li>
              <li><strong>SEP IRA:</strong> 25% of compensation, up to $69,000</li>
            </ul>
            <p className="text-gray-600">
              Employee deferrals are per-person per-year across ALL employers. The tool enforces
              these limits.
            </p>
          </section>

          {/* Standard Deductions */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Deductions</h2>
            <p className="text-gray-600 mb-4">
              <strong>Standard Deduction (2024):</strong> $14,600 (single) / $29,200 (married filing
              jointly). Additional $1,950 (single) or $1,550 (married, per person) for age 65+.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Home Office (Simplified Method):</strong> $5 per square foot, up to 300 sq ft
              ($1,500 max). This is a business deduction, not itemized.
            </p>
            <p className="text-gray-600">
              <strong>Vehicle (Standard Mileage):</strong> 67 cents per business mile (2024 rate).
              This is a business deduction, not itemized.
            </p>
          </section>

          {/* Optimization */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Optimization Algorithm</h2>
            <p className="text-gray-600 mb-4">
              The optimizer uses a grid search approach to evaluate multiple scenarios across:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
              <li>W-2 wage levels (0% to 100% of net income)</li>
              <li>Capital gains allocation (0% to 100% long-term)</li>
              <li>Retirement contribution strategies (none, max Solo 401k, max SEP, partial)</li>
              <li>Business structure (sole proprietor vs S-Corp)</li>
            </ul>
            <p className="text-gray-600">
              The goal is to maximize &ldquo;kept value&rdquo; = after-tax cash + retirement contributions.
              Scenarios that don&apos;t meet the minimum cash constraint are excluded.
            </p>
          </section>

          {/* What's Not Included */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">What&apos;s Not Included</h2>
            <p className="text-gray-600 mb-4">
              This tool focuses on federal taxes for business owners. It does NOT include:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>State income taxes (beyond identifying no-tax states)</li>
              <li>Local taxes</li>
              <li>Alternative Minimum Tax (AMT)</li>
              <li>Foreign tax credits or exclusions</li>
              <li>Child tax credits, education credits, or other personal credits</li>
              <li>Itemized deductions (mortgage interest, SALT, charity)</li>
              <li>Health insurance deductions</li>
              <li>Depreciation or Section 179</li>
              <li>Complex entity structures (partnerships, multi-member LLCs, C-Corps)</li>
              <li>SSTB limitations for QBI</li>
            </ul>
          </section>

          {/* Sources */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Sources & References</h2>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.irs.gov/newsroom/irs-provides-tax-inflation-adjustments-for-tax-year-2024"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
                >
                  IRS 2024 Tax Inflation Adjustments
                  <ExternalLink className="h-4 w-4" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
                >
                  IRS 401(k) Contribution Limits
                  <ExternalLink className="h-4 w-4" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.irs.gov/taxtopics/tc554"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
                >
                  IRS Self-Employment Tax
                  <ExternalLink className="h-4 w-4" />
                </a>
              </li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            Last updated: December 2024. Built for educational purposes.
          </p>
        </div>
      </main>
    </div>
  );
}
