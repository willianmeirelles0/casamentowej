import BigDay from "@/components/BigDay";
import FioDourado from "@/components/FioDourado";
import Footer from "@/components/Footer";
import GiftList from "@/components/GiftList";
import Hero from "@/components/Hero";
import LocationSection from "@/components/LocationSection";
import Navbar from "@/components/Navbar";
import OurStory from "@/components/OurStory";
import Roleta from "@/components/Roleta";
import RsvpSection from "@/components/RsvpSection";

export default function Home() {
  return (
    <>
      <Navbar />
      {/* clip aqui, e não só no body: os cartões que entram pela lateral alargariam a página no celular */}
      <main className="relative isolate z-[1] overflow-x-clip">
        <Hero />
        <Roleta />
        <OurStory />
        <BigDay />
        <LocationSection />
        <GiftList />
        <RsvpSection />
        <FioDourado />
      </main>
      <Footer />
    </>
  );
}
