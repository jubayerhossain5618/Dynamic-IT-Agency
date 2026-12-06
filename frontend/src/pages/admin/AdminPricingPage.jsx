import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Power,
  Star,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Tag,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const INITIAL_FORM = {
  code: 'TIER // 01',
  name: '',
  badge: 'Standard Package',
  price: '10000',
  priceSuffix: '/ BASE',
  billingNote: 'One-Time Project Base Rate',
  description: '',
  features: '',
  ctaLabel: 'Request Custom Quotation',
  displayOrder: '1',
  featured: false,
  isActive: true,
};

const AdminPricingPage = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadPackages = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/pricing-packages/manage');
      setPackages(data.packages || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not load pricing packages.',
      });
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const handleOpenCreate = () => {
    const nextNum = packages.length + 1;
    setEditingId(null);
    setFormData({
      ...INITIAL_FORM,
      code: `TIER // 0${nextNum}`,
      displayOrder: String(nextNum),
    });
    setFeedback({ type: '', message: '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (pkg) => {
    setEditingId(pkg._id);
    setFormData({
      code: pkg.code || 'TIER // 01',
      name: pkg.name || '',
      badge: pkg.badge || '',
      price: String(pkg.price ?? 0),
      priceSuffix: pkg.priceSuffix || '/ BASE',
      billingNote: pkg.billingNote || '',
      description: pkg.description || '',
      features: (pkg.features || []).join('\n'),
      ctaLabel: pkg.ctaLabel || 'Request Custom Quotation',
      displayOrder: String(pkg.displayOrder ?? 0),
      featured: Boolean(pkg.featured),
      isActive: Boolean(pkg.isActive),
    });
    setFeedback({ type: '', message: '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        price: Number(formData.price),
        displayOrder: Number(formData.displayOrder) || 0,
      };

      if (editingId) {
        const { data } = await api.put(`/pricing-packages/${editingId}`, payload);
        setFeedback({ type: 'success', message: data.message || 'Pricing package updated.' });
      } else {
        const { data } = await api.post('/pricing-packages', payload);
        setFeedback({ type: 'success', message: data.message || 'Pricing package created.' });
      }

      setShowForm(false);
      setEditingId(null);
      await loadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not save pricing package.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (pkg) => {
    setFeedback({ type: '', message: '' });
    try {
      await api.put(`/pricing-packages/${pkg._id}`, { isActive: !pkg.isActive });
      setFeedback({
        type: 'success',
        message: !pkg.isActive
          ? `"${pkg.name}" is now published on the Pricing page.`
          : `"${pkg.name}" is now hidden from the Pricing page.`,
      });
      await loadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update visibility.',
      });
    }
  };

  const handleToggleFeatured = async (pkg) => {
    setFeedback({ type: '', message: '' });
    try {
      await api.put(`/pricing-packages/${pkg._id}`, { featured: !pkg.featured });
      setFeedback({
        type: 'success',
        message: !pkg.featured
          ? `"${pkg.name}" is now highlighted as a Flagship package.`
          : `"${pkg.name}" switched to standard card style.`,
      });
      await loadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update highlight style.',
      });
    }
  };

  const handleDelete = async (pkg) => {
    const confirmed = window.confirm(
      `Permanently delete "${pkg.name}" from pricing packages? This cannot be undone.`
    );
    if (!confirmed) return;

    setFeedback({ type: '', message: '' });
    try {
      const { data } = await api.delete(`/pricing-packages/${pkg._id}`);
      setFeedback({ type: 'success', message: data.message || 'Pricing package deleted.' });
      await loadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not delete pricing package.',
      });
    }
  };

  const liveCount = packages.filter((p) => p.isActive).length;
  const flagshipCount = packages.filter((p) => p.isActive && p.featured).length;
  const hiddenCount = packages.length - liveCount;

  return (
    <DashboardLayout
      title="Pricing Packages Manager"
      subtitle="Control the curated pricing tiers, base rates, flagship highlights, and included features shown on the Pricing page"
      actions={
        <div className="flex items-center gap-2">
          <a
            href="/pricing"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <span>View Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Pricing Package</span>
          </button>
        </div>
      }
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Total Tiers
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">
            {packages.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600">
            Published Live
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">{liveCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-blue-600">
            Flagship Highlighted
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">
            {flagshipCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Hidden / Draft
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">{hiddenCount}</p>
        </div>
      </div>

      {/* Feedback Alert */}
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

      {/* Create / Edit Package Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 mb-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold font-display text-slate-900">
                {editingId ? 'Edit Pricing Package' : 'Add New Pricing Package'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates apply immediately to the curated pricing cards on the public Pricing page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Business Growth Package"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tier Code
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value }))}
                  placeholder="TIER // 01"
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Price (BDT ৳) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Price Suffix
                </label>
                <input
                  type="text"
                  value={formData.priceSuffix}
                  onChange={(e) => setFormData((p) => ({ ...p, priceSuffix: e.target.value }))}
                  placeholder="/ BASE"
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={formData.badge}
                  onChange={(e) => setFormData((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="Recommended Flagship"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData((p) => ({ ...p, displayOrder: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Billing Subtitle
                </label>
                <input
                  type="text"
                  value={formData.billingNote}
                  onChange={(e) => setFormData((p) => ({ ...p, billingNote: e.target.value }))}
                  placeholder="Complete Business Package"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Button CTA Label
                </label>
                <input
                  type="text"
                  value={formData.ctaLabel}
                  onChange={(e) => setFormData((p) => ({ ...p, ctaLabel: e.target.value }))}
                  placeholder="Request Custom Quotation"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Package Description (Max 400 chars) *
              </label>
              <textarea
                rows={2}
                required
                maxLength={400}
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short summary explaining who this package is built for..."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Included Features (One Feature Per Line)
              </label>
              <textarea
                rows={5}
                value={formData.features}
                onChange={(e) => setFormData((p) => ({ ...p, features: e.target.value }))}
                placeholder={
                  'Five-Page Responsive Business Website\nCustom UI/UX & Brand Color Integration\n30 Days Post-Launch Technical Support'
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <span>Published (Visible on Pricing Page)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData((p) => ({ ...p, featured: e.target.checked }))}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <span>Flagship Highlight (Deep Dark Featured Card Style)</span>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm"
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Save Package Changes'
                  : 'Create Pricing Package'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Packages Preview & Management Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl border border-slate-200 h-96 animate-pulse"
            />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Tag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold font-display text-slate-900">
            No pricing packages configured yet
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Create your first pricing tier to display on the public Pricing page.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Pricing Package</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className={`rounded-2xl border flex flex-col justify-between relative overflow-hidden transition-all ${
                pkg.featured
                  ? 'bg-[#090D16] text-white border-[#2563EB] shadow-xl'
                  : 'bg-white text-slate-950 border-slate-200 shadow-xs'
              } ${pkg.isActive ? '' : 'opacity-65'}`}
            >
              {pkg.featured && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-[#2563EB]" />
              )}

              <div className="p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold uppercase ${
                      pkg.featured
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {pkg.badge}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        pkg.featured ? 'text-[#60A5FA]' : 'text-slate-400'
                      }`}
                    >
                      {pkg.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        pkg.isActive
                          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                          : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                      }`}
                    >
                      {pkg.isActive ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                </div>

                <h3 className="text-lg font-bold font-display mb-1.5">{pkg.name}</h3>
                <p
                  className={`text-xs leading-relaxed mb-5 ${
                    pkg.featured ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {pkg.description}
                </p>

                <div
                  className={`pb-4 mb-4 border-b ${
                    pkg.featured ? 'border-white/10' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-extrabold">
                      {formatCurrency(pkg.price)}
                    </span>
                    <span
                      className={`font-mono text-xs ${
                        pkg.featured ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {pkg.priceSuffix || '/ BASE'}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[11px] block mt-1 ${
                      pkg.featured ? 'text-[#60A5FA]' : 'text-slate-400'
                    }`}
                  >
                    {pkg.billingNote}
                  </span>
                </div>

                <ul className="space-y-2 mb-4">
                  {(pkg.features || []).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          pkg.featured ? 'text-[#60A5FA]' : 'text-emerald-600'
                        }`}
                      />
                      <span className={pkg.featured ? 'text-slate-200' : 'text-slate-700'}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Admin Action Bar */}
              <div
                className={`px-4 py-3 border-t flex flex-wrap items-center justify-between gap-2 ${
                  pkg.featured
                    ? 'bg-white/[0.04] border-white/10'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(pkg)}
                    title={pkg.featured ? 'Switch to standard card' : 'Highlight as flagship card'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      pkg.featured
                        ? 'bg-[#2563EB] border-blue-400 text-white hover:bg-blue-600'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${pkg.featured ? 'fill-current' : ''}`} />
                    <span>{pkg.featured ? 'Flagship' : 'Highlight'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(pkg)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      pkg.featured
                        ? 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{pkg.isActive ? 'Hide' : 'Publish'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(pkg)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      pkg.featured
                        ? 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg)}
                    title="Delete permanently"
                    className={`inline-flex items-center justify-center p-1.5 rounded-lg border transition-colors ${
                      pkg.featured
                        ? 'bg-rose-500/15 border-rose-500/30 text-rose-300 hover:bg-rose-500/25'
                        : 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminPricingPage;
