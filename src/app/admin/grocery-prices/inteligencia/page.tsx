import Link from 'next/link';
import type {Metadata} from 'next';
import {currentAdmin} from '@/lib/grocery/admin';
import {published,localDate,money,isWebSource} from '@/lib/grocery/data';
import {fromPublished} from '@/lib/market-intelligence/repository';
import {profileEvidence,collectionQueue} from '@/lib/market-intelligence/core';
import {historicalAnalysis} from '@/lib/market-intelligence/history';
import styles from '@/components/grocery/grocery.module.css';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Investigación de mercados · Administración | FrontierMinds',robots:{index:false,follow:false}};
type PageProps={searchParams:Promise<Record<string,string|string[]|undefined>>};
export default async function IntelligenceAdmin({searchParams}:PageProps){
 const token=await currentAdmin();
 const filters=await searchParams;
 return <main className={styles.main} lang="es"><div className={styles.container}>
 <nav className={styles.breadcrumb}><Link href="/admin/grocery-prices">Administrador</Link><span>›</span><span>Inteligencia de mercados</span></nav>
 <p className={styles.eyebrow}>LABORATORIO PRIVADO · MODELO EXPLORATORIO V1</p>
 <h1 className="text-4xl font-semibold tracking-tight">Investigación de mercados</h1>
 {!token?<><p className={styles.adminNote}>Este laboratorio requiere la sesión del administrador de precios.</p><Link href="/admin/grocery-prices">Entrar en el administrador</Link></>:
 process.env.MARKET_INTELLIGENCE_ENABLED==='false'?
 <p className={styles.adminNote}>El laboratorio está desactivado por la variable MARKET_INTELLIGENCE_ENABLED.</p>:
 <ResearchBody chain={typeof filters.chain==='string'?filters.chain:''} product={typeof filters.product==='string'?filters.product:''}/>}
 </div></main>;
}
async function ResearchBody({chain,product}:{chain:string;product:string}){
 const r=await published({fresh:true});
 if(r.error||!r.ready)return <p className={styles.error}>No es posible cargar las observaciones. {r.error}</p>;
 const evidence=fromPublished(r.offers);
 const profile=profileEvidence(evidence,localDate());
 const queue=collectionQueue(evidence,localDate());
 const history=historicalAnalysis(evidence,localDate());
 const chains=[...new Set(history.series.map(row=>row.chain))].sort();
 const changes=history.changes.filter(row=>(!chain||row.series.chain===chain)&&
  (!product||[row.series.product,row.series.comparison,row.series.specification].join(' ').toLocaleLowerCase('es').includes(product.toLocaleLowerCase('es'))));
 return <>
 <p className={styles.date}>Fecha de evaluación: {profile.reportDate}. Evidencia: {profile.snapshotCount} lotes publicados. Los anuncios no son precios de caja verificados. Los puntajes son <strong>heurísticos, no EVSI ni probabilidades.</strong></p>
 <section className={styles.section}>
 <h2>Cobertura real y calidad</h2>
 <div className={styles.cards}>
  {([
   ['Filas fuente',profile.sourcePriceRows],
   ['Ofertas por sucursal',profile.expandedStorePriceRows],
   ['Sucursales',profile.storeLocations],
   ['Productos comparables',profile.comparisonGroups],
   ['Series con 2 fechas',profile.seriesWithTwoSnapshots],
   ['Series con 3 fechas',profile.seriesWithThreeSnapshots],
  ] as const).map(([name,n])=><div className={styles.card} key={name}><strong>{n.toLocaleString('es-US')}</strong><small>{name}</small></div>)}
 </div>
 <p className={styles.muted}>Sin grupo de comparación: {profile.missingCompareItem} filas originales. Sin nota de equivalencia: {profile.missingMatchNote}. Ofertas válidas por sucursal hoy: {profile.validExpandedRows}. Vencidas: {profile.expiredExpandedRows}. Las filas expandidas de un mismo folleto no son observaciones independientes.</p>
 <p className={styles.adminNote}>Las fechas de lotes y grupos amplios describen cobertura; no prueban que el mismo producto se observó varias veces. El análisis de abajo exige coincidencias de producto y condiciones. No se generan pronósticos ni probabilidades calibradas.</p>
 </section>
 <section className={styles.section}>
  <h2>Cambios históricos observados</h2>
  <p className={styles.muted}>Comparamos el mismo producto, marca, tamaño, unidad y condiciones dentro de una cadena y folleto, con al menos una sucursal en común. Un anuncio repetido en varias sucursales o lotes cuenta como una sola observación de su edición. No rellenamos semanas sin datos.</p>
  <div className={styles.cards}>
   {([
    ['Observaciones de ediciones distintas',history.summary.independentEditionObservations],
    ['Series con varias fechas',history.summary.repeatedSeries],
    ['Comparaciones históricas',history.summary.comparisons],
    ['Bajadas anunciadas',history.summary.decreases],
    ['Subidas anunciadas',history.summary.increases],
    ['Sin cambio',history.summary.unchanged],
   ] as const).map(([label,value])=><div className={styles.card} key={label}><strong>{value}</strong><small>{label}</small></div>)}
  </div>
  <p className={styles.muted}>Estos cambios describen ofertas anunciadas, no inflación, precios regulares ni ahorros realizados. La fecha de observación es la del lote o el inicio de la oferta, si este es posterior. Las fechas originales de vigencia se conservan. La autenticidad de los folletos históricos no ha sido comprobada de forma independiente.</p>
  <form method="get" className={styles.form}>
   <label htmlFor="history-chain">Supermercado</label>
   <select id="history-chain" name="chain" defaultValue={chain}><option value="">Todos</option>{chains.map(name=><option key={name} value={name}>{name}</option>)}</select>
   <label htmlFor="history-product">Producto o grupo de comparación</label>
   <input id="history-product" name="product" defaultValue={product} maxLength={120} placeholder="Pollo, leche, pork…"/>
   <button type="submit">Filtrar historial</button>
   {(chain||product)&&<Link href="/admin/grocery-prices/inteligencia">Quitar filtros</Link>}
  </form>
  {changes.length===0?<p className={styles.empty}>No hay pares históricos comparables para esta selección. Importa y publica los lotes históricos para ampliar la evidencia; una sola fecha no permite calcular cambios.</p>:<>
   <p className={styles.muted}>Mostrando {Math.min(changes.length,80)} de {changes.length} comparaciones coincidentes, con las fechas más recientes primero.</p>
   <div className={styles.tableWrap}><table className={styles.table}>
    <caption className={styles.muted}>Variaciones del precio anunciado por unidad comparable</caption>
    <thead><tr><th>Producto y fuente</th><th>Anterior</th><th>Posterior</th><th>Cambio observado</th><th>Cobertura</th></tr></thead>
    <tbody>{changes.slice(0,80).map(row=><tr key={row.series.key+row.previous.date+row.latest.date}>
     <td><strong>{row.series.product}</strong><small>{row.series.chain} · {row.series.flyerId}</small><small>{row.series.specification}</small><small>{row.series.conditions}</small></td>
     {[row.previous,row.latest].map(point=><td key={point.date}><strong>{money(point.price)} / {row.series.unit}</strong><small>Observado: {point.date}</small><small>Vigencia: {point.validFrom} – {point.validTo}</small>{point.sourceUrls.map(url=>isWebSource(url)?<small key={url}><a href={url} target="_blank" rel="noopener noreferrer">Fuente del anuncio</a></small>:<small key={url}>{url}</small>)}</td>)}
     <td><strong>{row.change>0?'+':row.change<0?'−':''}{money(Math.abs(row.change))} / {row.series.unit}</strong><small>{row.percentChange>0?'+':''}{row.percentChange.toFixed(1)} % · {row.change<0?'Bajó':row.change>0?'Subió':'Sin cambio'}</small></td>
     <td>{row.days} días entre observaciones<small>{row.sharedLocations} sucursales en común</small></td>
    </tr>)}</tbody>
   </table></div>
  </>}
  <p className={styles.muted}>Ediciones excluidas por precios contradictorios: {history.summary.conflictingEditions}. Ediciones con fecha de observación compartida: {history.summary.sameDateEditions}. Pares sin sucursales comunes: {history.summary.disjointLocationPairs}. La coincidencia exacta puede omitir productos descritos de forma distinta.</p>
 </section>
 <section className={styles.section}>
  <h2>Cola de verificación por anuncio</h2>
  <p className={styles.muted}>Agrupada por cadena y folleto para evitar revisar la misma fuente varias veces. Costo supuesto: 1 unidad por folleto. La exploración determinista de aproximadamente un 10 % evita depender solo de puntajes altos. No incluye demanda ni duración real de investigación, aún no medidas.</p>
  <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Prioridad</th><th>Fuente</th><th>Filas originales</th><th>Sucursales</th><th>Razones</th></tr></thead>
  <tbody>{queue.map(q=><tr key={q.key}><td><strong>{q.level}</strong><small>Puntaje {q.score.toFixed(2)}</small></td>
  <td>{q.chain}<small>{q.flyerId}</small></td>
  <td>{q.sourceCount}</td><td>{q.storeCount}</td><td>{q.reasons.join(' · ')}</td></tr>)}</tbody></table></div>
 </section>
 <section className={styles.section}>
 <h2>Próximo experimento</h2>
 <p className={styles.muted}>Recopila al menos cuatro fechas independientes por producto y sucursal antes de backtesting cronológico. Mantén la estimación de precios y cualquier optimizador fuera de la experiencia pública hasta validar unidades, promociones, cobertura y costo de viaje. El motor de línea base y la optimización conservadora solo funcionan como utilidades de investigación comprobables.</p>
 <Link href="/comunidad/precios/inteligencia">Fundamentos científicos para la comunidad</Link>
 </section>
 </>;
}
