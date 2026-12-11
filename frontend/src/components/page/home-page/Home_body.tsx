import Banner from "./Banner";
import CategorySection from "./CategorySection";
import FeaturedItems from "./FeaturedItems";
import PopularItems from "./PopularItems";
import Testimonials from "./Testimonials";
import WhyChooseUs from "./WhyChooseUs";

const HomePage = () => {
  return (
    <div>
      <Banner />
      <FeaturedItems />
      <CategorySection />
      <PopularItems />
      <WhyChooseUs />
      <Testimonials />
    </div>
  );
};

export default HomePage;
