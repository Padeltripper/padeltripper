'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import TrustpilotReviewHighlights from '../components/TrustpilotReviewHighlights';
import Image from 'next/image';
import { Calendar, Star, ArrowRight, MessageCircle, Mail, Check, Play } from 'lucide-react';
import { FUTURE_EVENTS, getVisiblePromoNote } from '../data/events';
import { toDualCurrencyDisplay } from '../lib/pricing';

const tripVideoId = 'mNUro3nBPoE';
const tripVideoTitle = 'Inside a Padel Tripper holiday in Alicante';
const chatUrl = `https://wa.me/447939870682?text=${encodeURIComponent('Hi Ollie, I’m interested in a padel holiday in Alicante and have a few questions.')}`;

export default function HomePage() {
  const [loadDesktopVideo, setLoadDesktopVideo] = useState(false);
  const [playTripVideo, setPlayTripVideo] = useState(false);
  const homeUpcomingEvents = FUTURE_EVENTS.slice(0, 3);

  useEffect(() => {
    if (window.innerWidth < 768) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const saveDataEnabled = Boolean(connection?.saveData);
    const slowNetwork = connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (saveDataEnabled || slowNetwork || prefersReducedMotion) return;

    setLoadDesktopVideo(true);
  }, []);

  return (
    <main className="flex flex-col">
      {/* Hero Section */}
      <section className="order-first relative min-h-[100svh] md:min-h-screen flex items-center overflow-hidden pt-28 pb-12 md:pt-24 md:pb-12" aria-label="Padel holidays Spain hero">
        <div className="absolute inset-0 z-0 bg-brand-dark">
          <Image
            src="/images/foto-movil-1.jpeg"
            alt="Group padel holiday in Alicante, Spain — players enjoying coaching on the Costa Blanca"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover brightness-[0.4]"
          />
          <video
            className={`hidden md:block absolute inset-0 w-full h-full object-cover brightness-[0.4] ${
              loadDesktopVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            {loadDesktopVideo ? <source src="/videos/hero-background.m4v" type="video/mp4" media="(min-width: 768px)" /> : null}
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="max-w-3xl md:animate-[fadeUp_700ms_ease-out_both]">
            <h1 className="font-serif text-4xl md:text-7xl font-black text-white uppercase leading-tight mb-5 md:mb-8">
          Padel holidays <br />
      <span className="text-brand-red">in Alicante</span>
            </h1>
            <p className="mb-3 max-w-2xl text-lg font-semibold leading-snug text-white md:text-2xl">
              Experience Alicante like a local.
            </p>
            <p className="mb-5 max-w-xl text-base leading-relaxed text-white md:mb-6 md:text-lg">
              Join Ollie, your locally based host, for a fully hosted four-day padel holiday in Alicante, Spain. Enjoy professional coaching, social matches and great company. Come alone or with friends.
            </p>
            <div className="mb-4 grid max-w-xl grid-cols-2 gap-x-4 gap-y-3 text-sm text-white sm:gap-x-6">
              <p><strong className="block text-lg">700+</strong> Local events hosted</p>
              <p><strong className="block text-lg">2,000+</strong> Local community members</p>
              <p><span className="block text-green-400" aria-hidden="true">★★★★★</span> Five-star Trustpilot reviews</p>
              <p className="flex items-center gap-2"><Check size={18} className="shrink-0 text-green-400" aria-hidden="true" /> Financially protected through PTS</p>
            </div>
            <p className="mb-1 text-sm text-white">All padel venues within five minutes of your hotel.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/events"
                className="w-full sm:w-auto px-10 py-4 rounded-full bg-brand-red text-white font-semibold uppercase tracking-widest text-sm text-center hover:bg-white hover:text-brand-dark transition-all duration-300"
              >
                Explore Holiday Dates
              </Link>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/80 bg-black/20 px-8 py-4 text-center text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-brand-dark sm:w-auto"
              >
                <MessageCircle size={18} aria-hidden="true" />
                Chat with Ollie
              </a>
            </div>
          
          </div>
        </div>
      </section>

      <section id="itinerary" className="scroll-mt-24 bg-brand-light px-6 py-14 md:py-20" aria-label="Typical four-day padel holiday itinerary">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">Your four days in Alicante</p>
          <h2 className="mb-4 font-serif text-3xl font-black uppercase text-brand-dark md:text-5xl">Your <span className="text-brand-red">Holiday Itinerary</span></h2>
          <p className="mb-8 max-w-2xl text-stone-600">Six hours of coaching, six hours of social padel and plenty of time to enjoy Alicante. Here is how a typical trip looks.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Tuesday', 'Arrival & welcome', 'Hotel check-in, an informal game and a welcome drink at Bela.'],
              ['Wednesday', 'Coaching & social play', 'Morning coaching, time to relax, then afternoon social matches at Bela.'],
              ['Thursday', 'Padel & group dinner', 'Morning coaching, afternoon social matches and a hosted group dinner in Alicante.'],
              ['Friday', 'Final coaching', 'Morning coaching. Still around? Let’s play an extra game!'],
            ].map(([day, title, description]) => (
              <article key={day} className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-red">{day}</p>
                <h3 className="mb-2 font-serif text-lg font-black text-brand-dark">{title}</h3>
                <p className="text-sm leading-relaxed text-stone-600">{description}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-stone-500">Typical schedule; session times may vary subject to court availability.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/events#full-itinerary" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red underline underline-offset-4">Explore the full itinerary <ArrowRight size={14} /></Link>
            <Link href="/padel-holidays-spain#faq" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red underline underline-offset-4">Padel holiday guide &amp; FAQs <ArrowRight size={14} /></Link>
            <a href="#meet-ollie" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-dark underline underline-offset-4">Got a question? Chat with Ollie <MessageCircle size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      {/* Meet your host and ask a question without starting a booking */}
      <section id="meet-ollie" className="scroll-mt-24 border-y border-stone-200 bg-white px-6 py-12 md:py-16" aria-labelledby="meet-ollie-heading">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-14">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl bg-brand-light md:aspect-[4/5]">
            <Image
              src="/images/ollie.jpg"
              alt="Ollie, founder and local host of Padel Tripper"
              fill
              sizes="(max-width: 768px) 90vw, 384px"
              className="object-cover object-[center_35%]"
            />
          </div>
          <div>
            <h2 id="meet-ollie-heading" className="mb-4 font-serif text-3xl font-black uppercase text-brand-dark md:text-5xl">
              Meet <span className="text-brand-red">Ollie</span>
            </h2>
            <div className="max-w-xl space-y-4 text-base leading-relaxed text-stone-700">
              <p>I live in Alicante and started Alicante Social Padel to bring people together through the game. Our community now has over 2,000 members and we&apos;ve organised more than 700 local events.</p>
              <p>I know the local clubs, the coaches and the best places to unwind after a game. I&apos;ll be here to look after you throughout your holiday, from arrival to departure.</p>
              <p>Whether you&apos;re travelling solo, coming with friends or organising a club trip, just get in touch. I&apos;m happy to answer your questions before you decide to book.</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:w-auto">
                <MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp
              </a>
              <a href="mailto:hello@padeltripper.com?subject=Padel%20holiday%20enquiry" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-brand-dark transition-colors hover:border-brand-dark sm:w-auto">
                <Mail size={18} aria-hidden="true" /> Email Ollie
              </a>
            </div>
            <Link href="/about" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-dark underline underline-offset-4">More about Padel Tripper <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* Next Upcoming Events */}
      <section id="events" className="py-12 md:py-16 px-6 bg-white" aria-label="Next upcoming padel holidays">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-8 md:mb-12">
            <p className="text-brand-red font-semibold uppercase tracking-[0.3em] text-xs mb-4">Holiday Dates</p>
            <h2 className="font-serif text-4xl md:text-5xl font-black uppercase mb-5">Upcoming Padel Holidays</h2>
            <p className="text-stone-400 leading-relaxed">
              Every padel holiday in Alicante includes 4&#8209;star hotel
              with B&amp;B, 6 hours of coaching, 6 hours of social play, welcome gifts, a team night out and a trip
              photo album. Flights not included. <Link href="/venues" className="font-semibold text-brand-red underline underline-offset-4">See the padel clubs and hotel.</Link>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {homeUpcomingEvents.map((event, idx) => (
              <div
                key={event.id}
                className="group h-full rounded-2xl overflow-hidden border border-stone-100 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 flex flex-col"
              >
                {event.image && (
                  <div className="relative h-52 overflow-hidden">
                    <Image
                      src={event.image}
                      alt={`Padel camp in Alicante — ${event.dateShort}`}
                      fill
                      quality={46}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className={`object-cover transform-gpu [backface-visibility:hidden] md:group-hover:scale-105 transition-transform duration-700 ${
                        event.imagePosition === 'center'
                          ? 'object-center'
                          : event.imagePosition === 'bottom'
                            ? 'object-bottom'
                            : event.imagePosition === 'lower'
                              ? 'object-[center_60%]'
                              : event.imagePosition === 'slightLower'
                                ? 'object-[center_22%]'
                                : event.imagePosition === 'slightTop'
                                  ? 'object-[center_12%]'
                                : event.imagePosition === 'midPosition'
                                  ? 'object-[center_36%]'
                                : 'object-top'
                      }`}
                    />
                    <div className="absolute top-4 left-4 px-3 py-1.5 bg-white/90 md:backdrop-blur-sm text-brand-dark text-[10px] font-bold uppercase tracking-widest rounded-full">
                      {event.status === 'Filling Fast' ? 'Available' : event.status}
                    </div>
                    {idx === 1 && (
                      <div className="absolute top-4 right-4 px-3 py-1.5 bg-brand-red text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                        Most Popular
                      </div>
                    )}
                  </div>
                )}
                <div className="p-7 flex flex-col flex-1">
                  <div className="mb-5">
                    <span className="font-semibold text-sm text-brand-dark">{event.dateShort}</span>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs font-semibold text-stone-600">Shared room</p>
                        {event.originalPrice && <p className="text-xs text-stone-400 line-through">{toDualCurrencyDisplay(event.originalPrice)}</p>}
                        <p className="mt-1 text-base font-serif font-black text-brand-red">{toDualCurrencyDisplay(event.price)}</p>
                        <p className="text-xs text-stone-500">Per person, based on two sharing</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-stone-600">Single room</p>
                        <p className="mt-1 text-base font-serif font-black text-brand-red">{toDualCurrencyDisplay('£' + (Number(event.price.replace(/[^0-9.]/g, '')) + 150)).replace('€1040', '€1,040')}</p>
                        <p className="text-xs text-stone-500">Per person</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-5 flex-1">
                    {(() => {
                      const promoNote = getVisiblePromoNote(event);
                      if (!promoNote) return null;
                      const isHostedByBen = promoNote.toLowerCase().includes('hosted by ben kettleborough');
                      return (
                        <p
                          className={`text-[11px] font-semibold rounded-lg px-3 py-2 ${
                            isHostedByBen
                              ? 'text-sky-700 bg-sky-50 border border-sky-200'
                              : 'text-red-700 bg-red-50 border border-red-200'
                          }`}
                        >
                          {promoNote}
                        </p>
                      );
                    })()}
                    {event.eligibilityNote && (
                      <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        {event.eligibilityNote}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-stone-700">
                      <Calendar size={14} className="text-brand-red/60" />
                      <span className="text-sm">{event.nights} nights / {event.nights + 1} days</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-700">
                      <Star size={14} />
                      <span className="text-sm">{event.hotel} + B&amp;B</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-700">
                      <Check size={14} className="text-brand-red/70" />
                      <span className="text-sm">{event.formatNote || '6h coaching + 6h social play'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-700">
                      <Check size={14} className="text-brand-red/70" />
                      <span className="text-sm">Welcome gifts, team night out &amp; photo album</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-700">
                      <Check size={14} className="text-brand-red/70" />
                      <span className="text-sm">Mixed abilities: something for everyone</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-700">
                      <Check size={14} className="text-brand-red/70" />
                      <span className="text-sm">Solo travellers and groups welcome</span>
                    </div>
                  </div>
                  <Link
                    href={event.status === 'Sold Out' ? '/events' : `/events?event=${event.id}#booking`}
                    className={`block w-full py-3.5 text-center font-semibold uppercase tracking-widest text-xs rounded-full transition-all duration-300 mt-auto ${
                      event.status === 'Sold Out'
                        ? 'bg-stone-300 text-stone-600 hover:bg-stone-300'
                        : 'bg-brand-dark text-white hover:bg-brand-red'
                    }`}
                  >
                    {event.status === 'Sold Out' ? 'Sold Out' : 'Enquire About This Trip'}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/events"
              className="inline-flex items-center gap-3 px-10 py-4 rounded-full border border-stone-200 text-brand-dark font-semibold uppercase tracking-widest text-sm hover:bg-brand-dark hover:text-white hover:border-brand-dark transition-all duration-300"
            >
              View All Events & Dates
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Trip Video */}
      <section className="bg-brand-light px-6 py-12 md:py-20" aria-label="Watch the Padel Tripper experience">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">The Trip Experience</p>
            <h2 className="mb-5 font-serif text-[34px] font-black uppercase leading-[0.95] text-brand-dark md:text-5xl">
              See What A Padel Holiday Feels Like
            </h2>
            <p className="max-w-md text-[15px] leading-relaxed text-stone-500">
              A quick look at the coaching, matches, hotel, socials and Alicante atmosphere that make the week feel so easy from day one.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              
              <a
                href={`https://www.youtube.com/watch?v=${tripVideoId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-[11px] font-semibold uppercase tracking-widest text-brand-dark transition-colors hover:border-brand-dark"
              >
                Open On YouTube
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.6rem] border border-white/70 bg-black shadow-2xl">
            <div className="relative aspect-video">
              {playTripVideo ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${tripVideoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&vq=hd1080`}
                  title={tripVideoTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlayTripVideo(true)}
                  className="group absolute inset-0 overflow-hidden text-left"
                  aria-label="Play Padel Tripper trip video"
                >
                  <img
                    src={`https://i.ytimg.com/vi_webp/${tripVideoId}/maxresdefault.webp`}
                    alt={tripVideoTitle}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition duration-700 md:group-hover:scale-[1.03] group-hover:opacity-100"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
                  <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-dark">
                    2 minute watch
                  </span>
                  <span className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-5">
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-white/55">Watch The Recap</span>
                      <span className="mt-2 block max-w-lg font-serif text-2xl font-black uppercase leading-none text-white md:text-4xl">
                        Alicante Padel Holiday
                      </span>
                    </span>
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-red text-white shadow-lg shadow-black/20 transition md:group-hover:scale-105 md:h-16 md:w-16">
                      <Play size={24} fill="currentColor" className="ml-1" />
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-width trust banner */}
      <section className="relative overflow-hidden py-20 md:py-24" aria-label="Padel Tripper trust and protection">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/post-tournament-celebration-mobile.jpg"
            alt="Padel Tripper group celebrating after a tournament at Club Montemar, Alicante"
            fill
            quality={44}
            sizes="100vw"
            className="w-full h-full object-cover brightness-[0.22]"
          />
          <div className="absolute inset-0 bg-black/35" />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">Trust & Protection</p>
          <h2 className="mb-6 font-serif text-3xl font-black uppercase text-white md:text-5xl">
            Book With <span className="text-brand-red">Confidence</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base font-light leading-relaxed text-white/75 md:text-lg">
            Padel Tripper is a Protected Trust Services verified partner, giving you added confidence from the moment
            you book to the moment you return home.
          </p>
          <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-2 md:backdrop-blur-sm">
            <Image
              src="/images/logos/PTS-Logo.jpg"
              alt="Protected Trust Services"
              width={88}
              height={34}
              className="h-6 w-auto object-contain"
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-white/85">Verified Partner</span>
          </div>
          <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-white/50">
            Clear communication, protected bookings and a team on the ground in Alicante from arrival to departure.
          </p>
        </div>
      </section>

      <div className="pt-6 md:pt-8 bg-white">
        <TrustpilotReviewHighlights />
      </div>
    </main>
  );
}
