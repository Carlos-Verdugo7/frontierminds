import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {fmt, isWebSource} from '@/lib/grocery/data';
import {amountToBuy, dollars, quantityText} from '@/lib/grocery/meal-lists';
import {readMealLists} from '@/lib/grocery/read-meal-lists';
import {mealsFeed, mealsPath} from '@/lib/grocery/public-links';
import {safeJson} from '@/lib/grocery/seo';
import MealActions from '@/components/grocery/MealActions';
import styles from '@/components/grocery/meals.module.css';

type Props = {
  params: Promise<{lista: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function findList(id: string) {
  const data = await readMealLists();
  if (!data.available) throw new Error('Published grocery prices unavailable');
  return data.lists.find(list => list.id === id) ?? notFound();
}

export async function generateMetadata({params, searchParams}: Props): Promise<Metadata> {
  const list = await findList((await params).lista);
  const active = list.status === 'current';
  const title = (active ? '' : 'Archivo · ') + list.title + ' por ' + dollars(list.total_cents) + ' en ' + list.chain;
  const description = 'Lista de una tienda en Palm Beach County. Precios de folleto del ' + fmt(list.valid_from) + ' al ' + fmt(list.valid_through) + '. Consulta cantidades y sucursales.';
  return {
    title, description, alternates: {canonical: list.url, types: {'application/json': mealsFeed + '?lista=' + list.id}},
    openGraph: {title, description, url: list.url, type: 'article'},
    twitter: {card: 'summary', title, description},
    robots: {index: active && !Object.keys(await searchParams).length, follow: true},
  };
}

export default async function MealDetail({params, searchParams}: Props) {
  const list = await findList((await params).lista);
  const query = await searchParams;
  const pantry = typeof query.despensa === 'string' && list.lines.some(line => line.pantry === query.despensa) ? query.despensa : '';
  const city = typeof query.zona === 'string' && list.stores.some(store => store.city === query.zona) ? query.zona : '';
  const stores = list.stores.filter(store => !city || store.city === city);
  const outlay = amountToBuy(list, pantry);
  const active = list.status === 'current';
  const shareURL = new URL(list.url);
  if (pantry) shareURL.searchParams.set('despensa', pantry);
  if (city) shareURL.searchParams.set('zona', city);
  const sources = [...new Set(list.lines.map(line => line.source))];
  return <main className={styles.page} lang="es"><div className={styles.wrap}>
    <nav className={styles.crumb}><Link href={mealsPath}>Tengo $10</Link> / {list.chain}</nav>
    <header className={styles.masthead}><div>
      <p className={styles.kicker}>{active ? 'Lista vigente' : 'Archivo · lista anterior'} · {list.chain}</p>
      <h1 className={styles.mealTitle}>{list.title}</h1><p lang="en" className={styles.english}>{list.english_title}</p>
      <p>Del <time dateTime={list.valid_from}>{fmt(list.valid_from)}</time> al <time dateTime={list.valid_through}>{fmt(list.valid_through)}</time> · Palm Beach County, Florida</p>
    </div></header>
    {!active && <p className={styles.notice}>Lista archivada. Los importes corresponden a la edición del {fmt(list.snapshot_date)}. <Link href={mealsPath}>Consultar listas vigentes</Link>.</p>}
    <div className={styles.layout}><section className={styles.receipt}>
      <h2>Lista de compra</h2>
      <ul>{list.lines.map(line => <li key={line.source_row}>
        <div><strong>{quantityText(line)} · {line.name}</strong><small>{[line.brand, line.advertised_price].filter(Boolean).join(' · ')}</small>
          {line.pantry === pantry && <small>Ya lo tienes en tu despensa</small>}</div>
        <b>{dollars(line.subtotal_cents)}</b>
      </li>)}</ul>
      <div className={styles.total}><strong>Total anunciado</strong><strong>{dollars(list.total_cents)}</strong></div>
      {pantry && <div className={styles.total}><strong>Por comprar con tu despensa</strong><strong>{dollars(outlay)}</strong></div>}
      <p className={styles.fine}>Subtotal de los ingredientes a los pesos y tamaños indicados. El peso real, las existencias y el importe de caja pueden variar.</p>
    </section>
    <section className={styles.locations}><h2>{active ? 'Dónde comprar' : 'Sucursales de esta edición'}</h2>
      <p>La lista completa corresponde a cada una de estas sucursales de {list.chain}.</p>
      <ul>{stores.map(store => <li key={store.source_page}><strong>{store.city}{store.number ? ' · #' + store.number : ''}</strong><br/>
        <a href={store.source_page}>{store.address}, {store.state} {store.zip}</a></li>)}</ul>
    </section></div>
    {active && <MealActions slug={list.slug} url={shareURL.toString()}
      message={list.title + ' · ' + list.chain + (city ? ' en ' + city : '') + ' · Lista completa ' + dollars(list.total_cents) + '. Hasta el ' + fmt(list.valid_through) + '.'}/>}
    <aside className={styles.sources}><h2>Fuente de los precios</h2>
      <p>Folleto {list.flyer_id} de {list.chain}, edición registrada el {fmt(list.snapshot_date)}.</p>
      <ul>{sources.map(src => <li key={src}>{isWebSource(src) ? <a href={src} rel="external nofollow">Ver folleto original</a> : src}</li>)}</ul>
      <a href={mealsFeed + '?lista=' + list.id}>Esta lista en JSON</a>
    </aside>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: safeJson({
      '@context': 'https://schema.org', '@type': 'WebPage', url: list.url, name: list.title, inLanguage: 'es',
      description: (active ? 'Lista vigente. ' : 'Lista archivada. ') + list.chain + ', subtotal anunciado ' + dollars(list.total_cents) + ' USD.',
      publisher: {'@type': 'Organization', name: 'FrontierMinds'},
      temporalCoverage: list.valid_from + '/' + list.valid_through,
      spatialCoverage: stores.map(store => ({'@type': 'Place', name: list.chain, address: {
        '@type': 'PostalAddress', streetAddress: store.address, addressLocality: store.city, addressRegion: store.state, postalCode: store.zip, addressCountry: 'US',
      }})),
      citation: sources.map(src => isWebSource(src) ? src : {'@type': 'CreativeWork', name: src, url: stores[0].source_page}),
      mainEntity: {'@type': 'ItemList', name: list.title, itemListElement: list.lines.map((line, index) => ({
        '@type': 'ListItem', position: index + 1, name: quantityText(line) + ' · ' + line.name,
        description: [line.brand, line.advertised_price, 'Subtotal ' + dollars(line.subtotal_cents) + ' USD'].filter(Boolean).join(' · '),
      }))},
    })}}/>
  </div></main>;
}
