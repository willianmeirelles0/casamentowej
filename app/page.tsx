import BigDay from "@/components/BigDay";
import CoresReservadas from "@/components/CoresReservadas";
import FioDourado from "@/components/FioDourado";
import Footer from "@/components/Footer";
import GiftList from "@/components/GiftList";
import Hero from "@/components/Hero";
import LocationSection from "@/components/LocationSection";
import Navbar from "@/components/Navbar";
import OurStory from "@/components/OurStory";
import Roleta from "@/components/Roleta";
import PausaForaDaTela from "@/components/PausaForaDaTela";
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
        <CoresReservadas />
        <LocationSection />
        {/* um fundo escuro só para toda a noite: se o celular arredondar mal a emenda entre duas
            seções, a fresta também é escura */}
        <div className="bg-noite">
          <GiftList />
          <RsvpSection />
          <Footer />
        </div>
        <FioDourado />
        <PausaForaDaTela />
      </main>
    </>
  );
}
