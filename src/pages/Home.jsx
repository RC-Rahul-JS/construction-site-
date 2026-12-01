// src/pages/Home.jsx
import { Helmet } from 'react-helmet-async';
import HeroSlider from '../sections/HeroSlider';
import StatsCounter from '../sections/StatsCounter';
import ServicesPreview from '../sections/ServicesPreview';
import FeaturedProjects from '../sections/FeaturedProjects';
import ConstructionProcess from '../sections/ConstructionProcess';
import WhyChooseUs from '../sections/WhyChooseUs';
import Testimonials from '../sections/Testimonials';
import TeamSection from '../sections/TeamSection';
import CostCalculator from '../sections/CostCalculator';
import FAQSection from '../sections/FAQSection';
import BlogPreview from '../sections/BlogPreview';
import CTABanner from '../sections/CTABanner';

export default function Home() {
  return (
    <>
      <Helmet>
        <title>JabaliCircle Construction | Premium Architecture & Construction in India</title>
        <meta name="description" content="JabaliCircle is India's premier construction company offering turnkey construction, architecture, bungalow design, interior design, renovation, and Vastu consultancy services across India, with our main location in Seoni, M.P." />
      </Helmet>
      <HeroSlider />
      <StatsCounter />
      <ServicesPreview />
      <FeaturedProjects />
      <ConstructionProcess />
      <WhyChooseUs />
      <Testimonials />
      <CostCalculator />
      <TeamSection />
      <FAQSection />
      {/* <BlogPreview /> */}
      <CTABanner />
    </>
  );
}
