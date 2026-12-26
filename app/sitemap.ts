import type { MetadataRoute } from 'next';
import { MUNIS, INDUSTRIES, SITE, GENERATED, econAt } from '@/lib/data';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  const d = new Date(GENERATED);
  const u = (p: string, pr: number) => ({ url: SITE.url + p, lastModified: d, priority: pr });
  return [u('/', 1), u('/school/shougakkou/', 0.9), u('/school/chuugakkou/', 0.9), u('/school/koukou/', 0.9), u('/school/koukou/bairitsu/', 0.9), u('/haikou/touhaigou/', 0.8), u('/dental/', 0.9), u('/population/', 0.9), u('/industry/', 0.9), u('/aging/', 0.9), u('/work/', 0.9), u('/building/', 0.9), u('/medical/', 0.9), u('/welfare/', 0.9), u('/crime/', 0.9), u('/jiko/', 0.9), u('/houjin/', 0.9), u('/hoiku/', 0.9), u('/kaigo/', 0.9), u('/iryou/', 0.9), u('/haikou/', 0.9), u('/shofuku/', 0.9), u('/school/', 0.9), u('/jobless/', 0.9), u('/education/', 0.9), u('/farm/', 0.9), u('/economy/', 0.9), u('/garbage/', 0.9), u('/vital/', 0.9), u('/household/', 0.9), u('/city/', 0.8), u('/data/', 0.8), u('/mcp/', 0.8), u('/ai/', 0.8), u('/web/', 0.8),
    ...MUNIS.flatMap(m => [u(`/city/${m.slug}/`, 0.8), u(`/dental/${m.slug}/`, 0.7), u(`/population/${m.slug}/`, 0.7), u(`/aging/${m.slug}/`, 0.7), u(`/work/${m.slug}/`, 0.7), u(`/building/${m.slug}/`, 0.7), u(`/medical/${m.slug}/`, 0.7), u(`/welfare/${m.slug}/`, 0.7), u(`/crime/${m.slug}/`, 0.7), u(`/jiko/${m.slug}/`, 0.7), u(`/houjin/${m.slug}/`, 0.7), u(`/hoiku/${m.slug}/`, 0.7), u(`/kaigo/${m.slug}/`, 0.7), u(`/iryou/${m.slug}/`, 0.7), u(`/haikou/${m.slug}/`, 0.7), u(`/shofuku/${m.slug}/`, 0.7), u(`/school/${m.slug}/`, 0.7), u(`/jobless/${m.slug}/`, 0.7), u(`/education/${m.slug}/`, 0.7), u(`/farm/${m.slug}/`, 0.7), u(`/economy/${m.slug}/`, 0.7), u(`/garbage/${m.slug}/`, 0.7), u(`/vital/${m.slug}/`, 0.7), u(`/household/${m.slug}/`, 0.7)]),
    ...INDUSTRIES.filter(i => i.code !== 'AR').map(i => u(`/industry/${i.slug}/`, 0.7)),
    ...INDUSTRIES.filter(i => i.code !== 'AR').flatMap(i =>
      MUNIS.filter(m => econAt(m.code, i.code)?.['2021']?.estab != null)
        .map(m => u(`/industry/${i.slug}/${m.slug}/`, 0.6)))];
}
