import React, { useEffect, useState } from 'react';
import {
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Globe,
  Home,
  Info,
  Wrench,
  Tag,
  Layers,
  Mail,
  Upload,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useSiteContent } from '../../context/SiteContentContext';
import api from '../../services/api';

const TABS = [
  { key: 'global', label: 'Brand & Footer', icon: Globe, previewPath: '/' },
  { key: 'home', label: 'Home Page', icon: Home, previewPath: '/' },
  { key: 'about', label: 'About Page', icon: Info, previewPath: '/about' },
  { key: 'services', label: 'Services Page', icon: Wrench, previewPath: '/services' },
  { key: 'pricing', label: 'Pricing Page', icon: Tag, previewPath: '/pricing' },
  { key: 'portfolio', label: 'Portfolio Page', icon: Layers, previewPath: '/portfolio' },
  { key: 'contact', label: 'Contact Page', icon: Mail, previewPath: '/contact' },
];

const Field = ({ label, value, onChange, multiline = false, rows = 3, placeholder = '' }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
    {multiline ? (
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
      />
    ) : (
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
      />
    )}
  </div>
);

const SectionCard = ({ title, subtitle, children, action }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
      <div>
        <h3 className="text-base font-bold font-display text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const AdminContentPage = () => {
  const { content, updateSection, resetSection } = useSiteContent();
  const [activeTab, setActiveTab] = useState('home');
  const [draft, setDraft] = useState(content.home || {});
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(content[activeTab] || {})));
  }, [activeTab, content]);

  const currentTabMeta = TABS.find((t) => t.key === activeTab) || TABS[0];

  const setField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateArrayItem = (arrayKey, index, field, value) => {
    setDraft((prev) => {
      const list = Array.isArray(prev[arrayKey]) ? [...prev[arrayKey]] : [];
      if (field === null) {
        list[index] = value;
      } else {
        list[index] = { ...(list[index] || {}), [field]: value };
      }
      return { ...prev, [arrayKey]: list };
    });
  };

  const addArrayItem = (arrayKey, template) => {
    setDraft((prev) => ({
      ...prev,
      [arrayKey]: [...(Array.isArray(prev[arrayKey]) ? prev[arrayKey] : []), template],
    }));
  };

  const removeArrayItem = (arrayKey, index) => {
    setDraft((prev) => ({
      ...prev,
      [arrayKey]: (Array.isArray(prev[arrayKey]) ? prev[arrayKey] : []).filter(
        (_, i) => i !== index
      ),
    }));
  };

  const moveArrayItem = (arrayKey, fromIndex, toIndex) => {
    setDraft((prev) => {
      const list = Array.isArray(prev[arrayKey]) ? [...prev[arrayKey]] : [];
      if (toIndex < 0 || toIndex >= list.length) return prev;
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      return { ...prev, [arrayKey]: list };
    });
  };

  const handleSlideImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback({ type: '', message: '' });
    try {
      setUploadingSlideIdx(index);
      const payload = new FormData();
      payload.append('imageFile', file);
      const { data } = await api.post('/site-content/upload-image', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data?.imageUrl) {
        updateArrayItem('heroSlides', index, 'image', data.imageUrl);
        setFeedback({
          type: 'success',
          message: `Slide #${index + 1} image uploaded! Click "Save Changes" to publish it live.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Image upload failed. Please upload a valid JPG or PNG image under 8MB.',
      });
    } finally {
      setUploadingSlideIdx(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      setSaving(true);
      const res = await updateSection(activeTab, draft);
      setFeedback({
        type: 'success',
        message: res?.message || `Saved "${currentTabMeta.label}" content successfully!`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save website text.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const confirmed = window.confirm(
      `Reset all text in "${currentTabMeta.label}" back to its default copy?`
    );
    if (!confirmed) return;

    setFeedback({ type: '', message: '' });
    try {
      setResetting(true);
      const res = await resetSection(activeTab);
      setFeedback({
        type: 'success',
        message: res?.message || `Reset "${currentTabMeta.label}" to defaults.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to reset section.',
      });
    } finally {
      setResetting(false);
    }
  };

  return (
    <DashboardLayout
      title="Site Text & Content CMS"
      subtitle="Edit headlines, paragraphs, typewriter briefs, FAQs, testimonials, and contact details across every page"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={currentTabMeta.previewPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <span>Open {currentTabMeta.label}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting || saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{resetting ? 'Resetting...' : 'Reset Section'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      }
    >
      {/* Page Selector Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 mb-6 flex flex-wrap gap-1.5 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setFeedback({ type: '', message: '' });
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-[#101828] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#60A5FA]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          className={`mb-6 p-4 rounded-xl border text-sm flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', message: '' })}
            className="text-current opacity-60 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* GLOBAL BRAND & FOOTER TAB */}
        {activeTab === 'global' && (
          <>
            <SectionCard
              title="Navbar & Brand Identity"
              subtitle="Controls your agency name and tagline across the Navbar and Footer"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Brand Name (Primary)"
                  value={draft.brandPrimary}
                  onChange={(v) => setField('brandPrimary', v)}
                />
                <Field
                  label="Brand Accent Word"
                  value={draft.brandAccent}
                  onChange={(v) => setField('brandAccent', v)}
                />
                <Field
                  label="Navbar Tagline"
                  value={draft.navbarTagline}
                  onChange={(v) => setField('navbarTagline', v)}
                />
              </div>
            </SectionCard>

            <SectionCard
              title="Office Contact Details (Footer & Contact Page)"
              subtitle="Shared across the website Footer and Contact Page coordinates card"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Office Heading (Footer)"
                  value={draft.officeHeading}
                  onChange={(v) => setField('officeHeading', v)}
                />
                <Field
                  label="Operating Hours"
                  value={draft.operatingHours}
                  onChange={(v) => setField('operatingHours', v)}
                />
                <Field
                  label="Direct Phone / WhatsApp"
                  value={draft.officePhone}
                  onChange={(v) => setField('officePhone', v)}
                />
                <Field
                  label="Support Email Address"
                  value={draft.officeEmail}
                  onChange={(v) => setField('officeEmail', v)}
                />
              </div>
              <Field
                label="Office Street Address"
                value={draft.officeAddress}
                onChange={(v) => setField('officeAddress', v)}
              />
            </SectionCard>

            <SectionCard
              title="WhatsApp Direct Chat Widget"
              subtitle="Controls the floating WhatsApp chat popup shown on public pages"
            >
              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.whatsappEnabled !== false}
                  onChange={(e) => setField('whatsappEnabled', e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600"
                />
                <span>Enable Floating WhatsApp Direct Chat Button on Website</span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="WhatsApp Phone Number (Include Country Code)"
                  value={draft.whatsappNumber}
                  onChange={(v) => setField('whatsappNumber', v)}
                  placeholder="+880 1711-000111"
                />
                <Field
                  label="Reply Time Subtitle"
                  value={draft.whatsappResponseTime}
                  onChange={(v) => setField('whatsappResponseTime', v)}
                  placeholder="Typically replies in minutes"
                />
              </div>

              <Field
                label="Chat Popup Welcome Greeting"
                value={draft.whatsappGreeting}
                onChange={(v) => setField('whatsappGreeting', v)}
                multiline
                rows={2}
              />
            </SectionCard>

            <SectionCard title="Footer Copy & Copyright">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Footer Brand Subtitle"
                  value={draft.footerSubtitle}
                  onChange={(v) => setField('footerSubtitle', v)}
                />
                <Field
                  label="Footer Trust Badge Text"
                  value={draft.footerBadge}
                  onChange={(v) => setField('footerBadge', v)}
                />
              </div>
              <Field
                label="Footer Agency Description"
                value={draft.footerDescription}
                onChange={(v) => setField('footerDescription', v)}
                multiline
                rows={2}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Copyright Text (Year is added automatically)"
                  value={draft.copyrightText}
                  onChange={(v) => setField('copyrightText', v)}
                />
                <Field
                  label="Bottom Right Platform Tagline"
                  value={draft.footerBottomTagline}
                  onChange={(v) => setField('footerBottomTagline', v)}
                />
              </div>
            </SectionCard>
          </>
        )}

        {/* HOME PAGE TAB */}
        {activeTab === 'home' && (
          <>
            <SectionCard
              title="Hero Section & Typewriting Taglines"
              subtitle="Main top banner on the Home Page"
              action={
                <button
                  type="button"
                  onClick={() => addArrayItem('heroTaglines', 'New Agency Highlight Tagline')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Tagline</span>
                </button>
              }
            >
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Typewriting Badge Phrases (cycles automatically)
                </label>
                {(draft.heroTaglines || []).map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={line}
                      onChange={(e) => updateArrayItem('heroTaglines', idx, null, e.target.value)}
                      className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                    />
                    {(draft.heroTaglines || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayItem('heroTaglines', idx)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Hero Headline (White Start)"
                  value={draft.heroTitleStart}
                  onChange={(v) => setField('heroTitleStart', v)}
                />
                <Field
                  label="Hero Headline (Blue Accent)"
                  value={draft.heroTitleAccent}
                  onChange={(v) => setField('heroTitleAccent', v)}
                />
              </div>

              <Field
                label="Hero Subtitle Paragraph"
                value={draft.heroSubtitle}
                onChange={(v) => setField('heroSubtitle', v)}
                multiline
                rows={3}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Primary CTA Button"
                  value={draft.heroPrimaryCta}
                  onChange={(v) => setField('heroPrimaryCta', v)}
                />
                <Field
                  label="Secondary CTA Button"
                  value={draft.heroSecondaryCta}
                  onChange={(v) => setField('heroSecondaryCta', v)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {(draft.heroStats || []).map((stat, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                      Hero Stat #{idx + 1}
                    </span>
                    <Field
                      label="Title"
                      value={stat.title}
                      onChange={(v) => updateArrayItem('heroStats', idx, 'title', v)}
                    />
                    <Field
                      label="Subtitle"
                      value={stat.subtitle}
                      onChange={(v) => updateArrayItem('heroStats', idx, 'subtitle', v)}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title="Hero Moving Image Showcase (Right Panel)"
              subtitle="Upload JPG/PNG images or paste image URLs for the animated sliding showcase on the right side of the Home hero"
              action={
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('heroSlides', {
                      badge: 'Agency Showcase',
                      title: 'New Digital Showcase Slide',
                      subtitle: 'Describe the project or capability highlighted in this slide.',
                      image:
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Hero Slide</span>
                </button>
              }
            >
              <div className="space-y-4">
                {(draft.heroSlides || []).map((slide, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                  >
                    {/* Live Slide Preview */}
                    <div className="lg:col-span-4 space-y-2">
                      <div className="h-36 rounded-xl bg-slate-900 border border-slate-200 overflow-hidden relative flex items-center justify-center">
                        {slide.image ? (
                          <img
                            src={slide.image}
                            alt={slide.title || `Slide ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-slate-400 text-xs flex flex-col items-center gap-1">
                            <ImageIcon className="w-5 h-5" />
                            <span>No image set</span>
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px] font-bold">
                          SLIDE 0{idx + 1}
                        </span>
                      </div>

                      <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>
                          {uploadingSlideIdx === idx ? 'Uploading...' : 'Upload JPG / PNG'}
                        </span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                          disabled={uploadingSlideIdx === idx}
                          onChange={(e) => handleSlideImageUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Slide Details & Controls */}
                    <div className="lg:col-span-8 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#2563EB]">
                          Slide #{idx + 1} Configuration
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveArrayItem('heroSlides', idx, idx - 1)}
                            title="Move slide up"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 disabled:opacity-40"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === (draft.heroSlides || []).length - 1}
                            onClick={() => moveArrayItem('heroSlides', idx, idx + 1)}
                            title="Move slide down"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 disabled:opacity-40"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          {(draft.heroSlides || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeArrayItem('heroSlides', idx)}
                              title="Remove slide"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-600 ml-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <Field
                        label="Image URL (Or use Upload JPG / PNG button)"
                        value={slide.image}
                        onChange={(v) => updateArrayItem('heroSlides', idx, 'image', v)}
                        placeholder="https://images.unsplash.com/..."
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Field
                          label="Category / Tag Badge"
                          value={slide.badge}
                          onChange={(v) => updateArrayItem('heroSlides', idx, 'badge', v)}
                          placeholder="Web Engineering"
                        />
                        <Field
                          label="Slide Title"
                          value={slide.title}
                          onChange={(v) => updateArrayItem('heroSlides', idx, 'title', v)}
                          placeholder="Full-Stack Business Websites"
                        />
                      </div>

                      <Field
                        label="Slide Caption / Subtitle"
                        value={slide.subtitle}
                        onChange={(v) => updateArrayItem('heroSlides', idx, 'subtitle', v)}
                        placeholder="Short caption overlaid at the bottom of the moving image..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Services & Portfolio Section Headings">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Services Eyebrow"
                  value={draft.servicesEyebrow}
                  onChange={(v) => setField('servicesEyebrow', v)}
                />
                <Field
                  label="Services Heading"
                  value={draft.servicesHeading}
                  onChange={(v) => setField('servicesHeading', v)}
                />
              </div>
              <Field
                label="Services Subheading"
                value={draft.servicesSubheading}
                onChange={(v) => setField('servicesSubheading', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <Field
                  label="Portfolio Eyebrow"
                  value={draft.portfolioEyebrow}
                  onChange={(v) => setField('portfolioEyebrow', v)}
                />
                <Field
                  label="Portfolio Heading"
                  value={draft.portfolioHeading}
                  onChange={(v) => setField('portfolioHeading', v)}
                />
              </div>
              <Field
                label="Portfolio Subheading"
                value={draft.portfolioSubheading}
                onChange={(v) => setField('portfolioSubheading', v)}
              />
            </SectionCard>

            <SectionCard title="How We Work (4-Step Workflow)">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Workflow Eyebrow"
                  value={draft.workflowEyebrow}
                  onChange={(v) => setField('workflowEyebrow', v)}
                />
                <Field
                  label="Workflow Heading"
                  value={draft.workflowHeading}
                  onChange={(v) => setField('workflowHeading', v)}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(draft.workflowSteps || []).map((step, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#2563EB]">
                      STEP {step.step || `0${idx + 1}`}
                    </span>
                    <Field
                      label="Step Title"
                      value={step.title}
                      onChange={(v) => updateArrayItem('workflowSteps', idx, 'title', v)}
                    />
                    <Field
                      label="Step Description"
                      value={step.description}
                      onChange={(v) => updateArrayItem('workflowSteps', idx, 'description', v)}
                      multiline
                      rows={2}
                    />
                    <Field
                      label="Bottom Highlight Text"
                      value={step.highlight}
                      onChange={(v) => updateArrayItem('workflowSteps', idx, 'highlight', v)}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title="Client Testimonials Section"
              subtitle="Add, edit, or delete client testimonials displayed on the deep midnight cards"
              action={
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('testimonials', {
                      service: 'Website Development',
                      quote: 'Great experience working with Dynamic IT.',
                      author: 'Client Name',
                      initials: 'CN',
                      role: 'Company Name',
                      highlight: 'Portal-Tracked Delivery',
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Testimonial</span>
                </button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Eyebrow Label"
                  value={draft.testimonialsEyebrow}
                  onChange={(v) => setField('testimonialsEyebrow', v)}
                />
                <Field
                  label="Section Heading"
                  value={draft.testimonialsHeading}
                  onChange={(v) => setField('testimonialsHeading', v)}
                />
                <Field
                  label="Right Status Badge"
                  value={draft.testimonialsBadge}
                  onChange={(v) => setField('testimonialsBadge', v)}
                />
              </div>
              <Field
                label="Section Subheading"
                value={draft.testimonialsSubheading}
                onChange={(v) => setField('testimonialsSubheading', v)}
                multiline
                rows={2}
              />

              <div className="space-y-4 pt-2">
                {(draft.testimonials || []).map((t, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        Testimonial #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('testimonials', idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <Field
                        label="Author Name"
                        value={t.author}
                        onChange={(v) => updateArrayItem('testimonials', idx, 'author', v)}
                      />
                      <Field
                        label="Avatar Initials"
                        value={t.initials}
                        onChange={(v) => updateArrayItem('testimonials', idx, 'initials', v)}
                      />
                      <Field
                        label="Service Tag"
                        value={t.service}
                        onChange={(v) => updateArrayItem('testimonials', idx, 'service', v)}
                      />
                      <Field
                        label="Workflow Highlight"
                        value={t.highlight}
                        onChange={(v) => updateArrayItem('testimonials', idx, 'highlight', v)}
                      />
                    </div>
                    <Field
                      label="Author Role / Company"
                      value={t.role}
                      onChange={(v) => updateArrayItem('testimonials', idx, 'role', v)}
                    />
                    <Field
                      label="Quote Text"
                      value={t.quote}
                      onChange={(v) => updateArrayItem('testimonials', idx, 'quote', v)}
                      multiline
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title="Frequently Asked Questions (FAQ)"
              subtitle="Add, edit, or delete questions shown in the FAQ accordion"
              action={
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('faqs', {
                      question: 'New question?',
                      answer: 'Provide a clear answer here.',
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="FAQ Eyebrow"
                  value={draft.faqEyebrow}
                  onChange={(v) => setField('faqEyebrow', v)}
                />
                <Field
                  label="FAQ Heading"
                  value={draft.faqHeading}
                  onChange={(v) => setField('faqHeading', v)}
                />
              </div>

              <div className="space-y-3">
                {(draft.faqs || []).map((faq, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('faqs', idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <Field
                      label="Question"
                      value={faq.question}
                      onChange={(v) => updateArrayItem('faqs', idx, 'question', v)}
                    />
                    <Field
                      label="Answer"
                      value={faq.answer}
                      onChange={(v) => updateArrayItem('faqs', idx, 'answer', v)}
                      multiline
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Bottom Call-to-Action Banner">
              <Field
                label="CTA Heading"
                value={draft.ctaHeading}
                onChange={(v) => setField('ctaHeading', v)}
              />
              <Field
                label="CTA Subheading"
                value={draft.ctaSubheading}
                onChange={(v) => setField('ctaSubheading', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Primary Button Text"
                  value={draft.ctaPrimaryLabel}
                  onChange={(v) => setField('ctaPrimaryLabel', v)}
                />
                <Field
                  label="Secondary Button Text"
                  value={draft.ctaSecondaryLabel}
                  onChange={(v) => setField('ctaSecondaryLabel', v)}
                />
              </div>
            </SectionCard>
          </>
        )}

        {/* ABOUT PAGE TAB */}
        {activeTab === 'about' && (
          <>
            <SectionCard title="Header & Typewriter Brief">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Top Eyebrow"
                  value={draft.eyebrow}
                  onChange={(v) => setField('eyebrow', v)}
                />
                <Field
                  label="Headline (White Start)"
                  value={draft.titleStart}
                  onChange={(v) => setField('titleStart', v)}
                />
                <Field
                  label="Headline (Blue Gradient Accent)"
                  value={draft.titleAccent}
                  onChange={(v) => setField('titleAccent', v)}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Typewriter Console Label"
                  value={draft.typewriterLabel}
                  onChange={(v) => setField('typewriterLabel', v)}
                />
                <div className="md:col-span-2">
                  <Field
                    label="Typewriter Animated Brief Text"
                    value={draft.typewriterText}
                    onChange={(v) => setField('typewriterText', v)}
                    multiline
                    rows={2}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {(draft.metrics || []).map((m, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <Field
                      label={`Metric #${idx + 1} Label`}
                      value={m.label}
                      onChange={(v) => updateArrayItem('metrics', idx, 'label', v)}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Field
                        label="Value"
                        value={m.value}
                        onChange={(v) => updateArrayItem('metrics', idx, 'value', v)}
                      />
                      <Field
                        label="Subtext"
                        value={m.subtext}
                        onChange={(v) => updateArrayItem('metrics', idx, 'subtext', v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Mission & Vision Cards">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <Field
                    label="Mission Code"
                    value={draft.missionCode}
                    onChange={(v) => setField('missionCode', v)}
                  />
                  <Field
                    label="Mission Heading"
                    value={draft.missionTitle}
                    onChange={(v) => setField('missionTitle', v)}
                  />
                  <Field
                    label="Mission Description"
                    value={draft.missionBody}
                    onChange={(v) => setField('missionBody', v)}
                    multiline
                    rows={3}
                  />
                  <Field
                    label="Mission Footer Tag"
                    value={draft.missionFooter}
                    onChange={(v) => setField('missionFooter', v)}
                  />
                </div>

                <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <Field
                    label="Vision Code"
                    value={draft.visionCode}
                    onChange={(v) => setField('visionCode', v)}
                  />
                  <Field
                    label="Vision Heading"
                    value={draft.visionTitle}
                    onChange={(v) => setField('visionTitle', v)}
                  />
                  <Field
                    label="Vision Description"
                    value={draft.visionBody}
                    onChange={(v) => setField('visionBody', v)}
                    multiline
                    rows={3}
                  />
                  <Field
                    label="Vision Footer Tag"
                    value={draft.visionFooter}
                    onChange={(v) => setField('visionFooter', v)}
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="End-to-End Working Process (4 Phases)">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Process Eyebrow"
                  value={draft.processEyebrow}
                  onChange={(v) => setField('processEyebrow', v)}
                />
                <Field
                  label="Process Heading"
                  value={draft.processHeading}
                  onChange={(v) => setField('processHeading', v)}
                />
              </div>
              <Field
                label="Process Subheading"
                value={draft.processSubheading}
                onChange={(v) => setField('processSubheading', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(draft.processSteps || []).map((step, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Field
                        label="Phase Badge"
                        value={step.phase}
                        onChange={(v) => updateArrayItem('processSteps', idx, 'phase', v)}
                      />
                      <Field
                        label="Deliverable Pill"
                        value={step.deliverable}
                        onChange={(v) => updateArrayItem('processSteps', idx, 'deliverable', v)}
                      />
                    </div>
                    <Field
                      label="Phase Title"
                      value={step.title}
                      onChange={(v) => updateArrayItem('processSteps', idx, 'title', v)}
                    />
                    <Field
                      label="Phase Detail"
                      value={step.detail}
                      onChange={(v) => updateArrayItem('processSteps', idx, 'detail', v)}
                      multiline
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Operating Principles & Bottom CTA">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Principles Eyebrow"
                  value={draft.valuesEyebrow}
                  onChange={(v) => setField('valuesEyebrow', v)}
                />
                <Field
                  label="Principles Heading"
                  value={draft.valuesHeading}
                  onChange={(v) => setField('valuesHeading', v)}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(draft.values || []).map((val, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <Field
                      label={`Principle #${idx + 1} Title`}
                      value={val.title}
                      onChange={(v) => updateArrayItem('values', idx, 'title', v)}
                    />
                    <Field
                      label="Description"
                      value={val.description}
                      onChange={(v) => updateArrayItem('values', idx, 'description', v)}
                      multiline
                      rows={2}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <Field
                  label="Bottom CTA Eyebrow"
                  value={draft.ctaEyebrow}
                  onChange={(v) => setField('ctaEyebrow', v)}
                />
                <Field
                  label="Bottom CTA Heading"
                  value={draft.ctaHeading}
                  onChange={(v) => setField('ctaHeading', v)}
                />
                <Field
                  label="Bottom CTA Subheading"
                  value={draft.ctaSubheading}
                  onChange={(v) => setField('ctaSubheading', v)}
                />
                <Field
                  label="Bottom CTA Button Text"
                  value={draft.ctaButtonLabel}
                  onChange={(v) => setField('ctaButtonLabel', v)}
                />
              </div>
            </SectionCard>
          </>
        )}

        {/* SERVICES PAGE TAB */}
        {activeTab === 'services' && (
          <SectionCard
            title="Services Page Header & Copy"
            subtitle="Individual service items are edited in Service Catalogue (07)"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field
                label="Eyebrow Prefix"
                value={draft.eyebrowPrefix}
                onChange={(v) => setField('eyebrowPrefix', v)}
              />
              <Field
                label="Headline (White Start)"
                value={draft.titleStart}
                onChange={(v) => setField('titleStart', v)}
              />
              <Field
                label="Headline (Blue Accent)"
                value={draft.titleAccent}
                onChange={(v) => setField('titleAccent', v)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Typewriter Console Label"
                value={draft.typewriterLabel}
                onChange={(v) => setField('typewriterLabel', v)}
              />
              <Field
                label="Search Bar Placeholder"
                value={draft.searchPlaceholder}
                onChange={(v) => setField('searchPlaceholder', v)}
              />
            </div>
            <Field
              label="Typewriter Animated Brief Text"
              value={draft.typewriterText}
              onChange={(v) => setField('typewriterText', v)}
              multiline
              rows={2}
            />
          </SectionCard>
        )}

        {/* PRICING PAGE TAB */}
        {activeTab === 'pricing' && (
          <>
            <SectionCard
              title="Pricing Page Header"
              subtitle="Pricing package cards are edited in Pricing Packages (09)"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Top Eyebrow"
                  value={draft.eyebrow}
                  onChange={(v) => setField('eyebrow', v)}
                />
                <Field
                  label="Headline (White Start)"
                  value={draft.titleStart}
                  onChange={(v) => setField('titleStart', v)}
                />
                <Field
                  label="Headline (Blue Accent)"
                  value={draft.titleAccent}
                  onChange={(v) => setField('titleAccent', v)}
                />
              </div>
              <Field
                label="Typewriter Console Label"
                value={draft.typewriterLabel}
                onChange={(v) => setField('typewriterLabel', v)}
              />
              <Field
                label="Typewriter Animated Brief Text"
                value={draft.typewriterText}
                onChange={(v) => setField('typewriterText', v)}
                multiline
                rows={2}
              />
            </SectionCard>

            <SectionCard title="Individual Capability Starting Rates Ledger Copy">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Ledger Eyebrow"
                  value={draft.ledgerEyebrow}
                  onChange={(v) => setField('ledgerEyebrow', v)}
                />
                <Field
                  label="Ledger Heading"
                  value={draft.ledgerHeading}
                  onChange={(v) => setField('ledgerHeading', v)}
                />
              </div>
              <Field
                label="Ledger Subheading"
                value={draft.ledgerSubheading}
                onChange={(v) => setField('ledgerSubheading', v)}
              />
              <Field
                label="Right Action Button Text"
                value={draft.ledgerButtonLabel}
                onChange={(v) => setField('ledgerButtonLabel', v)}
              />
            </SectionCard>
          </>
        )}

        {/* PORTFOLIO PAGE TAB */}
        {activeTab === 'portfolio' && (
          <SectionCard
            title="Portfolio Page Header"
            subtitle="Individual portfolio projects are edited in Portfolio Showcase (08)"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field
                label="Eyebrow Prefix"
                value={draft.eyebrowPrefix}
                onChange={(v) => setField('eyebrowPrefix', v)}
              />
              <Field
                label="Headline (White Start)"
                value={draft.titleStart}
                onChange={(v) => setField('titleStart', v)}
              />
              <Field
                label="Headline (Blue Accent)"
                value={draft.titleAccent}
                onChange={(v) => setField('titleAccent', v)}
              />
            </div>
            <Field
              label="Typewriter Console Label"
              value={draft.typewriterLabel}
              onChange={(v) => setField('typewriterLabel', v)}
            />
            <Field
              label="Typewriter Animated Brief Text"
              value={draft.typewriterText}
              onChange={(v) => setField('typewriterText', v)}
              multiline
              rows={2}
            />
          </SectionCard>
        )}

        {/* CONTACT PAGE TAB */}
        {activeTab === 'contact' && (
          <>
            <SectionCard title="Contact Page Header">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field
                  label="Top Eyebrow"
                  value={draft.eyebrow}
                  onChange={(v) => setField('eyebrow', v)}
                />
                <Field
                  label="Headline (White Start)"
                  value={draft.titleStart}
                  onChange={(v) => setField('titleStart', v)}
                />
                <Field
                  label="Headline (Blue Accent)"
                  value={draft.titleAccent}
                  onChange={(v) => setField('titleAccent', v)}
                />
              </div>
              <Field
                label="Typewriter Console Label"
                value={draft.typewriterLabel}
                onChange={(v) => setField('typewriterLabel', v)}
              />
              <Field
                label="Typewriter Animated Brief Text"
                value={draft.typewriterText}
                onChange={(v) => setField('typewriterText', v)}
                multiline
                rows={2}
              />
            </SectionCard>

            <SectionCard
              title="Coordinates & Inquiry Console Copy"
              subtitle="Office address, phone, email, and hours are edited in the Brand & Footer tab"
              action={
                <button
                  type="button"
                  onClick={() => addArrayItem('quickSubjects', 'Custom Software Project')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Quick Topic</span>
                </button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Coordinates Eyebrow"
                  value={draft.coordinatesEyebrow}
                  onChange={(v) => setField('coordinatesEyebrow', v)}
                />
                <Field
                  label="Coordinates Heading"
                  value={draft.coordinatesHeading}
                  onChange={(v) => setField('coordinatesHeading', v)}
                />
                <Field
                  label="Desk Status Badge"
                  value={draft.deskStatusLabel}
                  onChange={(v) => setField('deskStatusLabel', v)}
                />
                <Field
                  label="Response SLA Label"
                  value={draft.slaLabel}
                  onChange={(v) => setField('slaLabel', v)}
                />
              </div>
              <Field
                label="Coordinates Subheading"
                value={draft.coordinatesSubheading}
                onChange={(v) => setField('coordinatesSubheading', v)}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                <Field
                  label="Form Eyebrow"
                  value={draft.formEyebrow}
                  onChange={(v) => setField('formEyebrow', v)}
                />
                <Field
                  label="Form Heading"
                  value={draft.formHeading}
                  onChange={(v) => setField('formHeading', v)}
                />
                <Field
                  label="Submit Button Label"
                  value={draft.submitButtonLabel}
                  onChange={(v) => setField('submitButtonLabel', v)}
                />
              </div>
              <Field
                label="Form Subheading"
                value={draft.formSubheading}
                onChange={(v) => setField('formSubheading', v)}
              />

              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Quick-Select Topic Pills
                </label>
                {(draft.quickSubjects || []).map((topic, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) =>
                        updateArrayItem('quickSubjects', idx, null, e.target.value)
                      }
                      className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('quickSubjects', idx)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {/* Bottom Sticky Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : `Save ${currentTabMeta.label} Changes`}</span>
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default AdminContentPage;
