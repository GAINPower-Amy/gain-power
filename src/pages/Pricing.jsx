import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '@/components/shared/PageMeta';
import { Check, Zap, Briefcase, Eye, Users, Star, ArrowRight, Building2, User } from 'lucide-react';

const MEMBER_PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Get started in the progressive network',
    cta: 'Join Free',
    href: '/Apply',
    popular: false,
    features: [
      'Create your professional profile',
      'Browse jobs and apply',
      'Connect with other members',
      'Access basic trainings',
      'Receive job alerts',
    ],
  },
  {
    name: 'Individual Monthly',
    price: '$19',
    period: '/month',
    description: 'Unlock the full power of the network',
    cta: 'Start Free Trial',
    href: '/MembershipManagement',
    popular: true,
    features: [
      'Everything in Free, plus:',
      'Priority placement in search',
      'Unlimited direct messages',
      'Advanced career tools & AI agent',
      'Resume review & interview practice',
      'Advisor sessions (2/month)',
      'See who viewed your profile',
    ],
  },
  {
    name: 'Individual Annual',
    price: '$190',
    period: '/year',
    description: 'Two months free + all Pro features',
    cta: 'Start Free Trial',
    href: '/MembershipManagement',
    popular: false,
    features: [
      'Everything in Monthly, plus:',
      'Save $38 vs. monthly billing',
      'Priority feature in member search',
      'Annual career strategy session',
      'Exclusive annual member events',
    ],
  },
];

const ORG_PLANS = [
  {
    name: 'Basic',
    price: 'Free',
    period: '',
    description: 'Claim your org listing',
    cta: 'Get Started',
    href: '/Apply?intent=org',
    popular: false,
    features: [
      'Basic directory listing',
      'Public profile (limited fields)',
      'Publish posts & events',
      'Community access',
    ],
  },
  {
    name: 'Small',
    price: '$99',
    period: '/month',
    description: 'For growing campaigns and nonprofits',
    cta: 'Upgrade',
    href: '/OrgMembershipUpgrade',
    popular: false,
    features: [
      'Everything in Basic, plus:',
      'Full public profile',
      'Team page (up to 5 members)',
      '2 job posts/month',
      '1 Award nomination credit',
      'Receive RFP requests (Vendors)',
      'Donation button (Causes)',
    ],
  },
  {
    name: 'Medium',
    price: '$249',
    period: '/month',
    description: 'For established organizations',
    cta: 'Upgrade',
    href: '/OrgMembershipUpgrade',
    popular: true,
    features: [
      'Everything in Small, plus:',
      'Featured directory placement',
      '5 job posts/month',
      '2 Award nomination credits',
      '50% off Award nominations',
      'Direct lead messaging',
      'Case studies & portfolio',
      'Client testimonials',
    ],
  },
  {
    name: 'Large',
    price: '$499',
    period: '/month',
    description: 'For national organizations and PACs',
    cta: 'Upgrade',
    href: '/OrgMembershipUpgrade',
    popular: false,
    features: [
      'Everything in Medium, plus:',
      'Premium featured placement',
      'Team page (unlimited members)',
      '12 job posts/month',
      '5 Award nomination credits',
      '1 VCF booth credit',
      'GAIN Spider access',
      'Dedicated account manager',
      'Priority phone support',
    ],
  },
];

export default function Pricing() {
  const [tab, setTab] = useState('individuals');

  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Pricing | GAIN Power" />

      {/* Hero */}
      <section className="bg-black text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto font-medium">
            Everything you need to build your career or grow your organization in the progressive movement.
          </p>

          {/* Tab Toggle */}
          <div className="inline-flex items-center bg-white/10 rounded-full p-1 mt-8">
            <button
              onClick={() => setTab('individuals')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                tab === 'individuals' ? 'bg-[#12ccf7] text-black' : 'text-white/60 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" /> For Individuals
            </button>
            <button
              onClick={() => setTab('organizations')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                tab === 'organizations' ? 'bg-[#12ccf7] text-black' : 'text-white/60 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" /> For Organizations
            </button>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {(tab === 'individuals' ? MEMBER_PLANS : ORG_PLANS).map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-white rounded-2xl border-2 p-6 flex flex-col ${
                plan.popular
                  ? 'border-[#12ccf7] shadow-[4px_4px_0px_0px_#12ccf7] scale-[1.02]'
                  : 'border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#12ccf7] text-black text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-black uppercase tracking-tight text-black">{plan.name}</h3>
                <div className="mt-2">
                  <span className="text-3xl font-black text-black">{plan.price}</span>
                  <span className="text-sm text-black/50 font-medium">{plan.period}</span>
                </div>
                <p className="text-sm text-black/50 mt-1">{plan.description}</p>
              </div>

              <ul className="space-y-3 flex-1 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#00bf63] mt-0.5 shrink-0" />
                    <span className="text-sm text-black/70">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.href}
                className={`w-full py-3 rounded-full text-center text-xs font-bold uppercase tracking-wider transition-colors ${
                  plan.popular
                    ? 'bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90'
                    : plan.name === 'Free' || plan.name === 'Basic'
                    ? 'bg-white border-2 border-black text-black hover:bg-black/5'
                    : 'bg-black text-white hover:bg-black/80'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
        {tab === 'organizations' && (
          <div className="text-center mt-8">
            <p className="inline-block bg-[#bffa30]/20 border border-[#bffa30] rounded-full px-4 py-2 text-xs font-medium text-black/70">
              💰 Pay annually and save 2 months — Small $990/yr · Medium $2,490/yr · Large $4,990/yr
            </p>
          </div>
        )}
      </section>

      {/* Why Upgrade */}
      <section className="bg-black/5 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-black uppercase tracking-tight text-center mb-12">Why Members Upgrade</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 bg-[#12ccf7] border-2 border-black rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <Eye className="w-7 h-7 text-black" />
              </div>
              <h3 className="font-bold text-lg mb-2">Get Discovered</h3>
              <p className="text-sm text-black/60">Premium members appear first in search results, increasing profile views by 3x on average.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-[#bffa30] border-2 border-black rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <Zap className="w-7 h-7 text-black" />
              </div>
              <h3 className="font-bold text-lg mb-2">Move Faster</h3>
              <p className="text-sm text-black/60">Skip the line — message directly, apply instantly, and get matched with opportunities that fit.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-[#eb00b0] border-2 border-black rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <Star className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">Stand Out</h3>
              <p className="text-sm text-black/60">Premium badges, boosted content, and featured placement help you cut through the noise.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-black uppercase tracking-tight text-center mb-10">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {[
            { q: 'Can I switch plans at any time?', a: 'Absolutely. Upgrade or downgrade anytime — changes take effect at the next billing cycle.' },
            { q: 'Is there a free trial?', a: 'Yes! All paid plans come with a 14-day free trial. No credit card required to start.' },
            { q: 'What payment methods do you accept?', a: 'We accept all major credit cards via Stripe. Invoices available for annual plans.' },
            { q: 'Can I cancel anytime?', a: 'Yes. Cancel anytime with one click. Your premium features remain active until the end of your billing period.' },
            { q: 'Do you offer nonprofit discounts?', a: 'We do! Contact us for special pricing for 501(c)(3) and 501(c)(4) organizations.' },
          ].map((faq) => (
            <div key={faq.q} className="border-2 border-black rounded-xl p-5">
              <h3 className="font-bold text-black mb-1">{faq.q}</h3>
              <p className="text-sm text-black/60">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}