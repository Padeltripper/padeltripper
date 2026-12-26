import type { Metadata } from 'next';
import VenuesPage from '@/src/views/VenuesPage';
import { SITE_URL } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: 'Alicante Padel Clubs & Hotel',
  description:
    'Explore coaching at Club Social Padel Pau 5 or Montemar, social matches at Bela Padel Center and accommodation at four-star Hotel Alicante Golf.',
  alternates: {
    canonical: '/venues',
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/venues`,
    title: 'Alicante Padel Clubs & Hotel | Padel Tripper',
    description:
      'Discover where you can play and stay on a fully hosted Padel Tripper holiday in Alicante.',
    images: [
      {
        url: '/images/group-photo.jpg',
        width: 1200,
        height: 630,
        alt: 'Padel Tripper guests in Alicante',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Alicante Padel Clubs & Hotel | Padel Tripper',
    description:
      'Discover where you can play and stay on a fully hosted Padel Tripper holiday in Alicante.',
    images: ['/images/group-photo.jpg'],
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
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Play & Stay',
        item: `${SITE_URL}/venues`,
      },
    ],
  };

  const venuesPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Play & Stay',
    url: `${SITE_URL}/venues`,
    description:
      'Training clubs, social padel venues and accommodation used by Padel Tripper in Alicante, Spain.',
    about: [
      {
        '@type': 'SportsActivityLocation',
        name: 'Bela Padel Center',
        sport: 'Padel',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Alicante',
          addressCountry: 'ES',
        },
      },
      {
        '@type': 'Hotel',
        name: 'Hotel Alicante Golf',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Alicante',
          addressCountry: 'ES',
        },
      },
      {
        '@type': 'SportsActivityLocation',
        name: 'Club Montemar and Club Social Padel Pau 5',
        sport: 'Padel',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Alicante',
          addressCountry: 'ES',
        },
      },
    ],
  };

  const venueItemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Padel Tripper Alicante venues',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'SportsActivityLocation',
          name: 'Club Montemar and Club Social Padel Pau 5',
          sport: 'Padel',
          description:
            'Coaching venue options in Alicante, subject to availability and group requirements.',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Alicante',
            addressCountry: 'ES',
          },
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@type': 'SportsActivityLocation',
          name: 'Bela Padel Center',
          sport: 'Padel',
          description:
            'Alicante padel venue used by Padel Tripper for social match play and Spanish club atmosphere.',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Alicante',
            addressCountry: 'ES',
          },
        },
      },
      {
        '@type': 'ListItem',
        position: 3,
        item: {
          '@type': 'Hotel',
          name: 'Hotel Alicante Golf',
          description:
            '4-star Alicante hotel used as the accommodation base for Padel Tripper holidays.',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Alicante',
            addressCountry: 'ES',
          },
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venuesPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venueItemListSchema) }}
      />
      <VenuesPage />
    </>
  );
}
