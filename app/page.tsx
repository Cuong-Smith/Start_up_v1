'use client';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

const features = [
  { title: 'AI-Powered Recognition', description: 'Automatically extract financial data from PDFs and images with high accuracy' },
  { title: 'Instant Conversion', description: 'Transform complex financial reports into structured Excel in seconds' },
  { title: 'Zero Setup Required', description: 'Start extracting data immediately - no configuration needed' },
  { title: 'Secure Processing', description: 'Your documents are processed with enterprise-grade security' },
];

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Perfect for getting started',
    features: ['2 files/day', 'Export 5 rows max', 'Basic support'],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$99',
    period: '/month',
    description: 'For power users',
    features: ['Unlimited files', 'Full data export', 'Priority support', 'Auto charts', 'API access'],
    cta: 'Upgrade to Pro',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For large teams',
    features: ['Bulk processing', 'Dedicated support', 'SAML SSO', 'Custom integrations'],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-secondary to-background">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Transform Financial Reports
              <span className="block text-primary">into Structured Data in 30 Seconds</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              AI-powered extraction that reads financial documents, recognizes tables, and exports clean Excel data automatically.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={user ? '/dashboard' : '/login'}>
                <Button size="lg" className="gap-2">
                  {user ? 'Go to Dashboard' : 'Try for Free'}
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline">
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>

          {/* Demo Box */}
          <div className="mt-16 bg-card rounded-2xl border border-border p-8 shadow-lg">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-foreground">How It Works</h3>
                <ol className="space-y-3">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">1</span>
                    <span className="text-foreground">Upload your PDF or image file</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">2</span>
                    <span className="text-foreground">AI analyzes the financial document</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">3</span>
                    <span className="text-foreground">Extracted data appears in editable table</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">4</span>
                    <span className="text-foreground">Export to Excel or API integration</span>
                  </li>
                </ol>
              </div>
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl h-64 border border-border flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-4 flex items-center justify-center opacity-70">
                    📊
                  </div>
                  <p className="text-muted-foreground">Live Demo Preview</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            Powerful Features
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition">
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Preview Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            Simple, Transparent Pricing
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, idx) => (
              <div
                key={idx}
                className={`rounded-2xl border transition ${
                  plan.highlighted
                    ? 'border-primary bg-primary/5 shadow-lg scale-105'
                    : 'border-border bg-card hover:shadow-lg'
                }`}
              >
                <div className="p-8">
                  {plan.highlighted && (
                    <div className="inline-block px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full mb-4">
                      Best Value
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-foreground mb-1">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-sm">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, fidx) => (
                      <li key={fidx} className="flex gap-2 items-start">
                        <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        <span className="text-foreground text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlighted ? 'default' : 'outline'}
                  >
                    {plan.cta}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/pricing">
              <Button variant="outline" size="lg">
                View Full Pricing Details
              </Button>
            </Link>
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 mb-20">
          <div className="bg-primary rounded-2xl p-12 text-center">
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">
              Ready to Transform Your Financial Data?
            </h2>
            <p className="text-primary-foreground/90 mb-8 text-lg">
              Start extracting data today - no credit card required for the free tier.
            </p>
            <Link href={user ? '/dashboard' : '/login'}>
              <Button size="lg" variant="secondary">
                {user ? 'Go to Dashboard' : 'Get Started for Free'}
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
