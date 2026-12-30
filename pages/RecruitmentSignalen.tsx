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
// Conceptpagina voor een nieuwe, zelfstandige dienst: "Voorsprong"
// (early-signal recruitment). Werknaam — nog niet definitief.
// Gebaseerd op briefing 30-12-2026. Cijfers zijn bewust NIET ingevuld:
// de briefing markeert die expliciet als onbevestigde placeholders.
// ============================================

const MEETING_URL = CALENDLY_URL;

// Voorbeeldweergave van het type signaal dat de dienst zou opleveren.
// Geanonimiseerd en illustratief — geen echte kandidaten.
const sampleSignals = [
  {
    id: 'Kandidaat #482',
    role: 'Senior DevOps Engineer',
    region: 'Regio Rotterdam',
    strength: 'Hoog',
    detail: 'Signaal voor het eerst waargenomen 2 dagen geleden.'
  },
  {
    id: 'Kandidaat #119',
    role: 'Financieel Analist',
    region: 'Regio Utrecht',
    strength: 'Gemiddeld',
    detail: 'Signaal voor het eerst waargenomen 5 dagen geleden.'
  },
  {
    id: 'Kandidaat #803',
    role: 'Projectleider Bouw',
    region: 'Regio Eindhoven',
    strength: 'Hoog',
    detail: 'Signaal voor het eerst waargenomen vandaag.'
  },
  {
    id: 'Kandidaat #256',
    role: 'UX Designer',
    region: 'Regio Amsterdam',
    strength: 'Gemiddeld',
    detail: 'Signaal voor het eerst waargenomen een week geleden.'
  }
];

const applications = [
  {
    title: 'Nieuwe kandidaten ontdekken',
    text: 'Wij signaleren wie er buiten jouw bestaande pool waarschijnlijk binnenkort openstaat voor een overstap.'
  },
  {
    title: 'Bestaande pool doorlichten',
    text: 'Wij screenen je eigen kandidaten- of klantenbestand op wie als eerste benaderd moet worden.'
  }
];

const deliveryOptions = [
  {
    title: 'Losse lijsten',
    text: 'Periodieke rapportages met gesignaleerde kandidaten, aangeleverd als overzicht.'
  },
  {
    title: 'Agent-koppeling',
    text: 'Signalen ontsloten via een AI-agent waar je direct mee kunt werken.'
  },
  {
    title: 'ATS-integratie',
    text: 'Signalen rechtstreeks verwerkt in je bestaande ATS: kandidaten automatisch gemarkeerd of geprioriteerd.'
  }
];

const audiences = [
  'In-house recruiters en recruitmentteams met moeilijk vervulbare of schaarse functies',
  'Recruitment agencies die klanten een aantoonbare voorsprong willen bieden op concurrerende bureaus',
  'Teams die willen overstappen van vacatures plaatsen en wachten naar pro-actief benaderen'
];

const benefits = [
  {
    title: 'First-mover edge',
    text: 'Je benadert kandidaten voordat ze zichtbaar worden voor de rest van de markt — vóór andere recruiters en bureaus dezelfde kandidaat vinden.'
  },
  {
    title: 'Hogere en snellere plaatsingsratio',
    text: 'Vroeg in het proces zitten betekent meer tijd voor een goed gesprek en match, en dus meer succesvolle plaatsingen per vacature.'
  },
  {
    title: 'Minder tijd per openstaande vacature',
    text: 'Vacatures worden sneller ingevuld omdat je niet hoeft te wachten tot kandidaten zelf actief gaan solliciteren.'
  }
];

const resultMetrics = [
  'Gemiddelde voorsprong t.o.v. moment van actief zoeken',
  'Snellere plaatsing dan gemiddeld',
  'Hogere match- en plaatsingsratio',
  'Aantal klanten en pilotdeelnemers'
];

