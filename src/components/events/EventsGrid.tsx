'use client';

import { motion } from 'motion/react';
import { Calendar, Check, Clock, Star } from 'lucide-react';
import { getEventSlug, getVisiblePromoNote, type PadelEvent } from '@/src/data/events';
import { toDualCurrencyDisplay } from '@/src/lib/pricing';
import PaymentSummary from '@/src/components/PaymentSummary';

interface EventsGridProps {
  events: PadelEvent[];
  onSelectEvent: (eventId: number) => void;
}

export default function EventsGrid({ events, onSelectEvent }: EventsGridProps) {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6" aria-label="All padel holiday dates and prices">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {events.map((event, idx) => (
            // Sold out events remain visible for social proof but cannot be booked.
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="relative bg-white rounded-2xl p-5 md:p-7 shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full"
            >
              {event.status === 'Sold Out' && (
                <div className="absolute inset-0 bg-white/55 pointer-events-none z-[1]" />
              )}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-red rounded-t-2xl" />

              <div className="relative z-[2] flex justify-between items-start gap-3 mb-4 md:mb-5 pt-2">
                <div
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full ${
                    event.status === 'Sold Out'
                        ? 'bg-stone-800 text-white'
                      : event.status === 'Limited Spaces'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {event.status === 'Filling Fast' ? 'Available' : event.status}
                </div>
                <div className="text-right min-w-0">
                  {event.originalPrice && (
                    <p className="text-xs font-semibold text-stone-400 line-through whitespace-nowrap mb-1">
                      {toDualCurrencyDisplay(event.originalPrice)}
                    </p>
                  )}
                  <p className="text-lg sm:text-xl lg:text-2xl font-serif font-black text-brand-red leading-none whitespace-nowrap">
                    {toDualCurrencyDisplay(event.price)}
                  </p>
                  <p className="mt-1 text-xs text-stone-600">Per person, based on two sharing</p>
                  <p className="mt-2 text-xs font-semibold text-stone-700">Single room supplement</p>
                  <p className="text-sm font-bold text-brand-red">{toDualCurrencyDisplay('£150')}</p>
                </div>
              </div>

              {event.status !== 'Sold Out' && (
                <p className="relative z-[2] mb-4 text-sm font-semibold text-brand-dark"><PaymentSummary startDate={event.startDate} /></p>
              )}
              <div className="relative z-[2] space-y-2 mb-6 md:mb-7 flex-1">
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
                <div className="flex items-center gap-3">
                  <Calendar size={15} className="text-brand-red shrink-0" />
                  <span className="font-bold text-brand-dark text-[13px] sm:text-sm">{event.date}</span>
                </div>
                <a
                  href={`/events/${getEventSlug(event)}#itinerary`}
                  className="ml-7 inline-flex text-[12px] font-semibold text-brand-red underline decoration-brand-red/35 underline-offset-4 hover:text-brand-dark transition-colors"
                >
                  View full itinerary
                </a>
                <div className="flex items-center gap-3 text-stone-700">
                  <Clock size={14} className="shrink-0" />
                  <span className="text-[13px] sm:text-sm">{event.nights} nights / {event.nights + 1} days</span>
                </div>
                <div className="flex items-center gap-3 text-stone-700">
                  <Star size={14} className="shrink-0" />
                  <span className="text-[13px] sm:text-sm">{event.hotel} + B&amp;B</span>
                </div>
                <div className="flex items-center gap-3 text-stone-700">
                  <Check size={14} className="shrink-0 text-brand-red/80" />
                  <span className="text-[13px] sm:text-sm">{event.formatNote || '6h coaching + 6h social play'}</span>
                </div>
                <div className="flex items-center gap-3 text-stone-700">
                  <Check size={14} className="shrink-0 text-brand-red/80" />
                  <span className="text-[13px] sm:text-sm">Welcome gifts, team night out &amp; photo album</span>
                </div>
                <div className="flex items-center gap-3 text-stone-700">
                  <Check size={14} className="shrink-0 text-brand-red/80" />
                  <span className="text-[13px] sm:text-sm">Mixed abilities: something for everyone</span>
                </div>
                <div className="flex items-center gap-3 text-stone-700">
                  <Check size={14} className="shrink-0 text-brand-red/80" />
                  <span className="text-[13px] sm:text-sm">Solo travellers and groups welcome</span>
                </div>
              </div>

              {event.status === 'Sold Out' ? (
                <button
                  type="button"
                  disabled
                  className="relative z-[2] block w-full py-3.5 bg-stone-300 text-stone-600 text-center font-semibold uppercase tracking-widest text-xs rounded-full cursor-not-allowed mt-auto"
                >
                  Sold Out
                </button>
              ) : (
                <a
                  href="#booking"
                  onClick={() => onSelectEvent(event.id)}
                  className="relative z-[2] block w-full py-3.5 bg-brand-dark text-white text-center font-semibold uppercase tracking-widest text-xs rounded-full hover:bg-brand-red transition-all duration-300 mt-auto"
                >
                  Enquire about this trip
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
