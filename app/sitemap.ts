import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '../config/fees';

export const dynamic = 'force-static';

const ROUTES = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/upwork', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/fiverr', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/freelancer', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/deel', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/stripe', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/wise', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/paypal', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/payoneer', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/quote', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' as const },
  { path: '/contact', priority: 0.5, changeFrequency: 'monthly' as const },
  { path: '/privacy', priority: 0.4, changeFrequency: 'monthly' as const },
  { path: '/terms', priority: 0.4, changeFrequency: 'monthly' as const },
  { path: '/disclaimer', priority: 0.4, changeFrequency: 'monthly' as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((route) => ({
    url: `${SITE_CONFIG.siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