const faqs = [
  {
    q: 'Hoe weten jullie wie binnenkort openstaat voor een overstap?',
    a: 'We herkennen gedragspatronen die doorgaans aan die fase voorafgaan, via vroegtijdige, data-gedreven signalering. De exacte werkwijze — welke bronnen en techniek — delen we niet extern. Wel het resultaat: eerder weten, eerder kunnen handelen.'
  },
  {
    q: 'Werkt dit ook binnen onze eigen kandidatenpool?',
    a: 'Ja. Naast het ontdekken van nieuwe kandidaten buiten je bestand, kunnen we ook je bestaande pool doorlichten op wie er als eerste benaderd zou moeten worden.'
  },
  {
    q: 'Hoe ontvangen we de signalen?',
    a: 'Dat kan op drie manieren: als periodieke lijst, via een AI-agent waar je direct mee werkt, of rechtstreeks verwerkt in je bestaande ATS.'
  },
  {
    q: 'Is dit onderdeel van jullie andere diensten?',
    a: 'Nee. Dit is een zelfstandige dienst, los van leadgeneratie, sourcing en automation & AI.'
  },
  {
    q: 'Wat kost het?',
    a: 'Het prijsmodel ligt nog niet vast. In een kennismakingsgesprek bekijken we wat past bij jouw situatie.'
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
          type: 'voorsprong_form',
          timestamp: new Date().toISOString(),
          ...formData,
          utm: utmParams.current
        })
      });

      if (response.ok) {
        trackConversion('voorsprong_form_submission');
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
        title="Voorsprong - Early-signal recruitment | LinkedUp"
        description="Voorsprong signaleert welke kandidaten binnenkort openstaan voor een overstap, nog voordat ze dat zelf kenbaar maken. Early-signal recruitment van LinkedUp."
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

      {/* ===== Hero ===== */}
      <section className="bg-slate-900 text-white py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-14 items-center">

            <div className="lg:col-span-5">
              <p className="text-sm text-slate-400 mb-6">Voorsprong · early-signal recruitment · in ontwikkeling</p>

              <h1 className="text-4xl md:text-5xl font-black leading-[1.1] mb-6 tracking-tight">
                Benader kandidaten vóórdat de rest van de markt ze ziet.
              </h1>

              <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-md">
                De meeste kanalen wachten tot een kandidaat zichzelf actief "open to work" zet —
                op dat moment is de concurrentie al begonnen. Voorsprong herkent de signalen die
                daaraan voorafgaan, zodat jij eerder weet wie er binnenkort open staat voor een
                overstap.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-2 bg-brand-yellow text-slate-900 font-black px-7 py-4 rounded-xl hover:bg-yellow-400 transition-colors"
                >
                  Plan een kennismaking <ArrowRight size={18} />
                </button>
              </div>
            </div>

            {/* Product-mockup: signalenoverzicht op kandidaatniveau */}
            <div className="lg:col-span-7">
              <div className="bg-slate-800/60 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                  <span className="text-sm font-bold text-white">Gesignaleerde kandidaten</span>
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
                      className={`flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 py-4 ${
                        i !== 0 ? 'border-t border-white/5' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-1">
                          <span className="font-bold text-white text-sm">{signal.id}</span>
                          <span className="text-sm text-slate-400">{signal.role}</span>
                        </div>
                        <p className="text-sm text-slate-500">{signal.region} · {signal.detail}</p>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                          signal.strength === 'Hoog'
                            ? 'bg-brand-yellow/15 text-brand-yellow'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        Signaal: {signal.strength}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Voorbeeldweergave ter illustratie — geanonimiseerd, geen echte kandidaten.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Hoe het werkt (hoofdlijnen, geen mechanisme) ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-x-12 gap-y-6">
            <div className="md:col-span-4">
              <h2 className="text-3xl md:text-4xl font-black leading-tight">Hoe het werkt</h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-slate-600 leading-relaxed max-w-2xl">
                Wij analyseren gedragssignalen die doorgaans aan de "open to work"-fase voorafgaan en
                herkennen daarin patronen die wijzen op een naderende overstap. Daardoor weten we wie
                waarschijnlijk binnenkort openstaat, nog voordat die persoon dit zelf publiekelijk maakt.
                De exacte signalen en techniek zijn onderdeel van onze werkwijze en worden niet extern
                gedeeld — wel het resultaat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Twee toepassingen ===== */}
      <section className="py-20 md:py-28 bg-brand-gray">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black leading-tight mb-12 max-w-lg">
            Op twee manieren inzetbaar
          </h2>
          <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
            {applications.map((app, i) => (
              <div key={i} className="md:border-l md:border-slate-300 md:pl-8">
                <h3 className="font-black text-xl mb-3">{app.title}</h3>
                <p className="text-slate-600 leading-relaxed">{app.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Leveringsvormen ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-x-12 gap-y-10">
            <div className="md:col-span-4">
              <h2 className="text-3xl md:text-4xl font-black leading-tight mb-4">Hoe je het ontvangt</h2>
              <p className="text-slate-600 leading-relaxed">
                Van eenvoudig tot volledig geïntegreerd in je bestaande werkwijze.
              </p>
            </div>
            <div className="md:col-span-8">
              {deliveryOptions.map((opt, i) => (
                <div
                  key={i}
                  className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 py-6 ${
                    i !== 0 ? 'border-t border-slate-200' : ''
                  }`}
                >
                  <h3 className="font-bold text-slate-900 sm:w-48 flex-shrink-0">{opt.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{opt.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Voor wie ===== */}
      <section className="py-20 md:py-28 bg-brand-gray">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-x-12 gap-y-6">
            <div className="md:col-span-4">
              <h2 className="text-3xl md:text-4xl font-black leading-tight">Voor wie</h2>
            </div>
            <div className="md:col-span-8">
              <ul className="space-y-5">
                {audiences.map((a, i) => (
                  <li key={i} className="flex gap-3 text-slate-700 leading-relaxed">
                    <Check size={20} className="text-slate-900 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Voordelen ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black leading-tight mb-12">Waarom eerder weten wint</h2>
          <div>
            {benefits.map((b, i) => (
              <div
                key={i}
                className={`grid sm:grid-cols-12 gap-x-8 gap-y-2 py-7 ${i !== 0 ? 'border-t border-slate-200' : ''}`}
              >
                <h3 className="sm:col-span-4 font-black text-lg">{b.title}</h3>
                <p className="sm:col-span-8 text-slate-600 leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Resultaten: eerlijk, geen verzonnen cijfers ===== */}
      <section className="py-20 md:py-28 bg-slate-900 text-slate-300">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-x-12 gap-y-8">
            <div className="md:col-span-4">
              <h2 className="text-3xl md:text-4xl font-black leading-tight text-white mb-4">Resultaten</h2>
              <p className="leading-relaxed">
                Voorsprong draait momenteel een pilotfase. Onderstaande cijfers meten we zodra er
                voldoende data is — we publiceren geen aannames.
              </p>
            </div>
            <div className="md:col-span-8">
              {resultMetrics.map((metric, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-6 py-5 ${i !== 0 ? 'border-t border-white/10' : ''}`}
                >
                  <span className="font-medium text-white">{metric}</span>
                  <span className="text-sm text-slate-500 flex-shrink-0">Volgt na pilot</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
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

      {/* ===== Kennismaking: enige formuliermoment ===== */}
      <section className="py-20 md:py-28 bg-brand-gray">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-5">
              <h2 className="text-3xl md:text-4xl font-black leading-tight mb-4">
                Plan een kennismaking.
              </h2>
              <p className="text-slate-600 leading-relaxed mb-8">
                Voorsprong is nog in ontwikkeling. Laat je gegevens achter voor een vrijblijvend
                gesprek over een demo of proefperiode.
              </p>
              <div className="space-y-3">
                <a
                  href={`tel:${contactInfo.phoneHref}`}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <Phone size={16} /> {contactInfo.phone}
                </a>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <Mail size={16} /> {contactInfo.email}
                </a>
                <a
                  href={MEETING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMetaSchedule()}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <Calendar size={16} /> Plan direct een gesprek
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div id="lp-form" className="bg-white rounded-2xl p-8 scroll-mt-8">
                {submitSuccess ? (
                  <div className="py-6">
                    <div className="bg-brand-yellow w-12 h-12 rounded-full flex items-center justify-center mb-5">
                      <Check size={24} className="text-slate-900" strokeWidth={3} />
                    </div>
                    <h3 className="text-xl font-black mb-2">Aanvraag ontvangen</h3>
                    <p className="text-slate-600">
                      We nemen contact op om een moment voor een kennismaking in te plannen.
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
                        placeholder="Naam van je organisatie *"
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
                        {isSubmitting ? 'Versturen...' : 'Plan een kennismaking'} <ArrowRight size={18} />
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
