import type { Metadata } from 'next';
import { DEPOSIT_GBP, DEPOSIT_EUR, BALANCE_DUE_DAYS } from '@/src/lib/booking-policy';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for quotation requests and travel services.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

export default function TermsAndConditionsPage() {
  return (
    <main className="bg-stone-50">
      <section className="max-w-4xl mx-auto px-6 py-20 md:py-24">
        <p className="text-brand-red font-semibold uppercase tracking-[0.25em] text-xs mb-4">Legal</p>
        <h1 className="font-serif text-4xl md:text-5xl font-black text-brand-dark uppercase mb-4">Terms & Conditions</h1>
        <p className="text-stone-500 text-sm mb-10">Last updated: 26 December 2026</p>

        <div className="space-y-8 text-stone-600 leading-relaxed">
          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">1. About us</h2>
            <p>Padel Tripper Ltd (UK company registration number 15698275) is the organiser. Contact hello@padeltripper.com.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">2. Bookings and group organisers</h2>
            <p>A quotation request is not a confirmed booking. A contract is formed when we confirm your booking following acceptance and the required payment. The lead booker must have authority to act for the group, provide accurate details and share these conditions with all participants. We will provide the applicable package information before you book.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">3. Your holiday and price</h2>
            <p>Your confirmation sets out accommodation, coaching, social play, other included services, dates and total price including mandatory charges. Flights are not included. Optional extras and room supplements will be identified before booking. Confirmed prices will not be increased.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">4. Payments</h2>
            <p>For new bookings, a £{DEPOSIT_GBP} or €{DEPOSIT_EUR} deposit per person is normally required. The balance is due {BALANCE_DUE_DAYS} days before arrival. Bookings made {BALANCE_DUE_DAYS} days or less before arrival require full payment. If payment is overdue we may cancel after reasonable notice, subject to the cancellation terms below.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">5. Cancellation by you</h2>
            <p>Notify us in writing. Standard cancellation charges per person are: more than 60 days before arrival, up to £150; 31–60 days, up to 50% of the total holiday price; 30 days or less, up to 100%. Charges must be appropriate and justifiable, taking account of cost savings and alternative use of travel services. We will justify the charge on request and reduce it where appropriate. You may cancel without a fee where unavoidable and extraordinary circumstances at the destination or its immediate vicinity significantly affect performance of the package or carriage to the destination. Statutory refunds will be made within 14 days of termination.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">6. Transfers</h2>
            <p>You may transfer your package to an eligible replacement traveller on reasonable notice. Notice at least seven days before departure is deemed reasonable. Both travellers are responsible for outstanding sums and actual reasonable transfer costs, which we will explain and substantiate.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">7. Minimum numbers and cancellation by us</h2>
            <p>Where a minimum number applies, it will be specified in your booking contract. For a four-day package we will notify you of cancellation for insufficient numbers no later than seven days before the start. If we cancel, you will receive a full refund within 14 days, with compensation where legally required. We recommend waiting for confirmation that the trip will operate before purchasing non-refundable flights.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">8. Changes before arrival</h2>
            <p>We may make insignificant changes to coaches, venues and timings, notifying you clearly on a durable medium. If a significant change is necessary, we will explain the options, including accepting the change or terminating without a cancellation fee, and any applicable refund or price reduction.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">9. Delivery, weather and assistance</h2>
            <p>We are responsible for performance of the package services, including those delivered by suppliers. Tell us promptly if a service is not delivered as agreed so we can remedy it. If weather disrupts padel, we will seek suitable alternatives or rearrange sessions where reasonably possible. Your statutory rights to remedies, price reductions, compensation and assistance remain unaffected. We will provide appropriate assistance to travellers in difficulty.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">10. Financial protection</h2>
            <p>PT is a member of Protected Trust Services (PTS). Customer payments are handled through our PTS arrangements. Contact us for details of the financial protection applicable to your booking before entering into a contract.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">11. Travel documents, insurance and safety</h2>
            <p>You are responsible for obtaining required travel documents and meeting entry and health requirements. We strongly recommend comprehensive insurance covering padel participation, medical treatment, repatriation and cancellation. Follow venue and coach safety instructions and advise us of relevant participation needs. We may restrict unsafe conduct proportionately, without affecting statutory rights.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">12. Complaints</h2>
            <p>Raise concerns promptly with your host or email hello@padeltripper.com so we can try to resolve them during the holiday. Unresolved complaints may be submitted in writing after return. This does not restrict your statutory rights.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">13. Liability and extraordinary circumstances</h2>
            <p>Nothing excludes liability for death or personal injury caused by negligence, fraud or any liability that cannot lawfully be excluded. Extraordinary circumstances do not remove statutory rights to refunds, assistance or other remedies. The Package Travel and Linked Travel Arrangements Regulations 2018 and applicable consumer protections are preserved.</p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-brand-dark mb-3">14. Privacy and governing law</h2>
            <p>Personal data is handled under our <a className="text-brand-red hover:underline" href="/privacy-policy">Privacy Policy</a>. Nothing restricts mandatory consumer protections or access to courts available under applicable law.</p>
          </section>
          </div>
      </section>
    </main>
  );
}
