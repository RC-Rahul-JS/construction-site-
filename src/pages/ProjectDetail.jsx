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

  // Process galleries for backward compatibility
  let galleries = project.imageCategories || [];
  if (galleries.length === 0 && project.images && project.images.length > 0) {
      // Legacy flat images array
      const filteredLegacyImages = project.images.filter(img => img !== project.image);
      if (filteredLegacyImages.length > 0) {
          galleries = [{ category: 'Gallery', images: filteredLegacyImages }];
      }
  }

  const galleryCategories = ['All', ...new Set(galleries.map(g => g.category))];
  
  // Flatten all images for the lightbox, but filter them for the grid
  const allGalleryImages = galleries.flatMap(g => g.images);
  const lightboxSlides = allGalleryImages.map(img => ({ src: img, alt: project.title }));
  
  const displayImages = activeCategory === 'All' 
    ? allGalleryImages 
    : galleries.find(g => g.category === activeCategory)?.images || [];

  const openLightbox = (url) => {
    const index = allGalleryImages.indexOf(url);
    if (index !== -1) {
       setLightboxIndex(index);
       setLightboxOpen(true);
    }
  };

  return (
    <>
      <Helmet>
        <title>{project.title} | JabaliCircle Portfolio</title>
        <meta name="description" content={project.shortDesc || project.description} />
      </Helmet>

      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/95 via-dark/80 to-dark/30" />
        </div>
        <div className="container-custom relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl">
            <Link to="/portfolio" className="inline-flex items-center gap-2 text-gold text-sm mb-6 hover:gap-3 transition-all">
              <FiArrowLeft size={14} /> Back to Portfolio
            </Link>
            <span className="tag mb-4 inline-block">{project.categoryLabel || project.category}</span>
            <h1 className="font-heading text-5xl font-bold text-white mb-3">{project.title}</h1>
            {project.shortDesc && (
              <p className="text-gold text-xl font-heading italic mb-4 border-l-2 border-gold pl-4 py-1">{project.shortDesc}</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Project Details */}
      <section className="section-py bg-dark">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Main Content */}
            <div className="lg:col-span-2">
              
              <h2 className="font-heading text-3xl font-bold text-white mb-4">About This Project</h2>
              <p className="text-gray-400 leading-relaxed mb-6 whitespace-pre-wrap">{project.description}</p>
              
              {/* Materials */}
              {project.materials && (
                <div className="mb-12 p-6 glass-card rounded-xl">
                  <h3 className="text-white font-semibold mb-3">Materials & Craftsmanship</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{project.materials}</p>
                </div>
              )}

              {/* Categorized Photo Gallery */}
              {galleries.length > 0 && (
                <div className="mb-12 mt-12">
                  <h3 className="font-heading text-3xl font-bold text-white mb-8 border-b border-white/10 pb-4">Project Gallery</h3>
                  
                  {/* Category Filters */}
                  {galleryCategories.length > 2 && (
                    <div className="flex flex-wrap gap-2 mb-8">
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

                  {/* Gallery Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AnimatePresence mode="popLayout">
                      {displayImages.map((imgUrl, index) => (
                        <motion.div 
                          key={imgUrl} 
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.3 }}
                          className="rounded-xl overflow-hidden h-56 group relative cursor-pointer border border-white/5"
                          onClick={() => openLightbox(imgUrl)}
                        >
                          <img src={imgUrl} alt={`${project.title} gallery`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          <div className="absolute inset-0 bg-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-gold/90 text-dark flex items-center justify-center transform scale-50 group-hover:scale-100 transition-transform duration-300">
                                  <FiMaximize2 size={20} />
                              </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  {displayImages.length === 0 && (
                      <div className="text-center py-10 text-gray-500 italic">No images in this category.</div>
                  )}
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
