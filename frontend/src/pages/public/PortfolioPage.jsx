import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  Settings2,
  X,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import TypewriterText from '../../components/common/TypewriterText';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const PortfolioPage = () => {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/portfolio');
        setProjects(data.items || []);
      } catch (_err) {
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  const categories = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];

  const filtered =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
      <Navbar />

      {/* Header — Deep Midnight Portfolio Archive & Live Typing Brief */}
      <section className="bg-[#0B1120] bg-architectural-grid-dark text-white border-b border-slate-800 py-16 sm:py-20 relative overflow-hidden">
        {/* Ambient radial glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[240px] bg-[#2563EB]/20 blur-[120px] rounded-full" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-[460px] h-[220px] bg-[#60A5FA]/10 blur-[120px] rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 animate-reveal-up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#131C31] border border-blue-500/30">
                  <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#60A5FA]">
                    // LIVE AGENCY PORTFOLIO ({projects.length} PROJECTS)
                  </span>
                </div>
                {isAdmin && (
                  <Link
                    to="/admin/portfolio"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-semibold transition-colors shadow-md shadow-blue-600/25"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Manage Portfolio</span>
                  </Link>
                )}
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight leading-[1.12]">
                Representative Digital{' '}
                <span className="bg-gradient-to-r from-[#60A5FA] via-blue-300 to-white bg-clip-text text-transparent">
                  Projects & Deliverables
                </span>
              </h1>
            </div>
            <div className="lg:col-span-5">
              <TypewriterText
                label="PORTFOLIO // DELIVERABLE ARCHIVE"
                text="Explore live project configurations and client deliverables across our service categories to see the engineering and marketing quality we deliver."
              />
            </div>
          </div>

          {/* Category Filter — Deep Slate Bar */}
          <div className="mt-10 bg-[#101828]/95 rounded-2xl border border-slate-800 p-2.5 flex flex-wrap gap-2 shadow-2xl">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/30 border border-blue-400/30'
                    : 'bg-[#141E33] border border-slate-800 text-slate-300 hover:text-white hover:bg-[#192640] hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl border border-slate-200/90 h-96 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-bold font-display text-[#101828]">
              No portfolio projects published in this category yet.
            </p>
            {activeCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#101828] text-white text-xs font-semibold"
              >
                View All Projects
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((project) => (
              <div
                key={project._id}
                className="studio-card bg-white rounded-xl border border-slate-200/90 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="h-52 overflow-hidden bg-slate-900 relative">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#101828]/85 text-white">
                      {project.tag || 'Client Project'}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#2563EB]">
                        {project.category}
                      </span>
                      {project.clientName && (
                        <span className="text-[11px] text-[#667085] truncate max-w-[150px]">
                          {project.clientName}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold font-display text-[#101828] mt-1 mb-2">
                      {project.title}
                    </h2>
                    <p className="text-sm text-[#667085] leading-relaxed mb-4">
                      {project.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-slate-100 space-y-4">
                  {project.technologies && project.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-[#20242C]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="group/btn w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F8F7F4] hover:bg-[#101828] border border-slate-200/90 hover:border-[#101828] text-xs font-semibold text-[#101828] hover:text-white transition-all duration-200"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#2563EB] group-hover/btn:text-[#60A5FA] transition-colors" />
                      <span>View Project Details</span>
                    </span>
                    <span className="w-6 h-6 rounded-lg bg-white group-hover/btn:bg-white/10 border border-slate-200/80 group-hover/btn:border-white/15 flex items-center justify-center transition-all">
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#101828] group-hover/btn:text-white group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Project Details Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-56 w-full overflow-hidden bg-slate-900 relative">
              <img
                src={selectedProject.image}
                alt={selectedProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-[#101828]/80 text-white hover:bg-[#101828]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="absolute bottom-4 left-4 px-3 py-1 rounded-md text-xs font-semibold bg-[#101828]/90 text-white">
                {selectedProject.tag || 'Client Project'} • {selectedProject.category}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                {selectedProject.clientName && (
                  <span className="text-xs font-semibold text-[#2563EB] block mb-1">
                    Client: {selectedProject.clientName}
                  </span>
                )}
                <h3 className="text-2xl font-bold font-display text-[#101828]">
                  {selectedProject.title}
                </h3>
                <p className="text-sm text-[#667085] mt-2 leading-relaxed">
                  {selectedProject.details}
                </p>
              </div>

              {selectedProject.deliverables && selectedProject.deliverables.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-2.5">
                    Included Deliverables
                  </h4>
                  <ul className="space-y-2">
                    {selectedProject.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2 text-sm text-[#20242C]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/customer/requests/new"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <span>Request a Similar Project</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#101828] hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      <span>Visit Live Project</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#20242C]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default PortfolioPage;
