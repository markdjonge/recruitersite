import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Phone,
  Mail,
  Calendar,
  Plus,
  Minus,
  ShieldCheck
} from 'lucide-react';
import { contactInfo } from '../data/contact';
import { trackConversion } from '../services/ga4Service';
import { initMetaPixel, trackMetaLead, trackMetaSchedule } from '../services/metaPixelService';
import { CALENDLY_URL } from '../services/calendlyService';
import SEO from '../components/SEO';

// ============================================
// Conceptpagina voor een nieuwe dienst in ontwikkeling: Recruitment Signalen.
// Inhoud is nog concept/dummy — bedoeld als basis om op door te bouwen.
// ============================================

const MEETING_URL = CALENDLY_URL;

// Voorbeeldweergave van het soort signalen dat de dienst zou opleveren.
// Geen echte klantdata — illustratie van het productidee.
const sampleSignals = [
  {
    time: '14:02',
    company: 'Buro Noord B.V.',
    tag: 'Teamgroei',
    detail: 'Team uitgebreid met 8 FTE in de afgelopen twee maanden.'
  },
  {
    time: '13:47',
    company: 'Vantage Solutions',
    tag: 'Financiering',
    detail: 'Investeringsronde van €2,4M aangekondigd.'
  },
  {
    time: '13:22',
    company: 'Reinders Groep',
    tag: 'Nieuwe hiring manager',
    detail: 'Nieuwe Head of Talent Acquisition aangesteld.'
  },
  {
    time: '12:58',
    company: 'Polderlicht B.V.',
    tag: 'Vacature-activiteit',
    detail: 'Zes nieuwe technische functies binnen twee weken.'
  }
];

const signalCategories = [
  {
    title: 'Financiering & groei',
    detail: 'Nieuwe investeringsrondes, overnames en officiële groei-aankondigingen.'
  },
  {
    title: 'Team & organisatie',
    detail: 'Opvallende instroom van personeel of een nieuwe leidinggevende rol.'
  },
  {
    title: 'Vacature-activiteit',
    detail: 'Een plotselinge toename in openstaande functies binnen jouw niche.'
  },
  {
    title: 'Contactpersonen',
    detail: 'Wisselingen in hiring managers en beslissers die opnieuw gaan werven.'
  }
];

const steps = [
  {
    title: 'Wij stellen de signalen in',
    text: 'Samen bepalen we welke niche, regio en type signalen relevant zijn voor jouw agency.'
  },
  {
    title: 'Signalen komen binnen',
    text: 'Zodra een bedrijf in jouw doelgroep een relevant signaal vertoont, zie jij dat direct.'
  },
  {
    title: 'Jij neemt als eerste contact op',
    text: 'Je benadert de opdrachtgever met een voorsprong, nog voordat de vacature zichtbaar is.'
  }
];

const faqs = [
  {
    q: 'Wat zijn recruitment signalen precies?',
    a: 'Gebeurtenissen die vaak aan werving voorafgaan: nieuwe financiering, snelle teamgroei of een nieuwe hiring manager. Wij volgen deze signalen, zodat je als agency kunt reageren voordat een vacature officieel online staat.'
  },
  {
    q: 'Hoe verschilt dit van jullie leadgeneratie-dienst?',
    a: 'Leadgeneratie benadert hiring managers bij vacatures die al openstaan. Recruitment Signalen zit eerder in de funnel: het wijst op wervingsbehoefte vóórdat die zichtbaar is.'
  },
  {
    q: 'Wat gaat deze dienst kosten?',
    a: 'Dat bepalen we nog. De dienst is in ontwikkeling — in een kennismaking bespreken we welk model het beste past bij hoe je nu al met LinkedUp werkt.'
  },
  {
    q: 'Voor welke niches werkt dit?',
    a: 'De signalen zijn per niche en regio in te stellen, van techniek en IT tot finance en zorg. Hoe specifieker je niche, hoe scherper we kunnen filteren.'
  }
];

