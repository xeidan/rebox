import Hero from "@/components/home/hero";
import CategorySection from "@/components/home/categories";
import BestDeals from "@/components/home/best-deals";
import BestSellers from "@/components/home/best-sellers";
import TrustBanner from "@/components/home/trust-banner";
import ReviewsSection from "@/components/home/reviews";
import FaqSection from "@/components/home/faq";
import Newsletter from "@/components/home/newsletter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f6f4ff]">
      <Hero />

      <CategorySection />

      <BestDeals />

      <BestSellers />

      <TrustBanner />

      <ReviewsSection />

      <FaqSection />

      <Newsletter />
    </div>
  );
}