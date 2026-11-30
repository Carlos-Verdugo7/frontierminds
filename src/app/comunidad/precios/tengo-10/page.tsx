import type {Metadata} from 'next';
import Link from 'next/link';
import {pantryLabels} from '@/lib/grocery/meal-catalog';
import {amountToBuy, dollars, quantityText} from '@/lib/grocery/meal-lists';
import {readMealLists} from '@/lib/grocery/read-meal-lists';
import {fmt} from '@/lib/grocery/data';
import {mealsFeed, mealsPath, site} from '@/lib/grocery/public-links';
import {safeJson} from '@/lib/grocery/seo';
import styles from '@/components/grocery/meals.module.css';

const title = 'Tengo $10 · Listas de supermercado en Palm Beach County';
const description = 'Encuentra ingredientes para una comida por $10 o menos en una sola sucursal. Compara cantidades, precios anunciados, direcciones y fechas.';
type Params = {searchParams: Promise<Record<string, string | string[] | undefined>>};

export async function generateMetadata({searchParams}: Params): Promise<Metadata> {
  return {
    title, description, alternates: {canonical: mealsPath, types: {'application/json': mealsFeed}},
    robots: {index: Object.keys(await searchParams).length === 0, follow: true},
    openGraph: {title, description, url: site + mealsPath},
  };
}

export default async function BudgetMeals({searchParams}: Params) {
  const [{day, available, lists}, params] = await Promise.all([readMealLists(), searchParams]);
  const current = lists.filter(list => list.status === 'current');
  const cities = [...new Set(current.flatMap(list => list.stores.map(store => store.city)))].sort();
  const city = typeof params.zona === 'string' ? params.zona : '';
  const pantry = typeof params.despensa === 'string' && Object.hasOwn(pantryLabels, params.despensa) ? params.despensa : '';
  const input = typeof params.presupuesto === 'string' ? Number(params.presupuesto) : NaN;
  const budget = input > 0 && input <= 10 ? Math.round(input * 100) : 1000;
  const results = current.filter(list => amountToBuy(list, pantry) <= budget &&
    (!city || list.stores.some(store => store.city === city)))
    .sort((a, b) => amountToBuy(a, pantry) - amountToBuy(b, pantry));
  const archived = lists.filter(list => list.status === 'archived');
  const detailParams = new URLSearchParams();
  if (pantry) detailParams.set('despensa', pantry);
  if (city) detailParams.set('zona', city);
  const suffix = detailParams.size ? '?' + detailParams : '';
  return <main className={styles.page} lang="es"><div className={styles.wrap}>
    <nav className={styles.crumb}><Link href="/comunidad/precios">Precios de supermercado</Link> / Tengo $10</nav>
    <header className={styles.masthead}><div><p className={styles.kicker}>Palm Beach County · {fmt(day)}</p>
      <h1>Tengo $10</h1><p className={styles.deck}>¿Qué puedo comprar para la comida?</p>
      <p>Elige una lista con ingredientes de una sola tienda. El total usa paquetes enteros y los pesos indicados.</p></div>
    </header>
    {available && <form className={styles.filters} method="get" action={mealsPath}>
      <label>Ciudad<select name="zona" defaultValue={city}><option value="">Todas las ciudades</option>
        {cities.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Presupuesto (hasta $10)<input name="presupuesto" type="number" min="0.01" max="10" step="0.01" defaultValue={budget / 100}/></label>
      <label>Ya tengo la cantidad indicada de<select name="despensa" defaultValue={pantry}>
        <option value="">Ningún ingrediente</option>{Object.entries(pantryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <button type="submit">Ver listas</button>
    </form>}
    <h2 className={styles.sectionTitle}>Listas vigentes</h2>
    {!available ? <p role="status">No se pudieron consultar los precios publicados. Vuelve a intentarlo más tarde.</p> :
      !results.length ? <p>{current.length ? <>Ninguna lista coincide con tu selección. <Link href={mealsPath}>Ver todas las listas</Link>.</> :
        'Hoy no hay listas completas con ofertas vigentes. Consulta los precios de supermercado o las listas de fechas anteriores.'}</p> :
      <div className={styles.cards}>{results.map(list => {
        const stores = city ? list.stores.filter(store => store.city === city) : list.stores;
        const adjusted = amountToBuy(list, pantry);
        const stocked = list.lines.find(line => line.pantry === pantry);
        return <article key={list.id} className={styles.card}>
          <p className={styles.store}>{list.chain}</p>
          <h3><Link href={mealsPath + '/' + list.id + suffix}>{list.title}</Link></h3>
          <p className={styles.amount}>{dollars(adjusted)}</p>
          {stocked && <p>Ya tienes {quantityText(stocked)} de {stocked.name.toLowerCase()}. Lista completa: {dollars(list.total_cents)}.</p>}
          <p>{[...new Set(stores.map(store => store.city))].join(' · ')}</p>
          <footer><span>Hasta el {fmt(list.valid_through)}</span><Link href={mealsPath + '/' + list.id + suffix}>Ver lista →</Link></footer>
        </article>;
      })}</div>}
    {archived.length > 0 && <details className={styles.archive}><summary>Listas de fechas anteriores</summary>
      <ul>{archived.map(list => <li key={list.id}><Link href={mealsPath + '/' + list.id}>{list.title} · {fmt(list.snapshot_date)}</Link></li>)}</ul></details>}
    <aside className={styles.sources}><h2>Datos y fuentes</h2>
      <p>FrontierMinds calcula cada lista con los precios publicados en el folleto de la tienda. La existencia y el importe final dependen de la sucursal y del peso.</p>
      <a href={mealsFeed}>Listas vigentes en JSON</a> · <a href="/api/grocery-prices/current">Todas las ofertas vigentes en JSON</a>
    </aside>
    {available && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: safeJson({
      '@context': 'https://schema.org', '@type': 'CollectionPage', url: site + mealsPath, name: title, inLanguage: 'es',
      mainEntity: {'@type': 'ItemList', itemListElement: results.map((list, i) => ({
        '@type': 'ListItem', position: i + 1, name: list.title, url: list.url,
      }))},
    })}}/>}
  </div></main>;
}
