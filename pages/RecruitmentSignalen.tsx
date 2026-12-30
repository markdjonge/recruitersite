import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Phone,
  Mail,
  Calendar,
  Radar,
  Bell,
  TrendingUp,
  ShieldCheck,
  ChevronDown,
  Star
} from 'lucide-react';
import { contactInfo } from '../data/contact';
import { trackConversion } from '../services/ga4Service';
import { initMetaPixel, trackMetaLead, trackMetaSchedule } from '../services/metaPixelService';
import SEO from '../components/SEO';

// ============================================
// TESTVERSIE LANDINGSPAGINA: Recruitment Signalen
// Nieuwe dienst in ontwikkeling — pas teksten gerust aan, alles is dummy content
// ============================================

import { CALENDLY_URL } from '../services/calendlyService';

const MEETING_URL = CALENDLY_URL;

const RecruitmentSignalen: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', company: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Bot-bescherming
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAt = useRef<number>(Date.now());

  // UTM-parameters voor campagne-tracking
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

  const faqs = [
    {
      q: 'Wat zijn recruitment signalen precies?',
      a: 'Recruitment signalen zijn gebeurtenissen die aangeven dat een bedrijf binnenkort gaat werven: nieuwe funding, snelle teamgroei, een nieuwe hiring manager, of toename in vacature-activiteit. Wij monitoren deze signalen continu, zodat jij als agency als eerste kunt reageren, nog vóór de vacature officieel online staat.'
    },
    {
      q: 'Hoe verschilt dit van jullie leadgeneratie-dienst?',
      a: 'Leadgeneratie benadert actief hiring managers met reeds openstaande vacatures. Recruitment Signalen werkt eerder in de funnel: het signaleert wervingsbehoefte vóórdat die zichtbaar is, zodat jouw agency met een voorsprong kan binnenkomen bij de opdrachtgever.'
    },
    {
      q: 'Wat kost deze dienst?',
      a: 'Recruitment Signalen is nog in ontwikkeling. In de gratis strategiesessie bespreken we welk model het beste past: een vast abonnement per signaalstroom of een no cure no pay-variant, vergelijkbaar met onze andere diensten.'
    },
    {
      q: 'Voor welke niches werkt dit?',
      a: 'De signalen zijn te configureren per niche en regio, van techniek en IT tot finance en zorg. Hoe specifieker jouw niche, hoe scherper we de signalen kunnen afstemmen.'
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <SEO
        title="Recruitment Signalen - Weet het vóór de vacature online staat | LinkedUp"
        description="Recruitment Signalen van LinkedUp: ontdek wervingsbehoefte bij bedrijven nog vóórdat de vacature live staat. Vraag een gratis strategiesessie aan."
        path="/recruitment-signalen"
      />

      {/* ===== Minimale header (geen menu = geen afleiding) ===== */}
      <header className="bg-white py-5 border-b border-slate-100">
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

      {/* ===== Hero + formulier (boven de vouw) ===== */}
      <section className="bg-slate-900 text-white py-16 md:py-20 relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-brand-yellow/10 rounded-full blur-3xl"></div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Tekst links */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-yellow text-slate-900 text-sm font-bold mb-6">
                <Radar size={16} />
                <span>Nieuw: Recruitment Signalen</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6">
                Weet het <span className="text-brand-yellow">vóórdat de vacature online staat.</span>
              </h1>
              <p className="text-lg text-slate-300 mb-8 leading-relaxed">
                LinkedUp monitoort continu de signalen die aan werving voorafgaan: funding, teamgroei, nieuwe hiring managers en marktbeweging in jouw niche. Zo ben jij als agency altijd als eerste in beeld bij de opdrachtgever.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  'Vroegtijdige signalen, vóór de vacature live staat',
                  'Signalen afgestemd op jouw specialisme en regio',
                  'Direct een melding zodra een kans ontstaat',
                  'In ontwikkeling: vraag nu een gratis intake aan'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-200">
                    <Check size={20} className="text-brand-yellow flex-shrink-0 mt-0.5" strokeWidth={3} />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>

              {/* Social proof cijfers (testdata) */}
              <div className="flex gap-8 border-t border-white/10 pt-6">
                <div>
                  <p className="text-3xl font-black text-brand-yellow">Nieuw</p>
                  <p className="text-sm text-slate-400">Dienst in ontwikkeling</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-brand-yellow">24/7</p>
                  <p className="text-sm text-slate-400">Signalen monitoring</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-brand-yellow">4,9/5</p>
                  <p className="text-sm text-slate-400 flex items-center gap-1">
                    <Star size={14} className="text-brand-yellow fill-brand-yellow" /> Klantscore LinkedUp
                  </p>
                </div>
              </div>
            </div>

            {/* Formulier rechts */}
            <div id="lp-form" className="bg-white text-slate-900 rounded-3xl p-8 shadow-2xl scroll-mt-8">
              {submitSuccess ? (
                <div className="text-center py-10">
                  <div className="flex justify-center mb-6">
                    <div className="bg-brand-yellow p-4 rounded-full">
                      <Check size={40} className="text-slate-900" strokeWidth={3} />
                    </div>
                  </div>
                  <h3 className="text-2xl font-black mb-3">Aanvraag ontvangen!</h3>
                  <p className="text-slate-600 mb-6">
                    We nemen binnen 24 uur contact met je op. Wil je niet wachten?
                  </p>
                  <a
                    href={MEETING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackMetaSchedule()}
                    className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full font-bold hover:bg-slate-800 transition-colors"
                  >
                    <Calendar size={18} /> Plan direct een gesprek
                  </a>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-black mb-2">Vraag een gratis intake aan</h2>
                  <p className="text-slate-600 mb-6 text-sm">
                    Ontdek als eerste hoe Recruitment Signalen voor jouw niche kan werken.
                  </p>

                  {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-sm font-medium">
                      Er ging iets mis. Probeer het opnieuw of bel ons op {contactInfo.phone}.
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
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
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Zakelijk e-mailadres *"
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
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Telefoonnummer (optioneel)"
                      className="w-full bg-brand-gray border-2 border-transparent p-4 rounded-xl font-medium focus:outline-none focus:border-brand-yellow transition-colors"
                    />

                    {/* Honeypot: onzichtbaar voor mensen */}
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
                      className="w-full bg-brand-yellow text-slate-900 font-black text-lg py-4 rounded-xl hover:bg-yellow-400 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Versturen...' : 'Vraag gratis intake aan'} <ArrowRight size={20} />
                    </button>
                    <p className="text-center text-slate-400 text-xs flex items-center justify-center gap-1">
                      <ShieldCheck size={14} /> 100% vrijblijvend. Wij verkopen je data nooit door.
                    </p>
                  </form>

                  <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                    <p className="text-sm text-slate-500 mb-3">Liever direct een moment inplannen?</p>
                    <a
                      href={MEETING_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackMetaSchedule()}
                      className="inline-flex items-center gap-2 font-bold text-slate-900 hover:text-brand-yellow transition-colors"
                    >
                      <Calendar size={18} /> Plan een gesprek in mijn agenda
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Hoe het werkt ===== */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-4">Zo werkt het</h2>
          <p className="text-center text-slate-600 mb-14 max-w-2xl mx-auto">
            Van signaal tot gesprek, in drie stappen.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Radar size={28} className="text-slate-900" />,
                title: '1. Signalen monitoren',
                text: 'Wij volgen continu bronnen zoals funding-nieuws, teamgroei en LinkedIn-activiteit binnen jouw niche en regio.'
              },
              {
                icon: <Bell size={28} className="text-slate-900" />,
                title: '2. Jij krijgt een melding',
                text: 'Zodra een relevant signaal wijst op aankomende werving, ontvang jij direct een notificatie met context.'
              },
              {
                icon: <TrendingUp size={28} className="text-slate-900" />,
                title: '3. Jij bent als eerste binnen',
                text: 'Jij benadert de opdrachtgever met een voorsprong, nog voordat concurrerende bureaus de vacature zien.'
              }
            ].map((step, i) => (
              <div key={i} className="bg-brand-gray p-8 rounded-2xl text-center">
                <div className="bg-brand-yellow w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  {step.icon}
                </div>
                <h3 className="font-black text-lg mb-3">{step.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Testimonial (testdata) ===== */}
      <section className="py-16 bg-brand-gray">
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={22} className="text-brand-yellow fill-brand-yellow" />
            ))}
          </div>
          <blockquote className="text-xl md:text-2xl font-bold text-slate-900 mb-6 leading-relaxed">
            "Testimonial placeholder: we zaten al aan tafel bij een opdrachtgever voordat de vacature zelfs maar online stond. Dat is de voorsprong die telt."
          </blockquote>
          <p className="font-bold text-slate-900">Naam Klant</p>
          <p className="text-sm text-slate-500">Eigenaar, Recruitment Agency (test)</p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">Veelgestelde vragen</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-left font-bold hover:bg-brand-gray transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={20}
                    className={`flex-shrink-0 ml-4 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-slate-600 text-sm leading-relaxed animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Laatste CTA ===== */}
      <section className="py-20 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-brand-yellow/10 rounded-full blur-3xl"></div>
        <div className="container mx-auto px-6 relative z-10">
          <h2 className="text-3xl md:text-4xl font-black mb-4">Als eerste op de hoogte zijn?</h2>
          <p className="text-slate-300 mb-8 max-w-xl mx-auto">
            Vraag een gratis intake aan en ontdek hoe Recruitment Signalen jouw agency een voorsprong geeft.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={scrollToForm}
              className="bg-brand-yellow text-slate-900 font-black px-10 py-4 rounded-full hover:bg-yellow-400 transition-all shadow-xl flex items-center justify-center gap-2"
            >
              Vraag gratis intake aan <ArrowRight size={20} />
            </button>
            <a
              href={MEETING_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMetaSchedule()}
              className="bg-white/10 border border-white/20 text-white font-bold px-10 py-4 rounded-full hover:bg-white/20 transition-all flex items-center justify-center gap-2"
            >
              <Calendar size={20} /> Plan direct een gesprek
            </a>
          </div>
        </div>
      </section>

      {/* ===== Minimale footer ===== */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-white/10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} {contactInfo.company} · KvK {contactInfo.kvk}</p>
          <div className="flex items-center gap-6">
            <a href={`tel:${contactInfo.phoneHref}`} className="hover:text-brand-yellow transition-colors flex items-center gap-2">
              <Phone size={14} /> {contactInfo.phone}
            </a>
            <a href={`mailto:${contactInfo.email}`} className="hover:text-brand-yellow transition-colors flex items-center gap-2">
              <Mail size={14} /> {contactInfo.email}
            </a>
            <Link to="/" className="hover:text-brand-yellow transition-colors">Naar de website</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RecruitmentSignalen;
