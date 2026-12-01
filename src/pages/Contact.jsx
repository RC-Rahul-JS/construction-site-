// src/pages/Contact.jsx
import { Helmet } from 'react-helmet-async';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend, FiCheck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { addDocument } from '../firebase/firestore';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function Contact() {
  const { settings, phoneLink, waLink, displayPhone, displayPhone2, displayWhatsapp, emailjs: keys } = useSiteSettings();

  const contactInfo = [
    { icon: FiMapPin, title: 'Office Address', lines: [settings.address] },
    { icon: FiPhone, title: 'Call & WhatsApp', lines: [`Call: ${displayPhone} (Yogesh Thakur)`, displayPhone2 ? `Call: ${displayPhone2} (Er. Lalit Bhangre)` : '', settings.whatsapp ? `WhatsApp: ${displayWhatsapp}` : ''].filter(Boolean) },
    { icon: FiMail, title: 'Email Address', lines: [settings.email, settings.emailProjects].filter(Boolean) },
    { icon: FiClock, title: 'Working Hours', lines: ['Mon – Sat: 9:00 AM – 7:00 PM', 'Sunday: 10:00 AM – 2:00 PM'] },
  ];

  const [form, setForm] = useState({ name: '', email: '', phone: '', service: '', budget: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const docData = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.service ? `Interested in ${form.service} (Budget: ${form.budget})` : 'General Inquiry',
        message: form.message,
        service: form.service,
        budget: form.budget,
        read: false,
      };
      await addDocument('contacts', docData);

      // ─── Email Notification ──────────────────────────────────────────────────
      if (keys?.serviceId && keys?.templateId && keys?.publicKey && window.emailjs) {
        try {
          await window.emailjs.send(
            keys.serviceId,
            keys.templateId,
            {
              from_name: form.name,
              from_email: form.email,
              phone: form.phone,
              subject: docData.subject,
              message: form.message,
              to_email: settings.email, // Send to the main office email
            },
            keys.publicKey
          );
        } catch (err) {
          console.error('Email notification failed:', err);
        }
      }

      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', service: '', budget: '', message: '' });
    } catch (error) {
      // Error handled silently
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <Helmet>
        <title>Contact Us | JabaliCircle Construction</title>
        <meta name="description" content="Get in touch with JabaliCircle Construction for free consultation, project quotation, or any queries about construction services in Seoni and across India." />
      </Helmet>

      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-dark-100 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-dark-100/60 to-dark-100" />
        <div className="container-custom relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="tag mb-4 inline-block">Get In Touch</span>
            <h1 className="font-heading text-5xl md:text-6xl font-bold text-white mb-4">
              Contact <span className="text-gradient-gold">Us</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Ready to start your dream project? Reach out for a free consultation today.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section-py bg-dark">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Left - Info */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-white mb-6">Let's Talk</h2>
              <p className="text-gray-400 text-sm leading-relaxed mb-8">
                Our team of experts is ready to discuss your construction project. Whether it's a small renovation or a large commercial development — we're here to help.
              </p>

              <div className="space-y-6 mb-8">
                {contactInfo.map(({ icon: Icon, title, lines }) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center shrink-0">
                      <Icon size={17} className="text-gold" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm mb-1">{title}</p>
                      {lines.map((l, i) => <p key={i} className="text-gray-400 text-sm">{l}</p>)}
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp */}
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 w-full bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] px-5 py-4 rounded-xl hover:bg-[#25D366]/20 transition-all duration-300"
              >
                <FaWhatsapp size={22} />
                <div>
                  <p className="font-semibold text-sm">Chat on WhatsApp</p>
                  <p className="text-[#25D366]/70 text-xs">Quick response guaranteed</p>
                </div>
              </a>
            </div>

            {/* Right - Form */}
            <div className="lg:col-span-2">
              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-16 rounded-2xl text-center h-full flex flex-col items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mb-6">
                    <FiCheck size={36} className="text-green-400" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-white mb-3">Message Sent!</h3>
                  <p className="text-gray-400 mb-6">Thank you for contacting us. Our team will get back to you within 24 hours.</p>
                  <button onClick={() => setSubmitted(false)} className="btn-gold">Send Another Message</button>
                </motion.div>
              ) : (
                <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="glass-card p-8 md:p-10 rounded-2xl space-y-6">
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-gray-400 text-xs mb-2">Full Name *</label>
                      <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Rahul Sharma" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-xs mb-2">Phone Number *</label>
                      <input type="tel" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className="input-field" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs mb-2">Email Address *</label>
                    <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" className="input-field" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-gray-400 text-xs mb-2">Service Interested In</label>
                      <select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} className="select-field">
                        <option value="">Select a service</option>
                        <option>Architectural Design</option>
                        <option>Building Planning</option>
                        <option>Map Approval</option>
                        <option>Structural Design</option>
                        <option>Construction</option>
                        <option>Turn Key Project</option>
                        <option>Land Survey with Advance instrument</option>
                        <option>Colony Planning & Development</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-400 text-xs mb-2">Estimated Budget</label>
                      <select value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} className="select-field">
                        <option value="">Select budget range</option>
                        <option>Under ₹25 Lakh</option>
                        <option>₹25 – 50 Lakh</option>
                        <option>₹50 Lakh – 1 Crore</option>
                        <option>₹1 – 3 Crore</option>
                        <option>₹3 Crore+</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs mb-2">Your Message *</label>
                    <textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="Describe your project requirements, location, timeline, and any specific needs..." className="textarea-field" />
                  </div>
                  <button type="submit" disabled={loading} className="btn-gold w-full justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                    {loading ? (
                      <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-dark/30 border-t-dark rounded-full animate-spin" /> Sending...</span>
                    ) : (
                      <><FiSend size={15} /> Send Message</>
                    )}
                  </button>
                </motion.form>
              )}
            </div>
          </div>

          {/* Map */}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
            className="mt-14 rounded-2xl overflow-hidden border border-white/5 relative">
            <div className="absolute top-4 right-4 z-10">
              <a
                href={settings.googleMapsLink || "https://www.google.com/maps/search/3HR2%2B86M%2C%20PWD%20Colony%2C%20Barapatthar%2C%20Seoni%2C%20Madhya%20Pradesh%20480661%2C%20India/@22.0909,79.5508,17z?hl=en"}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold text-xs py-2 px-4 shadow-lg flex items-center gap-1.5"
              >
                <FiMapPin size={13} /> View on Google Maps
              </a>
            </div>
            <div className="h-[420px]">
              <iframe
                title="JabaliCircle Office Location"
                src={settings.googleMapsEmbed || "https://maps.google.com/maps?q=22.0909,79.5508&hl=en&z=17&output=embed"}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              />
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
