import React from 'react';
import SEO from '../components/SEO';

const AntiSpam: React.FC = () => {
  return (
    <div className="pt-32 pb-20">
      <SEO
        title="Anti-Spam & Acceptable Email Policy | LinkedUp"
        description="LinkedUp's Anti-Spam & Acceptable Email Policy governs all outbound electronic communications from LinkedUp and linkduponline.net. Report abuse to mark@linkduponline.net."
        path="/anti-spam-policy"
      />
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="bg-white border border-slate-200 rounded-3xl p-10 md:p-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Anti-Spam & Acceptable Email Policy
          </h1>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Scope & Coverage</h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              This policy governs all outbound electronic communications transmitted by or on behalf of LinkedUp and all auxiliary communication domains operated by the organization, specifically including linkduponline.net and linkedup-online.com.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Strict Prohibition of Unsolicited Commercial Email (Spam)</h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              LinkedUp strictly prohibits the advertising, promotion, or operation of our organization, services, or domains through unsolicited commercial email (spam). This policy applies to all internal team members, contractors, external marketing partners, and third-party affiliates.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Standards for Outbound Communications</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-4">
              All electronic communications referencing or originating from linkduponline.net must:
            </p>
            <ul className="space-y-3 text-lg text-slate-600 leading-relaxed list-disc pl-6">
              <li>Consist exclusively of direct, 1-to-1 professional B2B correspondence.</li>
              <li>Contain zero deceptive headers, forged sender data, or obfuscated link redirects.</li>
              <li>Accurately state sender identity and valid corporate contact details.</li>
              <li>Promptly honor all opt-out or removal requests.</li>
            </ul>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Enforcement & Abuse Reporting</h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-4">
              Any violation of this policy by staff or partners results in immediate revocation of sending privileges. Suspected abuse or unsolicited messages referencing linkduponline.net may be reported directly to our postmaster team at:
            </p>
            <div className="bg-brand-gray rounded-2xl p-6">
              <p className="text-lg font-bold text-slate-900">
                Email: <a href="mailto:mark@linkduponline.net" className="text-brand-yellow hover:underline">mark@linkduponline.net</a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AntiSpam;
