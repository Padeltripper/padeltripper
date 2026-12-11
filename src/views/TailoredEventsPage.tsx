'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import TailoredEventRequestSection from '../components/TailoredEventRequestSection';

export default function TailoredEventsPage() {
  return (
    <main>
      <section className="relative min-h-[460px] md:min-h-[50vh] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/padel-group-holiday.jpg"
            alt="Tailored Padel Tripper group experience in Alicante"
            fill
            className="object-cover object-[center_42%] brightness-[0.32]"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-4">Tailored Events</p>
            <h1 className="font-serif text-4xl md:text-6xl font-black text-white uppercase mb-4 max-w-4xl">
              Private Padel Holidays <span className="text-brand-red">in Alicante</span>
            </h1>
            <p className="text-white/60 max-w-2xl text-lg font-light">
              Bring your friends, club or coaching group to Spain. We organise and host your trip around your group’s dates and playing levels.
            </p>
            <a href="#tailored-request" className="inline-block mt-6 px-7 py-4 bg-brand-red text-white font-semibold rounded-full hover:bg-brand-dark transition-colors">Plan Your Group Trip</a>
          </motion.div>
        </div>
      </section>

      <TailoredEventRequestSection />
    </main>
  );
}
