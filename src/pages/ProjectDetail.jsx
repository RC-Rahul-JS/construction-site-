// src/pages/ProjectDetail.jsx
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiClock, FiUser, FiMaximize2 } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import { useState, useEffect } from 'react';
import { getDocumentById, getDocuments } from '../firebase/firestore';
import CTABanner from '../sections/CTABanner';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otherProjects, setOtherProjects] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    setLoading(true);
    getDocumentById('portfolio', id)
      .then(data => {
        setProject(data || null);
        setActiveCategory('All'); // Reset category when project changes
      })
      .catch(() => setProject(null))
      .finally(() => setLoading(false));

    getDocuments('portfolio', { sortBy: 'createdAt', sortOrder: 'desc', limitTo: 4 })
      .then(data => setOtherProjects(data))
      .catch(() => setOtherProjects([]));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark pt-32 pb-24 flex items-center justify-center">
        <div className="loader-ring" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark pt-20">
        <div className="text-center">
          <h2 className="text-white font-heading text-3xl mb-4">Project not found</h2>
          <Link to="/portfolio" className="btn-gold">Back to Portfolio</Link>
        </div>
      </div>
    );
  }

  const details = [
    { icon: FiMapPin, label: 'Location', value: project.location },
    { icon: FiClock, label: 'Duration', value: project.duration },
    { icon: FaRupeeSign, label: 'Budget', value: project.budget },
    { icon: FiUser, label: 'Client', value: project.client },
  ];

  // Process galleries for backward compatibility & always include cover image
  let rawGalleries = project.imageCategories || [];
  if (rawGalleries.length === 0 && project.images && project.images.length > 0) {
    rawGalleries = [{ category: 'Gallery', images: project.images }];
  }

  const coverUrl = project.image || (project.images && project.images[0]) || '';
  const uniqueGallerySet = new Set();
  if (coverUrl) uniqueGallerySet.add(coverUrl);
  rawGalleries.forEach(g => (g.images || []).forEach(img => { if (img) uniqueGallerySet.add(img); }));

  const allGalleryImages = Array.from(uniqueGallerySet);
  const galleryCategories = rawGalleries.length > 1
    ? ['All', ...new Set(rawGalleries.map(g => g.category))]
    : [];

  const lightboxSlides = allGalleryImages.map(img => ({ src: img, alt: project.title }));

  const displayImages = activeCategory === 'All'
    ? allGalleryImages
    : rawGalleries.find(g => g.category === activeCategory)?.images || [];

  const openLightbox = (url) => {
    const index = allGalleryImages.indexOf(url);
    setLightboxIndex(index !== -1 ? index : 0);
    setLightboxOpen(true);
  };

  return (
    <>
      <Helmet>
        <title>{project.title} | JabaliCircle Portfolio</title>
        <meta name="description" content={project.shortDesc || project.description} />
      </Helmet>

      {/* Hero Header */}
      <section className="relative pt-28 pb-12 overflow-hidden bg-dark-100">
        <div className="absolute inset-0">
          {coverUrl && <img src={coverUrl} alt={project.title} className="w-full h-full object-cover opacity-20" />}
          <div className="absolute inset-0 bg-gradient-to-b from-dark/90 via-dark/85 to-dark" />
        </div>
        <div className="container-custom relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <Link to="/portfolio" className="inline-flex items-center gap-2 text-gold text-sm mb-5 hover:gap-3 transition-all">
              <FiArrowLeft size={14} /> Back to Portfolio
            </Link>
            <div className="mb-3">
              <span className="tag inline-block">{project.categoryLabel || project.category}</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-white mb-3">{project.title}</h1>
            {project.shortDesc && (
              <p className="text-gold text-lg sm:text-xl font-heading italic border-l-2 border-gold pl-4 py-1">{project.shortDesc}</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* 1. Cover Image + 2. Full Gallery (Cover + All Gallery Images) */}
      <section className="pt-4 pb-12 bg-dark">
        <div className="container-custom">
          {/* Primary Cover Image (Full Uncropped Showcase) */}
          {coverUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onClick={() => openLightbox(coverUrl)}
              className="relative max-w-4xl mx-auto rounded-2xl overflow-hidden mb-12 p-2.5 sm:p-4 bg-dark-200/90 border border-gold/25 hover:border-gold/50 group cursor-pointer shadow-[0_20px_60px_rgba(0,0,0,0.65)] transition-all duration-300"
            >
              {/* Soft ambient backdrop so wide/tall images blend naturally */}
              <img
                src={coverUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 scale-110 pointer-events-none"
              />
              <div className="relative z-10 flex items-center justify-center rounded-xl overflow-hidden bg-dark/40">
                <img
                  src={coverUrl}
                  alt={project.title}
                  className="w-full h-auto max-h-[360px] sm:max-h-[440px] object-contain mx-auto rounded-xl transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </div>
              <div className="absolute top-5 left-5 z-20">
                <span className="px-3 py-1 rounded-full bg-gold text-dark text-[11px] font-bold uppercase tracking-wider shadow-lg">
                  Cover Image
                </span>
              </div>
              <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark/85 backdrop-blur-md border border-gold/40 text-gold text-xs font-medium group-hover:bg-gold group-hover:text-dark transition-all shadow-lg">
                <FiMaximize2 size={14} />
                <span className="hidden sm:inline">View Full</span>
              </div>
            </motion.div>
          )}

          {/* Cover + Complete Gallery Masonry (Full Uncropped Images) */}
          {allGalleryImages.length > 0 && (
            <div className="mb-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
                <div>
                  <span className="text-gold text-xs uppercase tracking-[0.2em] font-semibold block mb-1">Visual Showcase</span>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                    Project <span className="text-gradient-gold">Gallery</span>
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-xs font-medium self-start sm:self-auto">
                  {displayImages.length} {displayImages.length === 1 ? 'Photo' : 'Photos'} • Click any photo to zoom
                </span>
              </div>

              {/* Category Filters */}
              {galleryCategories.length > 2 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {galleryCategories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`filter-btn text-xs ${activeCategory === cat ? 'active' : ''}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* Attractive Full-Image Masonry Grid (Zero Cropping) */}
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                {displayImages.map((imgUrl, idx) => (
                  <motion.div
                    key={imgUrl}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.3) }}
                    className="break-inside-avoid mb-5 rounded-2xl overflow-hidden bg-dark-200 p-1.5 border border-white/10 hover:border-gold/50 hover:shadow-[0_12px_35px_rgba(201,168,76,0.18)] group relative cursor-pointer transition-all duration-300"
                    onClick={() => openLightbox(imgUrl)}
                  >
                    <div className="relative rounded-xl overflow-hidden bg-dark-100">
                      <img
                        src={imgUrl}
                        alt={`${project.title} photo ${idx + 1}`}
                        className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                      {imgUrl === coverUrl && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-dark/85 backdrop-blur-sm border border-gold/50 text-gold text-[10px] font-semibold shadow">
                          Cover
                        </span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                        <span className="text-white text-xs font-medium tracking-wide">
                          Photo {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-gold text-dark flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                          <FiMaximize2 size={15} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              {displayImages.length === 0 && (
                <div className="text-center py-10 text-gray-500 italic">No images in this category.</div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. Remaining Project Details (Below Cover & Gallery) */}
      <section className="pt-6 pb-20 bg-dark">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <h2 className="font-heading text-3xl font-bold text-white mb-4">About This Project</h2>
              <p className="text-gray-400 leading-relaxed mb-6 whitespace-pre-wrap">{project.description}</p>

              {/* Materials */}
              {project.materials && (
                <div className="mb-8 p-6 glass-card rounded-xl">
                  <h3 className="text-white font-semibold mb-3">Materials & Craftsmanship</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{project.materials}</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div>
              <div className="glass-card-gold p-8 rounded-2xl sticky top-28">
                <h3 className="font-heading text-xl font-bold text-white mb-6">Project Snapshot</h3>
                <div className="space-y-5">
                  {details.map(({ icon: Icon, label, value }) => value && (
                    <div key={label} className="flex items-start gap-3 pb-4 border-b border-white/5 last:border-0">
                      <Icon size={16} className="text-gold mt-0.5 shrink-0" />
                      <div>
                        <p className="text-gray-500 text-xs mb-0.5">{label}</p>
                        <p className="text-white text-sm font-medium">{value}</p>
                      </div>
                    </div>
                  ))}
                  {project.area && (
                    <div className="pb-4 border-b border-white/5">
                      <p className="text-gray-500 text-xs mb-1">Area</p>
                      <p className="text-white text-sm font-medium">{project.area}</p>
                    </div>
                  )}
                </div>
                <Link to="/contact" className="btn-gold w-full justify-center mt-8 shadow-gold">
                  Start Your Project
                </Link>
              </div>
            </div>
          </div>

          {/* Related Projects */}
          {otherProjects.length > 1 && (
            <div className="mt-24 pt-12 border-t border-white/10">
              <div className="flex justify-between items-end mb-8">
                <h3 className="font-heading text-3xl font-bold text-white">More Projects</h3>
                <Link to="/portfolio" className="text-gold text-sm hover:underline flex items-center gap-1">View All <FiArrowLeft className="rotate-180" /></Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {otherProjects.filter(p => p.id !== project.id).slice(0, 3).map(p => (
                  <Link key={p.id} to={`/portfolio/${p.id}`} className="group project-card rounded-xl overflow-hidden bg-dark-200 border border-white/5 hover:border-gold/30 transition-all duration-400 hover:shadow-gold block">
                    <div className="h-56 overflow-hidden">
                      <img src={p.image || (p.images && p.images[0])} alt={p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <div className="p-5">
                      <div className="text-gold text-[10px] uppercase tracking-wider mb-2 font-semibold">{p.categoryLabel || p.category}</div>
                      <h4 className="text-white font-semibold text-lg group-hover:text-gold transition-colors">{p.title}</h4>
                      <p className="text-gray-500 text-sm mt-1">{p.location}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={lightboxIndex}
        slides={lightboxSlides}
      />

      <CTABanner />
    </>
  );
}
