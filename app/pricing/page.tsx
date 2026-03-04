'use client';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Get started with the basics',
    cta: 'Get Started',
    features: [
      { name: '2 files per day', included: true },
      { name: 'Export max 5 rows', included: true },
      { name: 'Basic support', included: true },
      { name: 'No charts', included: false },
      { name: 'API access', included: false },
      { name: '100% data export', included: false },
      { name: 'Priority support', included: false },
      { name: 'Custom integration', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$99',
    period: '/month',
    description: 'For power users and professionals',
    cta: 'Upgrade to Pro',
    featured: true,
    features: [
      { name: 'Unlimited files', included: true },
      { name: '100% data export', included: true },
      { name: 'Priority support', included: true },
      { name: 'Auto-generate charts', included: true },
      { name: 'API access', included: true },
      { name: 'Batch processing', included: true },
      { name: 'OCR for poor quality', included: true },
      { name: 'Custom integration', included: false },
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For large organizations',
    cta: 'Contact Sales',
    features: [
      { name: 'Everything in Pro', included: true },
      { name: 'Bulk processing', included: true },
      { name: 'Dedicated support', included: true },
      { name: 'SAML SSO', included: true },
      { name: 'API access', included: true },
      { name: 'Custom integration', included: true },
      { name: 'SLA guarantee', included: true },
      { name: 'White-label option', included: true },
    ],
  },
];

const faqs = [
  {
    q: 'Can I upgrade or downgrade anytime?',
    a: 'Yes, you can change your plan at any time. Changes take effect at your next billing cycle.',
  },
  {
    q: 'What file formats are supported?',
    a: 'We support PDF, JPG, PNG, and TIFF formats. File size limit is 50MB per file.',
  },
  {
    q: 'Is there a free trial for Pro?',
    a: 'Yes, free tier gives you unlimited trial capabilities. Upgrade whenever you\'re ready.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major credit cards, wire transfer, and ACH payments for enterprise accounts.',
  },
  {
    q: 'Is my data secure?',
    a: 'Yes, all data is encrypted in transit and at rest. We comply with SOC 2 and GDPR standards.',
  },
  {
    q: 'Can I export my data?',
    a: 'Yes, you can export all your extracted data at any time in Excel or CSV format.',
  },
];

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-secondary to-background">
        {/* Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the perfect plan for your financial data extraction needs
            </p>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl border transition relative ${
                  plan.featured
                    ? 'border-primary bg-card shadow-2xl md:scale-105 z-10'
                    : 'border-border bg-card hover:shadow-lg'
                }`}
              >
                {plan.featured && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <span className="inline-block px-4 py-1 bg-primary text-primary-foreground text-sm font-semibold rounded-full">
                      Best Value
                    </span>
                  </div>
                )}
                
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-6">{plan.description}</p>
                  
                  <div className="mb-8">
                    <span className="text-5xl font-bold text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-sm ml-2">
                      {plan.period}
                    </span>
                  </div>

                  <Link href={user ? '/dashboard' : '/login'} className="block mb-8">
                    <Button
                      className="w-full"
                      variant={plan.featured ? 'default' : 'outline'}
                    >
                      {plan.cta}
                    </Button>
                  </Link>

                  {/* Features */}
                  <ul className="space-y-4">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5 opacity-30" />
                        )}
                        <span className={feature.included ? 'text-foreground' : 'text-muted-foreground line-through'}>
                          {feature.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison Table */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
            Detailed Feature Comparison
          </h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-6 py-4 text-left text-foreground font-semibold">Feature</th>
                    <th className="px-6 py-4 text-center text-foreground font-semibold">Free</th>
                    <th className="px-6 py-4 text-center text-foreground font-semibold">Pro</th>
                    <th className="px-6 py-4 text-center text-foreground font-semibold">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">Daily Upload Limit</td>
                    <td className="px-6 py-4 text-center">2 files</td>
                    <td className="px-6 py-4 text-center">Unlimited</td>
                    <td className="px-6 py-4 text-center">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">Data Export Rows</td>
                    <td className="px-6 py-4 text-center">Max 5</td>
                    <td className="px-6 py-4 text-center">100%</td>
                    <td className="px-6 py-4 text-center">100%</td>
                  </tr>
                  <tr className="border-b border-border hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">Chart Generation</td>
                    <td className="px-6 py-4 text-center">-</td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-accent mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-accent mx-auto" /></td>
                  </tr>
                  <tr className="border-b border-border hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">API Access</td>
                    <td className="px-6 py-4 text-center">-</td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-accent mx-auto" /></td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-accent mx-auto" /></td>
                  </tr>
                  <tr className="border-b border-border hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">Support Level</td>
                    <td className="px-6 py-4 text-center">Basic</td>
                    <td className="px-6 py-4 text-center">Priority</td>
                    <td className="px-6 py-4 text-center">Dedicated</td>
                  </tr>
                  <tr className="hover:bg-secondary/30">
                    <td className="px-6 py-4 text-foreground">Custom Integration</td>
                    <td className="px-6 py-4 text-center">-</td>
                    <td className="px-6 py-4 text-center">-</td>
                    <td className="px-6 py-4 text-center"><Check className="w-5 h-5 text-accent mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">{faq.q}</h3>
                <p className="text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="bg-primary rounded-2xl p-12 text-center">
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">
              Start Extracting Data Today
            </h2>
            <p className="text-primary-foreground/90 mb-8">
              Free tier includes everything you need to get started
            </p>
            <Link href={user ? '/dashboard' : '/login'}>
              <Button size="lg" variant="secondary">
                Get Started
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
