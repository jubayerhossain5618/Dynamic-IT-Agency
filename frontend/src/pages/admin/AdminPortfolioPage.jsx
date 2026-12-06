import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Power,
  Star,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Search,
  Layers,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const PRESET_CATEGORIES = [
  'Website Development',
  'Meta Ads and Digital Marketing',
  'Landing Page Design',
  'Domain and Hosting Assistance',
  'Graphic Design and Branding',
  'SEO Services',
];

const PRESET_TAGS = [
  'Client Project',
  'Case Study',
  'Featured Work',
  'Sample Project',
  'Sample Campaign',
];

const INITIAL_FORM = {
  title: '',
  tag: 'Client Project',
  category: 'Website Development',
  clientName: '',
  description: '',
  details: '',
  deliverables: '',
  technologies: '',
  image: '',
  imageFileName: '',
  liveUrl: '',
  displayOrder: '0',
  isFeatured: false,
  isActive: true,
};

const AdminPortfolioPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const loadPortfolio = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/portfolio/manage');
      setItems(data.items || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not load portfolio items.',
      });
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      ...INITIAL_FORM,
      displayOrder: String(items.length + 1),
    });
    setFeedback({ type: '', message: '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      title: item.title || '',
      tag: item.tag || 'Client Project',
      category: item.category || 'Website Development',
      clientName: item.clientName || '',
      description: item.description || '',
      details: item.details || '',
      deliverables: (item.deliverables || []).join('\n'),
      technologies: (item.technologies || []).join(', '),
      image: item.image || '',
      imageFileName: item.imageFileName || '',
      liveUrl: item.liveUrl || '',
      displayOrder: String(item.displayOrder ?? 0),
      isFeatured: Boolean(item.isFeatured),
      isActive: Boolean(item.isActive),
    });
    setFeedback({ type: '', message: '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback({ type: '', message: '' });
    try {
      setUploadingImage(true);
      const payload = new FormData();
      payload.append('imageFile', file);

      const { data } = await api.post('/portfolio/upload-image', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFormData((prev) => ({
        ...prev,
        image: data.imageUrl || prev.image,
        imageFileName: data.imageFileName || '',
      }));
      setFeedback({
        type: 'success',
        message: 'Cover image uploaded. Save the project to apply changes.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Image upload failed. Ensure the file is a valid JPG or PNG under 8MB.',
      });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder) || 0,
      };

      if (editingId) {
        const { data } = await api.put(`/portfolio/${editingId}`, payload);
        setFeedback({ type: 'success', message: data.message || 'Portfolio project updated.' });
      } else {
        const { data } = await api.post('/portfolio', payload);
        setFeedback({ type: 'success', message: data.message || 'Portfolio project created.' });
      }

      setShowForm(false);
      setEditingId(null);
      await loadPortfolio();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not save portfolio project.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item) => {
    setFeedback({ type: '', message: '' });
    try {
      await api.put(`/portfolio/${item._id}`, { isActive: !item.isActive });
      setFeedback({
        type: 'success',
        message: !item.isActive
          ? `"${item.title}" is now published on the public Portfolio page.`
          : `"${item.title}" has been hidden from the public Portfolio page.`,
      });
      await loadPortfolio();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update visibility.',
      });
    }
  };

  const handleToggleFeatured = async (item) => {
    setFeedback({ type: '', message: '' });
    try {
      await api.put(`/portfolio/${item._id}`, { isFeatured: !item.isFeatured });
      setFeedback({
        type: 'success',
        message: !item.isFeatured
          ? `"${item.title}" is now featured on the Home page showcase.`
          : `"${item.title}" removed from the Home page showcase.`,
      });
      await loadPortfolio();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update featured status.',
      });
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.title}" from the portfolio? This action cannot be undone.`
    );
    if (!confirmed) return;

    setFeedback({ type: '', message: '' });
    try {
      const { data } = await api.delete(`/portfolio/${item._id}`);
      setFeedback({ type: 'success', message: data.message || 'Portfolio project deleted.' });
      await loadPortfolio();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not delete portfolio project.',
      });
    }
  };

  const categories = ['All', ...new Set(items.map((i) => i.category).filter(Boolean))];

  const filteredItems = items.filter((item) => {
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.clientName?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      (item.technologies || []).some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const publishedCount = items.filter((i) => i.isActive).length;
  const featuredCount = items.filter((i) => i.isActive && i.isFeatured).length;
  const hiddenCount = items.length - publishedCount;

  return (
    <DashboardLayout
      title="Portfolio Showcase Manager"
      subtitle="Add, edit, feature, publish, or remove agency portfolio projects shown on the public website"
      actions={
        <div className="flex items-center gap-2">
          <a
            href="/portfolio"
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
            <span>Add Portfolio Project</span>
          </button>
        </div>
      }
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Total Projects
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">{items.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600">
            Published (Live)
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">
            {publishedCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600">
            Featured on Home
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">
            {featuredCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Hidden / Draft
          </span>
          <p className="text-2xl font-extrabold font-display text-slate-900 mt-1">{hiddenCount}</p>
        </div>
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

      {/* Create / Edit Portfolio Project Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 mb-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold font-display text-slate-900">
                {editingId ? 'Edit Portfolio Project' : 'Add New Portfolio Project'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Changes reflect immediately on the public Portfolio page (and Home showcase if
                featured).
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
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., NovaCommerce Full-Stack Storefront"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  list="portfolio-categories-list"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Website Development"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <datalist id="portfolio-categories-list">
                  {PRESET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Badge Tag
                </label>
                <input
                  type="text"
                  list="portfolio-tags-list"
                  value={formData.tag}
                  onChange={(e) => setFormData((p) => ({ ...p, tag: e.target.value }))}
                  placeholder="Client Project"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <datalist id="portfolio-tags-list">
                  {PRESET_TAGS.map((tag) => (
                    <option key={tag} value={tag} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.clientName}
                  onChange={(e) => setFormData((p) => ({ ...p, clientName: e.target.value }))}
                  placeholder="e.g., TechNova Solutions Ltd."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order (Lowest First)
                </label>
                <input
                  type="number"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData((p) => ({ ...p, displayOrder: e.target.value }))}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            {/* Cover Image URL + Upload + Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cover Image URL *
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={formData.image}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          image: e.target.value,
                          imageFileName: '',
                        }))
                      }
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload JPG/PNG'}</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        disabled={uploadingImage}
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Live Project URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.liveUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, liveUrl: e.target.value }))}
                    placeholder="https://client-website.com"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Live Cover Preview
                </label>
                <div className="h-32 rounded-xl border border-slate-200 bg-slate-900 overflow-hidden flex items-center justify-center">
                  {formData.image ? (
                    <img
                      src={formData.image}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-slate-400 text-xs flex flex-col items-center gap-1">
                      <ImageIcon className="w-5 h-5" />
                      <span>Paste URL or upload image</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Card Summary (Max 400 chars) *
              </label>
              <textarea
                rows={2}
                required
                maxLength={400}
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                placeholder="Brief overview shown directly on the portfolio grid card..."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Case Study Overview (Shown in Modal) *
              </label>
              <textarea
                rows={3}
                required
                value={formData.details}
                onChange={(e) => setFormData((p) => ({ ...p, details: e.target.value }))}
                placeholder="Explain the technical architecture, business impact, and workflow details..."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technologies Used (Comma or Newline Separated)
                </label>
                <textarea
                  rows={3}
                  value={formData.technologies}
                  onChange={(e) => setFormData((p) => ({ ...p, technologies: e.target.value }))}
                  placeholder="React.js, Node.js, MongoDB, Tailwind CSS"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Included Deliverables (One Per Line)
                </label>
                <textarea
                  rows={3}
                  value={formData.deliverables}
                  onChange={(e) => setFormData((p) => ({ ...p, deliverables: e.target.value }))}
                  placeholder={
                    'Responsive 5-Page React Frontend\nExpress & MongoDB Backend\nAdmin Content Dashboard'
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <span>Published (Visible on Public Portfolio Page)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData((p) => ({ ...p, isFeatured: e.target.checked }))}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <span>Featured on Home Page Showcase</span>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm"
              >
                {submitting
                  ? 'Saving...'
                  : editingId
                  ? 'Save Project Changes'
                  : 'Publish Portfolio Project'}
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

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#101828] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
      </div>

      {/* Portfolio Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold font-display text-slate-900">
            No portfolio projects found
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Add your first agency project or clear your active search filters.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Portfolio Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between shadow-xs transition-all ${
                item.isActive ? 'border-slate-200' : 'border-slate-200 opacity-70'
              }`}
            >
              <div>
                <div className="h-44 bg-slate-900 relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#101828]/90 text-white">
                      {item.tag}
                    </span>
                    {item.isFeatured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500 text-white">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Home</span>
                      </span>
                    )}
                  </div>
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.isActive
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {item.isActive ? 'Live' : 'Hidden'}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px]">
                    #{item.displayOrder ?? 0}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2563EB]">{item.category}</span>
                    {item.clientName && (
                      <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                        {item.clientName}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold font-display text-slate-900 mt-1 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-3">
                    {item.description}
                  </p>

                  {item.technologies && item.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                      {item.technologies.length > 4 && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-500">
                          +{item.technologies.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(item)}
                    title={
                      item.isFeatured
                        ? 'Remove from Home Page Showcase'
                        : 'Feature on Home Page Showcase'
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      item.isFeatured
                        ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${item.isFeatured ? 'fill-current' : ''}`} />
                    <span>{item.isFeatured ? 'Featured' : 'Feature'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    title={item.isActive ? 'Hide from public page' : 'Publish to public page'}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{item.isActive ? 'Hide' : 'Publish'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Delete permanently"
                    className="inline-flex items-center justify-center p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600"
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

export default AdminPortfolioPage;
