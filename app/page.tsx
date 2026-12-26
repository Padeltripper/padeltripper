import type { Metadata } from 'next';
import HomePage from '@/src/views/HomePage';
import { SITE_URL } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: 'Padel Holidays in Alicante, Spain',
  description:
    'Fully hosted 4-day padel holidays in Alicante, Spain. Enjoy 6 hours of coaching, 6 hours of social play and a 4-star hotel. Solo travellers welcome.',
  alternates: {
    canonical: '/',
  },
  keywords: [
    'padel holidays spain',
    'padel holidays in spain',
    'padel holidays alicante',
    'padel camp spain',
    'padel retreat alicante',
  ],
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title: 'Padel Holidays in Alicante, Spain | Padel Tripper',
    description:
      'Fully hosted padel holidays in Alicante with coaching, organised social matches and a 4-star hotel. Come alone or with friends.',
    images: [
      {
        url: '/images/hero-padel-camp.jpg',
        width: 1200,
        height: 630,
        alt: 'Premium padel retreat in Alicante',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Padel Holidays in Alicante, Spain | Padel Tripper',
    description:
      'Fully hosted padel holidays in Alicante with coaching, organised social matches and a 4-star hotel. Come alone or with friends.',
    images: ['/images/hero-padel-camp.jpg'],
  },
};

export default function Page() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
    ],
  };

  const sportsActivityHolidaySchema = {
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: 'Padel Tripper Retreats - Alicante',
    url: SITE_URL,
    sport: 'Padel',
    description:
      'Premium small-group padel holidays in Spain, based in Alicante, with professional coaching and 4-star accommodation.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Alicante',
      addressCountry: 'ES',
    },
  };

  const tripVideoSchema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Inside a Padel Tripper holiday in Alicante',
    description:
      'A short video showing the coaching, match play, hotel, social moments and Alicante atmosphere included in a Padel Tripper holiday in Spain.',
    thumbnailUrl: ['https://i.ytimg.com/vi_webp/mNUro3nBPoE/maxresdefault.webp'],
    contentUrl: 'https://www.youtube.com/watch?v=mNUro3nBPoE',
    embedUrl: 'https://www.youtube-nocookie.com/embed/mNUro3nBPoE',
    publisher: {
      '@type': 'Organization',
      name: 'Padel Tripper',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/logos/logo-landscape.png`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sportsActivityHolidaySchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripVideoSchema) }}
      />
      <HomePage />
    </>
  );
}
