/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Globe2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Building,
  Link as LinkIcon,
  FileText,
  Download,
  AlertCircle,
  Video,
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { getVisitorAttribution } from '../utils/visitorTracker';
import { getAnalyticsSessionId, track } from '../analytics/analytics';
import {
  QUALIFICATION_STEPS,
  SUPPORTED_TIMEZONES,
  generateMockAvailability,
  generateIcsContent,
  DayAvailability,
} from '../data/bookingConfig';

interface BookCallPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

export const BookCallPage: React.FC<BookCallPageProps> = ({ lang, onNavigate }) => {
  const isEn = lang === 'en';

  // Wizard state: 1 to 4 = Qualification questions, 5 = Date/Time selection, 6 = Client & Project Data, 7 = Confirmation
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form Data State
  const [answers, setAnswers] = useState<Record<string, string>>({
    service: 'seo-technical',
    market: 'morocco',
    budget: 'growth',
    timeline: 'immediate',
  });

  const [clientData, setClientData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    websiteUrl: '',
    projectNotes: '',
  });

  // Calendar State
  const [selectedTimezone, setSelectedTimezone] = useState<string>('Africa/Casablanca');
  const [availableDays, setAvailableDays] = useState<DayAvailability[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isBooked, setIsBooked] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Read URL params (e.g. from Pricing page transfer)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const pkg = params.get('package');
      if (pkg) {
        if (pkg.includes('starter')) {
          setAnswers((prev) => ({ ...prev, service: 'seo-local', budget: 'starter' }));
        } else if (pkg.includes('growth')) {
          setAnswers((prev) => ({ ...prev, service: 'seo-technical', budget: 'growth' }));
        } else if (pkg.includes('enterprise')) {
          setAnswers((prev) => ({ ...prev, service: 'seo-international', budget: 'scale' }));
        } else if (pkg.includes('web')) {
          setAnswers((prev) => ({ ...prev, service: 'web-development', budget: 'fixed-project' }));
        }
      }
    }

    const days = generateMockAvailability();
    setAvailableDays(days);
    if (days.length > 0) {
      setSelectedDate(days[0].date);
      const firstAvailableSlot = days[0].slots.find((s) => s.available);
      if (firstAvailableSlot) {
        setSelectedTime(firstAvailableSlot.time);
      }
    }
  }, []);

  const totalSteps = 6;

  const handleSelectOption = (stepId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [stepId]: value }));
  };

  const validateClientData = () => {
    const errors: Record<string, string> = {};
    if (!clientData.fullName.trim()) {
      errors.fullName = isEn ? 'Full name is required' : 'Le nom et prénom sont obligatoires';
    }
    if (!clientData.email.trim() || !clientData.email.includes('@')) {
      errors.email = isEn ? 'A valid business email is required' : 'Un email professionnel valide est obligatoire';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = async () => {
    if (currentStep === 5) {
      // Moving to client data step
      setCurrentStep(6);
      return;
    }

    if (currentStep === 6) {
      // Validate client form
      if (!validateClientData()) return;

      setIsSubmitting(true);
      setFormErrors({});

      // Normalize website URL if entered without protocol
      let normalizedUrl = clientData.websiteUrl.trim();
      if (normalizedUrl && !normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }

      // Submit lead with full visitor attribution
      const attr = getVisitorAttribution();
      const combinedMessage = [
        clientData.projectNotes ? `Note projet : ${clientData.projectNotes}` : '',
        `Marché cible : ${answers.market || 'Non spécifié'}`,
        `Budget envisagé : ${answers.budget || 'Non spécifié'}`,
        `Délai : ${answers.timeline || 'Non spécifié'}`,
        `Date souhaitée : ${selectedDate} à ${selectedTime} (${selectedTimezone})`
      ].filter(Boolean).join('\n');

      track('contact_form_submit', { form: 'book_call', service: answers.service || '' });
      try {
        const res = await fetch('/api/v1/client-leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: clientData.fullName.trim(),
            email: clientData.email.trim(),
            phone: clientData.phone.trim() || undefined,
            websiteUrl: normalizedUrl || undefined,
            company: clientData.company.trim() || undefined,
            serviceInterest: answers.service || 'Stratégie & Diagnostic SEO',
            goals: `${answers.market || ''} - ${answers.budget || ''}`.trim() || undefined,
            message: combinedMessage.length >= 5 ? combinedMessage : 'Demande de consultation directe via le calendrier.',
            consentGranted: true,
            sourcePage: attr.sourcePage,
            referrer: attr.referrer,
            landingPage: attr.landingPage,
            utmSource: attr.utmSource,
            utmMedium: attr.utmMedium,
            utmCampaign: attr.utmCampaign,
            userJourney: attr.userJourney,
            analyticsSessionId: getAnalyticsSessionId()
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || (isEn ? 'Submission failed. Please verify your details.' : 'Échec de soumission. Veuillez vérifier vos coordonnées.'));
        }

        // Conversion only once the server has stored the request.
        track('contact_form_success', { form: 'book_call', service: answers.service || '', budget: answers.budget || '' });
        setIsBooked(true);
      } catch (err: any) {
        setFormErrors({ submit: err?.message || (isEn ? 'Connection issue. Please retry.' : 'Problème de connexion. Veuillez réessayer.') });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // The booking flow is a multi-step widget (no <form>): leaving step 1 means the visitor started it.
    if (currentStep === 1) track('contact_form_start', { form: 'book_call' });
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleDownloadIcs = () => {
    const icsString = generateIcsContent({
      name: clientData.fullName || 'Client',
      email: clientData.email,
      date: selectedDate,
      time: selectedTime,
      service: answers.service,
      website: clientData.websiteUrl,
    });

    const blob = new Blob([icsString], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `consultation-yassine-chouraichi-${selectedDate}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] pt-1 sm:pt-2 pb-20 sm:pb-28">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[130px]" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation with Tight Clean Header Spacing */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-2 text-xs font-medium text-[#525650] mb-3 sm:mb-4"
        >
          <a
            href={isEn ? '/en/' : '/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/' : '/');
            }}
            className="hover:text-[#171916] transition-colors"
          >
            {isEn ? 'Home' : 'Accueil'}
          </a>
          <span className="text-[#5F635B]">/</span>
          <a
            href={pricingPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(pricingPath);
            }}
            className="hover:text-[#171916] transition-colors"
          >
            {isEn ? 'Pricing' : 'Tarifs'}
          </a>
          <span className="text-[#5F635B]">/</span>
          <span className="text-[#171916] font-semibold">
            {isEn ? 'Book a Consultation' : 'Réserver une Consultation'}
          </span>
        </nav>

        {!isBooked ? (
          <div>
            {/* Header Block */}
            <div className="text-center max-w-3xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-semibold tracking-wide uppercase mb-4">
                <Video className="w-3.5 h-3.5 text-[#276A3C]" />
                <span>
                  {isEn
                    ? 'Free 30-Minute Consultation · Google Meet'
                    : 'Consultation Gratuite (30 min) · Visioconférence'}
                </span>
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-[#171916] tracking-tight mb-4">
                {isEn ? (
                  <>
                    Let’s Inspect Your Platform and{' '}
                    <span className="text-[#276A3C]">Define Your Growth Priorities.</span>
                  </>
                ) : (
                  <>
                    Analysons Votre Plateforme et{' '}
                    <span className="text-[#276A3C]">Définissons Vos Priorités Commerciales.</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-[#525650] leading-relaxed max-w-2xl mx-auto">
                {isEn
                  ? 'A focused, confidential 30-minute strategic consultation directly with Yassine CHOURAICHI. Together, we analyze your current search visibility hurdles, inspect technical crawl or indexation bottlenecks, benchmark Core Web Vitals performance, and map out an actionable engineering roadmap tailored to your commercial objectives.'
                  : 'Un échange stratégique individuel de 30 minutes avec Yassine CHOURAICHI. Nous examinons vos freins de visibilité, vos blocages techniques et traçons votre plan d’action opérationnel.'}
              </p>
            </div>

            {/* Stepper Progress Bar */}
            <div className="max-w-xl mx-auto mb-10">
              <div className="flex items-center justify-between text-xs font-bold text-[#525650] mb-2">
                <span>
                  {isEn
                    ? `Step ${currentStep} of ${totalSteps}`
                    : `Étape ${currentStep} sur ${totalSteps}`}
                </span>
                <span className="text-[#276A3C]">
                  {currentStep <= 4
                    ? isEn
                      ? 'Project Qualification'
                      : 'Qualification du Projet'
                    : currentStep === 5
                    ? isEn
                      ? 'Time Slot Selection'
                      : 'Choix du Créneau'
                    : isEn
                    ? 'Contact & Website Data'
                    : 'Coordonnées & Plateforme'}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E8EAE5] overflow-hidden">
                <div
                  className="h-full bg-[#92CC64] transition-all duration-300"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* Main Interactive Form Card */}
            <div className="rounded-3xl p-6 sm:p-10 bg-white border border-[#E8EAE5] shadow-[0_12px_32px_rgba(23,25,22,0.03)] mb-8">
              {/* Steps 1 to 4: Qualification Questions */}
              {currentStep <= 4 && (
                <div>
                  {(() => {
                    const stepConfig = QUALIFICATION_STEPS[currentStep - 1];
                    return (
                      <div>
                        <div className="mb-6">
                          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#171916] mb-1.5">
                            {isEn ? stepConfig.title.en : stepConfig.title.fr}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#525650]">
                            {isEn ? stepConfig.subtitle.en : stepConfig.subtitle.fr}
                          </p>
                        </div>

                        <div className="space-y-3 mb-8">
                          {stepConfig.options.map((opt) => {
                            const isSelected = answers[stepConfig.id] === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleSelectOption(stepConfig.id, opt.value)}
                                className={`w-full p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#EBF6E4]/40 border-[#92CC64] shadow-xs'
                                    : 'bg-[#FAFAF8] border-[#E8EAE5] hover:border-[#92CC64]/60'
                                }`}
                              >
                                <span className="flex items-center gap-3.5">
                                  <span
                                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                      isSelected
                                        ? 'border-[#276A3C] bg-[#276A3C] text-white'
                                        : 'border-[#878A85] bg-white'
                                    }`}
                                  >
                                    {isSelected && <span className="block w-2 h-2 rounded-full bg-white" />}
                                  </span>
                                  <span className="block">
                                    <span
                                      className={`text-xs sm:text-sm ${
                                        isSelected
                                          ? 'font-bold text-[#171916]'
                                          : 'font-medium text-[#171916]'
                                      }`}
                                    >
                                      {isEn ? opt.label.en : opt.label.fr}
                                    </span>
                                  </span>
                                </span>

                                {opt.badge && (
                                  <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-[#E8EAE5] text-[#525650] font-semibold">
                                    {isEn ? opt.badge.en : opt.badge.fr}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Step 5: Calendar & Time Slot Selection */}
              {currentStep === 5 && (
                <div>
                  <div className="mb-6">
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#171916] mb-1.5">
                      {isEn ? 'Select Date & Available Time Slot' : 'Sélectionnez Votre Date & Créneau'}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#525650]">
                      {isEn
                        ? 'Session lasts 30 minutes. Timezone automatically synchronized.'
                        : 'Session de 30 minutes sans engagement. Fuseau horaire synchronisé.'}
                    </p>
                  </div>

                  {/* Timezone Selector */}
                  <div className="mb-6 p-4 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#171916]">
                      <Globe2 className="w-4 h-4 text-[#276A3C]" />
                      <span>{isEn ? 'Your Timezone:' : 'Votre Fuseau Horaire :'}</span>
                    </div>
                    <select
                      value={selectedTimezone}
                      onChange={(e) => setSelectedTimezone(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E8EAE5] text-xs font-medium text-[#171916] focus:outline-hidden focus:border-[#92CC64] cursor-pointer"
                    >
                      {SUPPORTED_TIMEZONES.map((tz) => (
                        <option key={tz.id} value={tz.id}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Day Picker */}
                  <div className="mb-6">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#171916] mb-3">
                      {isEn ? 'Available Business Days' : 'Jours Ouvrés Disponibles'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                      {availableDays.map((day) => {
                        const isDaySelected = selectedDate === day.date;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onClick={() => {
                              setSelectedDate(day.date);
                              const firstAvail = day.slots.find((s) => s.available);
                              if (firstAvail) setSelectedTime(firstAvail.time);
                            }}
                            className={`p-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
                              isDaySelected
                                ? 'bg-[#171916] text-white border-[#171916] shadow-xs'
                                : 'bg-[#FAFAF8] border-[#E8EAE5] text-[#171916] hover:border-[#92CC64]'
                            }`}
                          >
                            <CalendarIcon
                              className={`w-4 h-4 mx-auto mb-1 ${
                                isDaySelected ? 'text-[#92CC64]' : 'text-[#5F635B]'
                              }`}
                            />
                            <span className="block text-[11px] font-bold leading-tight">
                              {isEn ? day.dayNameEn : day.dayNameFr}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots for Selected Date */}
                  <div className="mb-8">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#171916] mb-3">
                      {isEn ? 'Available 30-Minute Slots' : 'Créneaux de 30 Minutes Disponibles'}
                    </label>
                    {(() => {
                      const currentDay = availableDays.find((d) => d.date === selectedDate);
                      if (!currentDay) return null;
                      return (
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {currentDay.slots.map((slot) => {
                            const isSlotSelected = selectedTime === slot.time;
                            if (!slot.available) {
                              return (
                                <div
                                  key={slot.time}
                                  className="p-3 rounded-xl border border-[#E8EAE5] bg-[#F1F2EE] text-[#5F635B] text-center text-xs font-medium cursor-not-allowed line-through"
                                >
                                  {slot.time}
                                </div>
                              );
                            }
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                onClick={() => setSelectedTime(slot.time)}
                                className={`p-3 rounded-xl border text-center font-bold text-xs transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
                                  isSlotSelected
                                    ? 'bg-[#EBF6E4] text-[#276A3C] border-[#92CC64] shadow-xs ring-2 ring-[#92CC64]/20'
                                    : 'bg-white border-[#E8EAE5] text-[#171916] hover:border-[#92CC64]'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5 text-[#276A3C]" />
                                <span>{slot.time}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Step 6: Client & Project Data */}
              {currentStep === 6 && (
                <div>
                  <div className="mb-6">
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#171916] mb-1.5">
                      {isEn
                        ? 'Your Details & Platform Information'
                        : 'Vos Coordonnées & Données du Projet'}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#525650]">
                      {isEn
                        ? 'Allows Yassine CHOURAICHI to perform preliminary checks on your website before the call.'
                        : 'Permet à Yassine CHOURAICHI d’inspecter préalablement votre site internet avant notre échange.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-bold text-[#171916] mb-1">
                        {isEn ? 'Full Name *' : 'Nom & Prénom *'}
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#5F635B] absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={clientData.fullName}
                          onChange={(e) =>
                            setClientData({ ...clientData, fullName: e.target.value })
                          }
                          placeholder={isEn ? 'e.g. Alex Morgan' : 'ex. Karim Bennani'}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF8] border text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all ${
                            formErrors.fullName ? 'border-red-500' : 'border-[#E8EAE5]'
                          }`}
                        />
                      </div>
                      {formErrors.fullName && (
                        <p className="text-[11px] text-red-500 mt-1">{formErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#171916] mb-1">
                        {isEn ? 'Professional Email *' : 'Email Professionnel *'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#5F635B] absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          value={clientData.email}
                          onChange={(e) =>
                            setClientData({ ...clientData, email: e.target.value })
                          }
                          placeholder={isEn ? 'alex@company.com' : 'karim@entreprise.ma'}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF8] border text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all ${
                            formErrors.email ? 'border-red-500' : 'border-[#E8EAE5]'
                          }`}
                        />
                      </div>
                      {formErrors.email && (
                        <p className="text-[11px] text-red-500 mt-1">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#171916] mb-1">
                        {isEn ? 'Phone / WhatsApp' : 'Téléphone / WhatsApp'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#5F635B] absolute left-3.5 top-3" />
                        <input
                          type="tel"
                          value={clientData.phone}
                          onChange={(e) =>
                            setClientData({ ...clientData, phone: e.target.value })
                          }
                          placeholder="+212 6..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#171916] mb-1">
                        {isEn ? 'Company / Organization' : 'Entreprise / Organisation'}
                      </label>
                      <div className="relative">
                        <Building className="w-4 h-4 text-[#5F635B] absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={clientData.company}
                          onChange={(e) =>
                            setClientData({ ...clientData, company: e.target.value })
                          }
                          placeholder={isEn ? 'Company Ltd' : 'Société SARL'}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-bold text-[#171916] mb-1">
                      {isEn ? 'Website URL to Inspect (Optional)' : 'URL du Site Internet à Auditer (Optionnel)'}
                    </label>
                    <div className="relative">
                      <LinkIcon className="w-4 h-4 text-[#5F635B] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        inputMode="url"
                        value={clientData.websiteUrl}
                        onChange={(e) =>
                          setClientData({ ...clientData, websiteUrl: e.target.value })
                        }
                        placeholder="https://votresite.com"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAF8] border text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all ${
                          formErrors.websiteUrl ? 'border-red-500' : 'border-[#E8EAE5]'
                        }`}
                      />
                    </div>
                    {formErrors.websiteUrl && (
                      <p className="text-[11px] text-red-500 mt-1">{formErrors.websiteUrl}</p>
                    )}
                  </div>

                  <div className="mb-6">
                    <label className="block text-xs font-bold text-[#171916] mb-1">
                      {isEn
                        ? 'Key Challenges or Goals (Optional)'
                        : 'Freins Actuels ou Objectifs Clés (Optionnel)'}
                    </label>
                    <textarea
                      rows={3}
                      value={clientData.projectNotes}
                      onChange={(e) =>
                        setClientData({ ...clientData, projectNotes: e.target.value })
                      }
                      placeholder={
                        isEn
                          ? 'e.g. Lost rankings after redesign, need multi-country hreflang setup...'
                          : 'ex. Chute de positions après refonte, besoin de visibilité sur Casablanca...'
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs sm:text-sm text-[#171916] focus:outline-hidden focus:border-[#92CC64] transition-all"
                    />
                  </div>

                  {/* Summary recap of chosen date */}
                  <div className="p-4 rounded-2xl bg-[#EBF6E4]/40 border border-[#C8E5B4] flex items-center justify-between text-xs text-[#276A3C]">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      <span className="font-bold">
                        {selectedDate} à {selectedTime} ({selectedTimezone.split('/')[1]})
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold underline cursor-pointer" onClick={() => setCurrentStep(5)}>
                      {isEn ? 'Change slot' : 'Modifier le créneau'}
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-[#E8EAE5]">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[#525650] hover:text-[#171916] hover:bg-[#F1F2EE] transition-all cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{isEn ? 'Previous' : 'Précédent'}</span>
                  </button>
                ) : (
                  <div />
                )}

                <Button
                  variant="primary"
                  size="md"
                  withGlow={true}
                  disabled={isSubmitting}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                  iconPosition="right"
                  onClick={handleNext}
                >
                  {currentStep === 6
                    ? isSubmitting
                      ? isEn
                        ? 'Confirming Slot...'
                        : 'Validation du Créneau...'
                      : isEn
                      ? 'Confirm 30-Min Consultation'
                      : 'Confirmer la Consultation (30 min)'
                    : isEn
                    ? 'Continue'
                    : 'Continuer'}
                </Button>
              </div>
            </div>

            {/* Triad of Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center max-w-3xl mx-auto text-xs text-[#525650]">
              <div className="p-3 rounded-2xl bg-white border border-[#E8EAE5]">
                <ShieldCheck className="w-4 h-4 text-[#276A3C] mx-auto mb-1" />
                <span className="font-bold text-[#171916]">
                  {isEn ? '100% Free Consultation' : 'Consultation 100% Gratuite'}
                </span>
                <p className="text-[11px] mt-0.5">
                  {isEn ? 'No hidden fees or obligations' : 'Sans engagement ni relance agressive'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-[#E8EAE5]">
                <Clock className="w-4 h-4 text-[#276A3C] mx-auto mb-1" />
                <span className="font-bold text-[#171916]">
                  {isEn ? 'Strict 30 Minutes' : 'Respect du Temps (30 min)'}
                </span>
                <p className="text-[11px] mt-0.5">
                  {isEn ? 'Concise, focused, operational' : 'Échange cadré, technique et pragmatique'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-[#E8EAE5]">
                <CheckCircle2 className="w-4 h-4 text-[#276A3C] mx-auto mb-1" />
                <span className="font-bold text-[#171916]">
                  {isEn ? 'Direct Senior Engineer' : 'Consultant Senior Direct'}
                </span>
                <p className="text-[11px] mt-0.5">
                  {isEn ? 'Direct with Yassine CHOURAICHI' : 'Entretien avec Yassine CHOURAICHI'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Confirmation Screen */
          <div className="max-w-2xl mx-auto">
            <div className="rounded-3xl p-8 sm:p-12 bg-white border border-[#92CC64] shadow-[0_16px_40px_rgba(146,204,100,0.15)] text-center">
              <div className="w-16 h-16 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-[#EBF6E4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-3">
                {isEn ? 'Appointment Confirmed' : 'Consultation Confirmée avec Succès'}
              </span>

              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] mb-3">
                {isEn ? 'We Look Forward to Meeting You!' : 'Rendez-vous Enregistré avec Succès !'}
              </h2>

              <p className="text-sm text-[#525650] mb-8 leading-relaxed">
                {isEn ? (
                  <>
                    An invitation with your Google Meet link has been generated for{' '}
                    <strong className="text-[#171916]">
                      {selectedDate} at {selectedTime} ({selectedTimezone})
                    </strong>
                    . A confirmation email has been dispatched to{' '}
                    <strong className="text-[#171916]">{clientData.email}</strong>.
                  </>
                ) : (
                  <>
                    Votre consultation stratégique est planifiée pour le{' '}
                    <strong className="text-[#171916]">
                      {selectedDate} à {selectedTime} ({selectedTimezone})
                    </strong>
                    . Un email récapitulatif a été adressé à{' '}
                    <strong className="text-[#171916]">{clientData.email}</strong>.
                  </>
                )}
              </p>

              {/* Booking Recap Card */}
              <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] text-left mb-8 space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[#E8EAE5]/60">
                  <span className="text-[#525650]">{isEn ? 'Website Audited:' : 'Site audité :'}</span>
                  <span className="font-bold text-[#171916]">{clientData.websiteUrl}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E8EAE5]/60">
                  <span className="text-[#525650]">{isEn ? 'Consultant:' : 'Intervenant :'}</span>
                  <span className="font-bold text-[#171916]">Yassine CHOURAICHI</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E8EAE5]/60">
                  <span className="text-[#525650]">{isEn ? 'Meeting Medium:' : 'Lien de visioconférence :'}</span>
                  <span className="font-bold text-[#276A3C]">Google Meet (Inclus)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#525650]">{isEn ? 'Duration & Rate:' : 'Durée & Tarif :'}</span>
                  <span className="font-bold text-[#276A3C]">30 Minutes · 100% Offert</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                <Button
                  variant="primary"
                  size="md"
                  icon={<Download className="w-4 h-4 text-[#171916]" />}
                  iconPosition="left"
                  onClick={handleDownloadIcs}
                >
                  {isEn ? 'Download Calendar Invite (.ics)' : 'Ajouter à mon Agenda (.ics)'}
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => onNavigate(isEn ? '/en/' : '/')}
                >
                  {isEn ? 'Return to Homepage' : 'Retour à l’accueil'}
                </Button>
              </div>

              <p className="text-[11px] text-[#5F635B]">
                {isEn
                  ? 'Feel free to gather your Google Search Console telemetry or questions before the call.'
                  : 'N’hésitez pas à préparer vos accès Google Search Console ou vos questions clés pour maximiser notre échange.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