const RecruitmentSignalen: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', company: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [honeypot, setHoneypot] = useState('');
  const formLoadedAt = useRef<number>(Date.now());
  const utmParams = useRef<Record<string, string>>({});

  useEffect(() => {
    if (window.META_PIXEL_ID) {
      initMetaPixel(window.META_PIXEL_ID);
    }
    const params = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((key) => {
      const value = params.get(key);
      if (value) utmParams.current[key] = value;
    });
    try {
      sessionStorage.setItem('linkedup_utm', JSON.stringify(utmParams.current));
    } catch {
      // sessie-opslag niet beschikbaar; geen probleem
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const scrollToForm = () => {
    document.getElementById('lp-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const elapsedMs = Date.now() - formLoadedAt.current;
    if (honeypot !== '' || elapsedMs < 3000) {
      console.warn('Inzending geblokkeerd (spam-bescherming).');
      setSubmitSuccess(true);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(false);

    try {
      const webhookUrl = 'https://automation.linkedup.online/webhook/488010b6-178a-490a-9f1a-b218669cf39f';
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'recruitment_signalen_form',
          timestamp: new Date().toISOString(),
          ...formData,
          utm: utmParams.current
        })
      });

      if (response.ok) {
        trackConversion('recruitment_signalen_form_submission');
        trackMetaLead();
        setSubmitSuccess(true);
        setFormData({ name: '', email: '', company: '', phone: '' });
      } else {
        setSubmitError(true);
      }
    } catch (error) {
      console.error('Webhook error:', error);
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <SEO
        title="Recruitment Signalen - Weet het vóór de vacature online staat | LinkedUp"
        description="Recruitment Signalen van LinkedUp: ontdek wervingsbehoefte bij bedrijven nog vóórdat de vacature live staat. Nu in ontwikkeling — meld je aan voor vroege toegang."
        path="/recruitment-signalen"
      />

      {/* ===== Minimale header ===== */}
      <header className="py-5 border-b border-slate-100">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1 select-none">
            <span className="text-2xl font-black text-slate-900 tracking-tighter">Linked</span>
            <span className="text-2xl font-black text-brand-yellow tracking-tighter">Up</span>
          </Link>
          <a
            href={`tel:${contactInfo.phoneHref}`}
            className="flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-brand-yellow transition-colors"
          >
            <Phone size={18} />
            <span className="hidden sm:inline">{contactInfo.phone}</span>
          </a>
        </div>
      </header>

      {/* ===== Hero: tekst + product-mockup, asymmetrisch ===== */}
      <section className="bg-slate-900 text-white py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-14 items-center">

            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-yellow opacity-60"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-yellow"></span>
                </span>
                In ontwikkeling
              </div>

              <h1 className="text-4xl md:text-5xl font-black leading-[1.1] mb-6 tracking-tight">
                Weet het voordat de vacature online staat.
              </h1>

              <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-md">
                Recruitment Signalen volgt gebeurtenissen die aan werving voorafgaan — financiering,
                teamgroei, nieuwe hiring managers — zodat jouw agency als eerste binnenkomt bij de
                opdrachtgever.
              </p>

              <button
                onClick={scrollToForm}
                className="inline-flex items-center gap-2 bg-brand-yellow text-slate-900 font-black px-7 py-4 rounded-xl hover:bg-yellow-400 transition-colors"
              >
                Meld je aan voor vroege toegang <ArrowRight size={18} />
              </button>
            </div>

            {/* Product-mockup: live signalenoverzicht */}
            <div className="lg:col-span-7">
              <div className="bg-slate-800/60 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                  <span className="text-sm font-bold text-white">Signalen</span>
                  <span className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                    </span>
                    live
                  </span>
                </div>
                <div>
                  {sampleSignals.map((signal, i) => (
                    <div
                      key={i}
                      className={`flex gap-4 px-5 py-4 ${i !== 0 ? 'border-t border-white/5' : ''}`}
                    >
                      <span className="text-sm text-slate-500 tabular-nums pt-0.5 w-12 flex-shrink-0">
                        {signal.time}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-1">
                          <span className="font-bold text-white text-sm">{signal.company}</span>
                          <span className="text-xs text-brand-yellow">{signal.tag}</span>
                        </div>
                        <p className="text-sm text-slate-400 leading-snug">{signal.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Voorbeeldweergave ter illustratie — geen actuele klantdata.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Wat we monitoren: editoriale tweedeling, geen iconenkaarten ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-x-12 gap-y-10">
            <div className="md:col-span-4">
              <h2 className="text-3xl md:text-4xl font-black leading-tight mb-4">
                Wat we monitoren
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Vier soorten signalen vormen samen een vroeg beeld van wervingsbehoefte bij een bedrijf.
                Welke daarvan het zwaarst meewegen, stemmen we af op jouw niche.
              </p>
            </div>

            <div className="md:col-span-8">
              {signalCategories.map((cat, i) => (
                <div
                  key={i}
                  className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 py-6 ${
                    i !== 0 ? 'border-t border-slate-200' : ''
                  }`}
                >
                  <h3 className="font-bold text-slate-900 sm:w-56 flex-shrink-0">{cat.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{cat.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Van signaal naar gesprek: tijdlijn-rail ===== */}
      <section className="py-20 md:py-28 bg-brand-gray">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black leading-tight mb-16 max-w-lg">
            Van signaal naar gesprek
          </h2>

          <div className="relative grid md:grid-cols-3 gap-10 md:gap-8">
            <div
              className="hidden md:block absolute top-[7px] left-[16.6%] right-[16.6%] h-px bg-slate-300"
              aria-hidden="true"
            ></div>

            {steps.map((step, i) => (
              <div key={i} className="relative">
                <div className="flex md:block items-center gap-4 mb-4">
                  <div className="relative z-10 w-4 h-4 rounded-full bg-slate-900 flex-shrink-0"></div>
                  <span className="md:hidden text-sm font-bold text-slate-500">Stap {i + 1}</span>
                </div>
                <h3 className="font-black text-lg mb-2">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ: gescheiden lijst, geen kaarten ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6 max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-black mb-10">Veelgestelde vragen</h2>
          <div>
            {faqs.map((faq, i) => (
              <div key={i} className={i !== 0 ? 'border-t border-slate-200' : ''}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-start justify-between gap-6 py-6 text-left"
                  aria-expanded={openFaq === i}
                >
                  <span className="font-bold text-slate-900">{faq.q}</span>
                  {openFaq === i ? (
                    <Minus size={18} className="flex-shrink-0 mt-1 text-slate-400" />
                  ) : (
                    <Plus size={18} className="flex-shrink-0 mt-1 text-slate-400" />
                  )}
                </button>
                {openFaq === i && (
                  <p className="text-slate-600 leading-relaxed pb-6 -mt-2 max-w-xl">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Vroege toegang: enige formuliermoment ===== */}
      <section className="py-20 md:py-28 bg-slate-900 text-white">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-5">
              <h2 className="text-3xl md:text-4xl font-black leading-tight mb-4">
                Meld je aan voor vroege toegang.
              </h2>
              <p className="text-slate-300 leading-relaxed mb-8">
                Recruitment Signalen is nog in ontwikkeling. Laat je gegevens achter en we nemen
                contact op zodra we met de eerste agencies gaan testen.
              </p>
              <div className="space-y-3">
                <a
                  href={`tel:${contactInfo.phoneHref}`}
                  className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors"
                >
                  <Phone size={16} /> {contactInfo.phone}
                </a>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors"
                >
                  <Mail size={16} /> {contactInfo.email}
                </a>
                <a
                  href={MEETING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMetaSchedule()}
                  className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors"
                >
                  <Calendar size={16} /> Plan direct een gesprek
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div id="lp-form" className="bg-white text-slate-900 rounded-2xl p-8 scroll-mt-8">
                {submitSuccess ? (
                  <div className="py-6">
                    <div className="bg-brand-yellow w-12 h-12 rounded-full flex items-center justify-center mb-5">
                      <Check size={24} className="text-slate-900" strokeWidth={3} />
                    </div>
                    <h3 className="text-xl font-black mb-2">Aanmelding ontvangen</h3>
                    <p className="text-slate-600">
                      We nemen contact op zodra er plek is in de eerste testgroep.
                    </p>
                  </div>
                ) : (
                  <>
                    {submitError && (
                      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-sm font-medium">
                        Er ging iets mis. Probeer het opnieuw of bel ons op {contactInfo.phone}.
                      </div>
                    )}
                    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Je naam *"
                        required
                        className="w-full bg-brand-gray border-2 border-transparent p-4 rounded-xl font-medium focus:outline-none focus:border-brand-yellow transition-colors"
                      />
                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Naam van je agency *"
                        required
                        className="w-full bg-brand-gray border-2 border-transparent p-4 rounded-xl font-medium focus:outline-none focus:border-brand-yellow transition-colors"
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Zakelijk e-mailadres *"
                        required
                        className="w-full bg-brand-gray border-2 border-transparent p-4 rounded-xl font-medium focus:outline-none focus:border-brand-yellow transition-colors sm:col-span-2"
                      />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Telefoonnummer (optioneel)"
                        className="w-full bg-brand-gray border-2 border-transparent p-4 rounded-xl font-medium focus:outline-none focus:border-brand-yellow transition-colors sm:col-span-2"
                      />

                      <div
                        aria-hidden="true"
                        style={{ position: 'absolute', left: '-9999px', top: '-9999px', height: 0, overflow: 'hidden' }}
                      >
                        <label>
                          Website
                          <input
                            type="text"
                            name="website"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="sm:col-span-2 w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isSubmitting ? 'Versturen...' : 'Meld je aan'} <ArrowRight size={18} />
                      </button>
                      <p className="sm:col-span-2 text-center text-slate-400 text-xs flex items-center justify-center gap-1">
                        <ShieldCheck size={14} /> 100% vrijblijvend. Wij verkopen je data nooit door.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Minimale footer ===== */}
      <footer className="bg-white text-slate-500 py-8 border-t border-slate-100">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} {contactInfo.company} · KvK {contactInfo.kvk}</p>
          <Link to="/" className="hover:text-slate-900 transition-colors">Naar de website</Link>
        </div>
      </footer>
    </div>
  );
};

export default RecruitmentSignalen;
