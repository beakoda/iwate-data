import type { Metadata } from 'next';
import Link from 'next/link';
import { MUNIS, PREF, SITE, popAt, econAt, censusAt, agingRate, pct, fmt, fmtSigned, LATEST_POP, LATEST_CENSUS } from '@/lib/data';
import DIRECTORIES from '@/data/directories.json';
import { DATASETS, DERIVED } from '@/mcp/src/catalog';

/* 海外の読者・AI・掲載サイト向けの英語の案内ページ。数値はほかのページと同じ dataset 由来。 */

const TITLE = 'Iwate Data: Open Statistics for the 33 Municipalities of Iwate, Japan';
const DESC = 'Population, ageing, births, schools, industry, farming, health care, crime and more for all 33 cities, towns and villages in Iwate Prefecture, Japan. Sources cited, free CSV and Excel downloads, and a public MCP server for AI assistants.';
const ENDPOINT = 'https://mcp.iwate-data.com/mcp';
const IND = DATASETS.reduce((a, d) => a + d.cols.length, 0) + DERIVED.length;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: '/en/', languages: { ja: '/', en: '/en/', 'x-default': '/' } },
  openGraph: { title: TITLE, description: DESC, siteName: 'Iwate Data', locale: 'en_US', type: 'website', url: '/en/', images: [{ url: '/press/en.png', width: 1600, height: 1000 }] },
};

const NAME: Record<string, string> = { 'iwate-town': 'Iwate (town)' };
const en = (slug: string) => NAME[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);
const KINDS = [['市', 'Cities'], ['町', 'Towns'], ['村', 'Villages']] as const;

const TOPICS: [string, [string, string, string][]][] = [
  ['People and households', [
    ['/population/', 'Population and households', 'Resident register, every year since 2013'],
    ['/aging/', 'Ageing', 'Share of people aged 65 and over, average age'],
    ['/vital/', 'Births and deaths', 'Also marriages and divorces'],
    ['/household/', 'Household types', 'Single-person, elderly and foreign households'],
    ['/garbage/', 'Household waste', 'Volume and recycling rate'],
  ]],
  ['Health and care', [
    ['/medical/', 'Hospitals and doctors', 'Beds, doctors, dentists, pharmacists'],
    ['/dental/', 'Dental clinics', 'Trend since 2009'],
    ['/kaigo/', 'Elderly care providers', 'By type of service'],
    ['/shofuku/', 'Disability services', 'By type of service'],
    ['/hoiku/', 'Nurseries', 'Capacity and waiting lists'],
  ]],
  ['Work and economy', [
    ['/industry/', 'Industry', 'Establishments and workers by sector and municipality'],
    ['/houjin/', 'Registered companies', 'By legal form'],
    ['/work/', 'Employment', 'Workers by industry, daytime population'],
    ['/economy/', 'Income and manufacturing', 'Taxable income, shipments'],
    ['/farm/', 'Farming', 'Farm households and abandoned farmland'],
    ['/building/', 'Housing starts', 'Buildings, floor area, construction cost'],
  ]],
  ['Education and safety', [
    ['/school/', 'Schools and pupils', 'From kindergarten to high school'],
    ['/haikou/', 'School closures', 'Closed and merged schools'],
    ['/education/', 'Educational attainment', 'From the national census'],
    ['/jiko/', 'Traffic accidents', 'Accidents, deaths and injuries'],
    ['/crime/', 'Street crime', 'Iwate Prefectural Police open data'],
  ]],
];

function row(code: string): [string, string, string, string] {
  const p = popAt(code, LATEST_POP), p0 = popAt(code, 2013);
  const a = agingRate(censusAt(code, LATEST_CENSUS));
  return [fmt(p?.total), fmtSigned(pct(p?.total, p0?.total), '%'), a == null ? '—' : `${fmt(a)}%`, fmt(econAt(code, 'AR')?.['2021']?.estab)];
}

