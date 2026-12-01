// src/sections/TeamSection.jsx
import { motion } from 'framer-motion';
import { FaLinkedinIn, FaInstagram, FaTwitter, FaPhoneAlt } from 'react-icons/fa';
import SectionTitle from '../components/SectionTitle';
import { useState, useEffect } from 'react';
import { getDocuments } from '../firebase/firestore';
import { team as fallbackTeam } from '../data/team';

export default function TeamSection() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocuments('team', { sortBy: 'order', sortOrder: 'asc' })
      .then(data => {
        if (data.length > 0) {
          setTeam(data);
        } else {
          setTeam(fallbackTeam);
        }
      })
      .catch(() => setTeam(fallbackTeam))
      .finally(() => setLoading(false));
  }, []);


  if (loading) return <section className="section-py bg-dark-100 text-white text-center">Loading team...</section>;
  return (
    <section className="section-py bg-dark-100">
      <div className="container-custom">
        <SectionTitle
          tag="Our People"
          title={<>Meet Our <span className="text-gradient-gold">Expert Team</span></>}
          subtitle="Passionate professionals bringing decades of expertise to every project we undertake."
          center
        />

        <div className="flex flex-wrap justify-center gap-6 md:gap-10">
          {team.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="group text-center w-36 sm:w-40"
            >
              {/* Photo */}
              <div className="relative mb-4 mx-auto w-28 h-28">
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-white/10 bg-dark-200 flex items-center justify-center
                group-hover:border-gold transition-colors duration-400">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="w-full h-full items-center justify-center bg-gold/10 text-gold font-heading font-bold text-2xl"
                    style={{ display: member.image ? 'none' : 'flex' }}
                  >
                    {(member.name || 'JB').replace(/^Er\.?\s*/i, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')}
                  </div>
                </div>
                {/* Social overlay */}
                <div className="absolute inset-0 rounded-full bg-gold/80 flex items-center justify-center gap-2
                opacity-0 group-hover:opacity-100 transition-all duration-400">
                  {member.phone && (
                    <a href={`tel:${member.phone.replace(/\D/g, '')}`} className="text-dark hover:scale-110 transition-transform" title={member.phone}>
                      <FaPhoneAlt size={13} />
                    </a>
                  )}
                  { (member.socialLinks?.linkedin || member.social?.linkedin || member.linkedin) && <a href={member.socialLinks?.linkedin || member.social?.linkedin || member.linkedin} className="text-dark hover:scale-110 transition-transform">
                    <FaLinkedinIn size={14} />
                  </a> }
                  { (member.socialLinks?.instagram || member.social?.instagram || member.instagram) && <a href={member.socialLinks?.instagram || member.social?.instagram || member.instagram} className="text-dark hover:scale-110 transition-transform">
                    <FaInstagram size={14} />
                  </a> }
                  { (member.socialLinks?.twitter || member.social?.twitter || member.twitter) && <a href={member.socialLinks?.twitter || member.social?.twitter || member.twitter} className="text-dark hover:scale-110 transition-transform">
                    <FaTwitter size={14} />
                  </a> }
                </div>
              </div>

              <h4 className="text-white font-semibold text-sm mb-0.5 group-hover:text-gold transition-colors">
                {member.name}
              </h4>
              <p className="text-gold text-xs font-medium mb-0.5">{member.role || member.designation}</p>
              <p className="text-gray-600 text-xs">{member.experience} Exp.</p>
              {member.phone && (
                <a
                  href={`tel:${member.phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-gold transition-colors mt-1"
                >
                  <FaPhoneAlt size={9} className="text-gold" />
                  {member.phone}
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
