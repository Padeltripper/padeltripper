'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function VenuesPage() {
  return (
    <main>
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/group-photo.jpg"
            alt="Padel Tripper guests together in Alicante"
            fill
            className="object-cover object-center brightness-[0.32]"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-4">Play &amp; Stay</p>
            <h1 className="font-serif text-4xl md:text-6xl font-black text-white uppercase mb-4 max-w-4xl">
              Where You&apos;ll <span className="text-brand-red">Play &amp; Stay</span>
            </h1>
            <p className="text-white max-w-2xl text-lg font-normal">
              Discover the clubs, courts and hotel behind our Alicante padel holidays. We&apos;ll take care of the organisation so you can enjoy your time on and off the court.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-6 bg-brand-light border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 max-w-3xl">
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-3">Six hours of coaching</p>
            <h2 className="font-serif text-3xl md:text-4xl font-black uppercase text-brand-dark mb-5">Where You&apos;ll <span className="text-brand-red">Train</span></h2>
            <p className="text-stone-600 leading-relaxed">Being based in Alicante, we know the local padel community and its clubs well. We can arrange coaching at Club Social Padel Pau 5 or Club Montemar, with sessions designed to help you improve your game and enjoy your time on court. All our regular coaching and social match venues are within five minutes of Hotel Alicante Golf, so you can spend more time playing and less time travelling.</p>
            <p className="text-stone-600 leading-relaxed mt-4">For private groups, we&apos;re happy to discuss your preferred club or coach and tailor the holiday to suit you, subject to availability. We&apos;ll confirm your coaching arrangements before booking.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <article className="rounded-3xl overflow-hidden border border-stone-200 bg-white">
              <div className="h-64 md:h-80 bg-brand-dark flex items-center justify-center px-6 text-center"><p className="font-serif text-3xl font-black text-white">Club Social Padel <span className="text-brand-red">Pau 5</span></p></div>
              <div className="p-6"><h3 className="font-serif text-2xl font-black text-brand-dark mb-3">Club Social Padel Pau 5</h3><p className="text-stone-600 leading-relaxed">Experience the friendly atmosphere of a local Spanish padel club. Our coaching sessions at Pau 5 focus on improving your technique, developing your tactical understanding and building confidence in match situations. Sessions are adapted to your playing level, so you can get more out of your time on court.</p></div>
            </article>
            <article className="rounded-3xl overflow-hidden border border-stone-200 bg-white">
              <Image src="/images/venues/montemar.jpg" alt="Club Montemar in Alicante" width={1400} height={900} sizes="(max-width: 768px) 100vw, 48vw" className="w-full h-64 md:h-80 object-cover" />
              <div className="p-6"><h3 className="font-serif text-2xl font-black text-brand-dark mb-3">Club Montemar</h3><p className="text-stone-600 leading-relaxed">An established padel club in Alicante, offering another great setting for coaching and tailored group holidays, subject to availability.</p></div>
            </article>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 px-6 bg-white border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 md:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="order-2 lg:order-1"
          >
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-4">Six hours of social matches</p>
            <h2 className="font-serif text-3xl md:text-4xl font-black uppercase text-brand-dark mb-5">
              Bela <span className="text-brand-red">Padel Center</span>
            </h2>
            <p className="text-stone-600 leading-relaxed mb-6">
              Put your coaching into practice at Bela Padel Center with six hours of organised social matches. We arrange the games so you can play with different people and enjoy the friendly atmosphere.
            </p>
            <p className="text-stone-600 leading-relaxed mb-6">
              Whether you travel alone or with friends, we&apos;ll help you settle in and enjoy the social side of padel.
            </p>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.05 }}
            className="order-1 lg:order-2"
          >
            <div className="rounded-3xl overflow-hidden border border-stone-200 shadow-sm">
              <Image
                src="/images/venues/bela-center.webp"
                alt="Bela Padel Center courts in Alicante"
                width={1400}
                height={900}
                className="w-full h-[420px] object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 md:py-24 px-6 bg-brand-light border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="mb-10 md:mb-12 max-w-3xl"
          >
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-4">Your Stay</p>
            <h2 className="font-serif text-3xl md:text-4xl font-black uppercase text-brand-dark mb-4">
              4* Hotel <span className="text-brand-red">Alicante Golf</span>
            </h2>
            <p className="text-stone-600 leading-relaxed">
              After a day on court, relax at our four-star hotel. Breakfast is included, and you&apos;re close to local restaurants, bars and San Juan beach.
            </p>
            <p className="text-stone-600 leading-relaxed mt-4">
              We chose this hotel as a comfortable base for your holiday. All our regular padel venues are within five minutes, giving you more time to relax between sessions and get to know the rest of the group.
            </p>
          </motion.div>

          <div className="rounded-3xl border border-brand-dark/10 bg-brand-dark p-5 md:p-7">
            <div className="grid md:grid-cols-12 gap-4 md:gap-5 items-start">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                className="md:col-span-7 rounded-2xl overflow-hidden border border-white/15"
              >
                <Image
                  src="/images/venues/Hotel-piscina.webp"
                  alt="Pool area in Hotel Alicante Golf"
                  width={1600}
                  height={1060}
                  className="block w-full h-[310px] md:h-[430px] object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 58vw"
                />
              </motion.div>

              <div className="md:col-span-5 h-[310px] md:h-[430px] grid grid-rows-2 gap-4 md:gap-5">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: 0.05 }}
                  className="rounded-2xl overflow-hidden border border-white/15 h-full"
                >
                  <Image
                    src="/images/venues/Hotel-golf.jpg"
                    alt="Hotel Alicante Golf exterior"
                    width={900}
                    height={700}
                    className="w-full h-full object-cover object-center"
                    sizes="(max-width: 768px) 50vw, 34vw"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-2 gap-4 md:gap-5 h-full"
                >
                  <div className="rounded-2xl overflow-hidden border border-white/15 h-full">
                    <Image
                      src="/images/venues/Hotel-comedor.webp"
                      alt="Dining area in Hotel Alicante Golf"
                      width={900}
                      height={700}
                      className="w-full h-full object-cover object-center"
                      sizes="(max-width: 768px) 50vw, 17vw"
                    />
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-white/15 h-full">
                    <Image
                      src="/images/venues/Hotel-habitacion.jpg"
                      alt="Hotel room at Alicante Golf"
                      width={900}
                      height={700}
                      className="w-full h-full object-cover object-center"
                      sizes="(max-width: 768px) 50vw, 17vw"
                    />
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="pt-8 md:pt-9">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 md:px-6 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-1">What&apos;s included</p>
                  <p className="text-white font-medium">4* accommodation with B&amp;B included, close to clubs and social spots.</p>
                  <p className="text-white/65 text-sm mt-1">Our team is on hand throughout your holiday.</p>
                </div>
                <Sparkles size={18} className="text-brand-red shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 px-6 bg-white border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto rounded-3xl border border-stone-200 bg-white p-7 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-3">Ready To Join</p>
            <h3 className="font-serif text-2xl md:text-3xl font-black uppercase text-brand-dark mb-3">
              Your Next <span className="text-brand-red">Padel Holiday</span> Starts Here
            </h3>
            <p className="text-stone-600 leading-relaxed">Four days of padel, sunshine and great company. From £745pp, including four-star accommodation and 12 hours of padel. Fully hosted, with five-star Trustpilot reviews and PTS financial protection.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-full bg-brand-red px-8 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-brand-dark transition-colors"
            >
              View Holiday Dates
              <ArrowRight size={14} />
            </Link>
            <Link href="/tailored-events" className="inline-flex items-center justify-center rounded-full border border-brand-red px-6 py-3 text-xs font-semibold uppercase tracking-widest text-brand-red hover:bg-brand-red hover:text-white transition-colors">Organise a Private Group Trip</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