export default function Page() {
  const json = {
    '@context': 'https://schema.org', '@type': 'WebPage', name: TITLE, description: DESC, url: `${SITE.url}/en/`, inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: SITE.name, alternateName: 'Iwate Data', url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.publisher, alternateName: 'Beak Promotion Inc.', url: SITE.publisherUrl },
  };
  const pref = row(PREF.code);
  return (
    <div lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
      <h1>Open statistics for the 33 municipalities of Iwate, Japan</h1>
      <p className="key-fact">Iwate Data brings together official statistics for every city, town and village in Iwate Prefecture, in northeastern Japan. It covers <strong>{DATASETS.length} datasets</strong> and <strong>{IND} indicators</strong>. Every page names its source, and the tables are free to download without signing up.</p>
      <div className="tools">
        <Link className="btn primary" href="/data/">Download CSV and Excel</Link>
        <Link className="btn" href="/city/">Compare municipalities</Link>
      </div>
      <p>This page is in English. The data pages it links to are in Japanese, so use your browser&rsquo;s translation if you need it. The numbers and charts read the same way.</p>

      <h2>The 33 municipalities at a glance</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Municipality</th><th>Population ({LATEST_POP})</th><th>Change since 2013</th><th>Aged 65+ ({LATEST_CENSUS})</th><th>Private establishments (2021)</th></tr></thead>
          <tbody>
            <tr className="hl"><td>Iwate Prefecture</td>{pref.map((v, i) => <td key={i}>{v}</td>)}</tr>
            {KINDS.flatMap(([k, label]) => [
              <tr key={k} className="group"><td colSpan={5}>{label}</td></tr>,
              ...MUNIS.filter(m => m.kind === k).map(m => (
                <tr key={m.code}><td><Link href={`/city/${m.slug}/`}>{en(m.slug)} <span lang="ja">{m.name}</span></Link></td>{row(m.code).map((v, i) => <td key={i}>{v}</td>)}</tr>
              )),
            ])}
          </tbody>
        </table>
      </div>
      <p className="note">Population: Basic Resident Register, 1 January. Aged 65+: national census, excluding people of unknown age. Establishments: Economic Census for Business Activity.</p>

      <h2>What you can look up</h2>
      {TOPICS.map(([title, items]) => (
        <section key={title}>
          <h3>{title}</h3>
          <ul>{items.map(([href, label, sub]) => <li key={href}><Link href={href}>{label}</Link>: {sub}</li>)}</ul>
        </section>
      ))}

      <h2>Use the data from an AI assistant</h2>
      <p>A public MCP (Model Context Protocol) server lets AI assistants query the same figures directly. It needs no account and no API key. Add this address as a remote MCP server:</p>
      <pre><code>{ENDPOINT}</code></pre>
      <p>You can then ask questions such as &ldquo;Which municipalities in Iwate lost the most residents?&rdquo; and get figures with their source attached.</p>

      <h2>Sources and licence</h2>
      <p>Most figures come from e-Stat, the Japanese government&rsquo;s statistics portal. Others come from Iwate Prefecture, the Iwate Prefectural Police and other public bodies. Values that the source withholds are marked as unavailable. We never estimate them.</p>
      <p>Charts and tables may be reused under CC BY 4.0 with credit to Iwate Data. Copyright in the original data stays with the organisations that compiled it.</p>
      <p>Iwate Data is run by <a href={SITE.publisherUrl}>Beak Promotion Inc.</a> in Morioka, Iwate. A sister site, <a href="https://miyagi-data.com/">Miyagi Data</a>, covers the 35 municipalities of neighbouring Miyagi Prefecture.</p>

      <h2>Directories</h2>
      <p className="note">Product and tool directories where Iwate Data is listed or has been submitted.</p>
      <ul className="dir-list">
        {(DIRECTORIES as { name: string; url: string; img?: string; w?: number; alt?: string }[]).map(d => (
          <li key={d.url}><a href={d.url} target="_blank">{d.img ? <img src={d.img} alt={d.alt ?? `Featured on ${d.name}`} width={d.w} height={40} /> : d.name}</a></li>
        ))}
      </ul>
    </div>
  );
}
