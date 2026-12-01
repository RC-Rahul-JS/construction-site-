// src/context/SiteSettingsContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { getDocumentById } from '../firebase/firestore';

const SiteSettingsContext = createContext(null);

// Default fallback values (used if Firebase hasn't been set up yet)
const defaultSettings = {
  siteName: 'JabaliCircle Construction',
  tagline: 'Building Dreams Into Reality',
  logo: '/logo.png',
  logoTextWhite: 'JabaliCircle',
  logoTextGold: 'Construction',
  logoIcon: 'J',
  logoSubText: 'Construction',
  phone: '+91 86027 67996',
  phone2: '+91 88715 58546',
  whatsapp: '918602767996',
  email: 'YYogesh003@gmail.com',
  emailProjects: 'YYogesh003@gmail.com',
  emailCareers: 'YYogesh003@gmail.com',
  address: 'Shop -03 , First floor , beside MPG bank , Sindhiya Chowk, Seoni . (M.P.)',
  facebook: '#',
  instagram: '#',
  youtube: '#',
  linkedin: '#',
  footerText: '',
  googleMapsEmbed: 'https://maps.google.com/maps?q=22.0909,79.5508&hl=en&z=17&output=embed',
  googleMapsLink: 'https://www.google.com/maps/search/3HR2%2B86M%2C%20PWD%20Colony%2C%20Barapatthar%2C%20Seoni%2C%20Madhya%20Pradesh%20480661%2C%20India/@22.0909,79.5508,17z?hl=en',
  whatsappMessage: "Hello! I'm interested in your construction services.",
};

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocumentById('settings', 'global')
      .then(data => {
        if (data) {
          setSettings({ ...defaultSettings, ...data });
        }
      })
      .catch(() => {
        // Use defaults silently
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (settings.favicon) {
      let iconLink = document.querySelector("link[rel*='icon']");
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'shortcut icon';
        document.head.appendChild(iconLink);
      }
      iconLink.type = 'image/png';
      iconLink.href = settings.favicon;
    }
  }, [settings.favicon]);

  // Helper: clean number and add 91 if it's 10 digits
  const formatForLink = (num) => {
    if (!num) return '';
    const clean = num.replace(/\D/g, '');
    return clean.length === 10 ? `91${clean}` : clean;
  };

  const phoneClean = formatForLink(settings.phone);
  const phone2Clean = formatForLink(settings.phone2);
  const waNumber = formatForLink(settings.whatsapp);
  
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(settings.whatsappMessage || defaultSettings.whatsappMessage)}`;
  const waLinkPlain = `https://wa.me/${waNumber}`;
  const phoneLink = `tel:${phoneClean}`;
  const phone2Link = phone2Clean ? `tel:${phone2Clean}` : '';

  // For display (e.g. +91 70894 49249)
  const displayPhone = settings.phone?.replace(/\D/g, '').length === 10 ? `+91 ${settings.phone}` : settings.phone;
  const displayPhone2 = settings.phone2?.replace(/\D/g, '').length === 10 ? `+91 ${settings.phone2}` : settings.phone2;
  const displayWhatsapp = settings.whatsapp?.replace(/\D/g, '').length === 10 ? `+91 ${settings.whatsapp}` : settings.whatsapp;

  return (
    <SiteSettingsContext.Provider value={{
      settings,
      loading,
      phoneLink,
      phone2Link,
      waLink,
      waLinkPlain,
      phoneClean,
      displayPhone,
      displayPhone2,
      displayWhatsapp,
      emailjs: {
        serviceId: settings.emailjsServiceId,
        templateId: settings.emailjsTemplateId,
        publicKey: settings.emailjsPublicKey
      }
    }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
