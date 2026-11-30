import Link from 'next/link';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata({
  path: '/comunidad/dream-act',
  locale: 'es_US',
  title: 'Dream Act: H.Res. 1414 y H.R. 1589 | Firmas y seguimiento',
  description: 'Consulta las firmas de la petición 25, el proceso legislativo del American Dream and Promise Act, recursos oficiales y preguntas frecuentes en español.',
});

const snapshot = { signed: 217, required: 218, checked: '2026-11-30', lastSignature: '2026-09-02' };
const official = {
  petition: 'https://clerk.house.gov/DischargePetition/2026072025',
  bill: 'https://www.govinfo.gov/app/details/BILLS-119hr1589ih',
  resolution: 'https://www.govinfo.gov/app/details/BILLS-119hres1414ih',
  actions: 'https://www.congress.gov/bill/119th-congress/house-bill/1589/all-actions',
  rules: 'https://rules.house.gov/sites/evo-subsites/rules.house.gov/files/documents/houserules119thupdated.pdf',
  representative: 'https://www.house.gov/representatives/find-your-representative',
  legal: 'https://egov.uscis.gov/office-locator/agencies',
};
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7';
const linkClass = 'font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-600';
const steps = [
  ['Petición de descarga', 'La petición 25 busca sacar H.Res. 1414 del Comité de Reglas. El umbral es de 218 firmas de representantes.'],
  ['Procedimiento en la Cámara', 'Al alcanzar el umbral, se aplican los plazos y condiciones de la Regla XV. La Cámara tendría que aprobar la moción y la resolución para proceder al proyecto por esta vía.'],
  ['Aprobación legislativa', 'La Cámara y el Senado tendrían que aprobar el mismo texto. El presidente tendría que firmarlo, salvo una eventual superación de un veto por el Congreso.'],
  ['Implementación', 'Solo si se convierte en ley podrían existir trámites nuevos, según el texto final y las instrucciones oficiales. La ciudadanía no sería automática.'],
];
const sources = [
  ['Registro de firmas — Cámara de Representantes', official.petition],
  ['Texto de H.R. 1589 — GovInfo', official.bill],
  ['Texto de H.Res. 1414 — GovInfo', official.resolution],
  ['Acciones legislativas — Congress.gov', official.actions],
  ['Reglas de la Cámara — Regla XV, cláusula 2', official.rules],
];
export default function DreamActPage() {
  const remaining = Math.max(0, snapshot.required - snapshot.signed);
  return (
    <main lang="es" className="bg-slate-50 text-slate-900">
      <div className="course-nav-wrap"><nav className="course-nav site-width" aria-label="Navegación de Comunidad">
        <Link href="/comunidad">Comunidad</Link><Link href="/comunidad/uscis">USCIS</Link><a href="#proceso">Proceso</a><a href="#recursos">Recursos</a>
      </nav></div>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <header className="grid gap-6 md:grid-cols-[1.15fr_1fr] md:items-center">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-800">Comunidad · Seguimiento legislativo</p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Dream Act: un posible camino a la residencia y ciudadanía</h1>
            <p className="text-lg leading-relaxed text-slate-700">Entiende qué propone H.R. 1589, cómo se relaciona con H.Res. 1414 y qué falta antes de que pueda convertirse en ley.</p>
            <p className="text-sm font-semibold text-slate-600">119.º Congreso · Propuesta, no ley vigente</p>
          </div>
          <section className={panel} aria-labelledby="firmas">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">Petición de descarga n.º 25</p>
            <h2 id="firmas" className="mt-3 text-5xl font-bold tabular-nums">{snapshot.signed}<span className="text-2xl text-slate-500"> / {snapshot.required}</span></h2>
            <p className="mt-2 font-semibold text-amber-800">{remaining} firma pendiente según la revisión</p>
            <progress aria-label="Firmas registradas frente al umbral de 218" value={snapshot.signed} max={snapshot.required} className="my-4 h-3 w-full accent-emerald-700" />
            <p className="text-sm text-slate-600">Revisión: <time dateTime={snapshot.checked}>30 de noviembre de 2026</time>. Última firma registrada: <time dateTime={snapshot.lastSignature}>2 de septiembre de 2026</time>.</p>
            <p className="mt-3 text-sm text-slate-600">Dato histórico verificado; no es un contador en vivo.</p>
            <a className={linkClass + ' mt-4 inline-block'} href={official.petition}>Consultar lista oficial de firmas ↗</a>
          </section>
        </header>
        <aside className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950" role="note">
          <h2 className="font-bold">Una firma no equivale a una ley.</h2>
          <p className="mt-2 leading-relaxed">El calendario legislativo es limitado. La Regla XV exige, entre otras condiciones, siete días legislativos en el calendario de descarga y restringe el procedimiento durante los últimos seis días de una sesión. Aunque se alcance el umbral, no se garantiza una votación. Si el proyecto no se aprueba antes de terminar el 119.º Congreso, el 3 de enero de 2027, tendría que presentarse de nuevo en el siguiente Congreso.</p>
          <a className="mt-2 inline-block font-semibold underline" href={official.rules}>Ver las reglas de la Cámara</a>
        </aside>
        <section className={panel} aria-labelledby="propuesta">
          <h2 id="propuesta" className="text-2xl font-bold">¿Qué propone el proyecto?</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <article><h3 className="font-bold">Dreamers y personas que tuvieron DACA</h3><p className="mt-2 leading-relaxed text-slate-700">La propuesta contempla residencia permanente condicional para determinadas personas que llegaron de menores, con requisitos de presencia, edad al llegar, educación, antecedentes y otras condiciones. Haber tenido DACA no garantiza elegibilidad; no haberlo tenido tampoco excluye necesariamente a una persona.</p></article>
            <article><h3 className="font-bold">TPS y DED</h3><p className="mt-2 leading-relaxed text-slate-700">También contempla vías de residencia para ciertas personas con TPS o DED, sujetas a condiciones específicas. La resolución incluye cambios al texto que se consideraría. Los requisitos pueden cambiar durante el proceso.</p></article>
          </div>
          <p className="mt-5 text-sm text-slate-600">H.Res. 1414 es una resolución de procedimiento; H.R. 1589 es el proyecto de ley. No existe una solicitud nueva de residencia por esta propuesta.</p>
          <a href={official.bill} className={linkClass + ' mt-3 inline-block'}>Leer el proyecto original</a>
        </section>
        <section id="proceso" className={panel} aria-labelledby="pasos">
          <h2 id="pasos" className="text-2xl font-bold">¿Qué debe pasar después?</h2>
          <ol className="mt-5 space-y-5">{steps.map(([title, detail], index) => <li key={title} className="flex gap-4"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-800">{index + 1}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 leading-relaxed text-slate-700">{detail}</p></div></li>)}</ol>
          <p className="mt-5 text-sm text-slate-600">La Cámara también puede considerar el proyecto mediante otros procedimientos. Los pasos mostrados no son una predicción.</p>
        </section>
        <section id="recursos" className={panel} aria-labelledby="acciones">
          <h2 id="acciones" className="text-2xl font-bold">Cómo informarte y participar</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <article className="space-y-2"><h3 className="font-bold">Consulta el registro oficial</h3><p className="text-slate-700">Solo los miembros de la Cámara pueden firmar esta petición. La lista oficial permite comprobar quién ha firmado y cuándo.</p><a className={linkClass} href={official.petition}>Ver el registro ↗</a></article>
            <article className="space-y-2"><h3 className="font-bold">Conoce a tu representante</h3><p className="text-slate-700">El buscador de la Cámara identifica tu distrito y enlaza al sitio oficial de tu representante. Sus oficinas reciben consultas y opiniones de residentes sobre proyectos de ley; puedes preguntar por su posición o por el estado del proceso.</p><a className={linkClass} href={official.representative}>Buscar representante en House.gov ↗</a></article>
            <article className="space-y-2"><h3 className="font-bold">Verifica las novedades</h3><p className="text-slate-700">Consulta acciones, fechas y cambios de texto en Congress.gov. Distingue una firma, una votación y una ley aprobada.</p><a className={linkClass} href={official.actions}>Consultar acciones legislativas ↗</a></article>
            <article className="space-y-2"><h3 className="font-bold">Cuida tus trámites actuales</h3><p className="text-slate-700">No dejes vencer plazos de tu caso por una propuesta legislativa. Si tienes dudas personales, consulta a un abogado de inmigración o representante acreditado.</p><a className={linkClass} href={official.legal}>Encontrar servicios legales ↗</a></article>
          </div>
        </section>
        <section className={panel} aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-bold">Preguntas frecuentes</h2>
          <div className="mt-3 divide-y divide-slate-200">
            {[
              ['¿Puedo firmar la petición desde esta página?', 'No. Es una petición legislativa que solo pueden firmar miembros de la Cámara. No es una recolección de firmas públicas.'],
              ['¿Puedo solicitar una green card ahora por H.R. 1589?', 'No existe un trámite nuevo basado en este proyecto mientras no sea ley. No pagues a nadie que prometa inscribirte en él.'],
              ['¿Qué ocurre si no hay votación este Congreso?', 'El proyecto y la petición no se trasladan automáticamente al siguiente Congreso. Podrían presentarse nuevas propuestas, con otros números y condiciones.'],
              ['¿Tengo que compartir mi estatus migratorio?', 'No para consultar esta guía o los registros públicos. Evita compartir números de expediente, documentos y otros datos sensibles en comunicaciones generales.'],
            ].map(([q,a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 leading-relaxed text-slate-700">{a}</p></details>)}
          </div>
        </section>
        <section className={panel} aria-labelledby="fuentes">
          <h2 id="fuentes" className="text-2xl font-bold">Fuentes oficiales</h2>
          <ul className="mt-4 space-y-3">{sources.map(([label,url]) => <li key={url}><a className={linkClass} href={url}>{label} ↗</a></li>)}</ul>
          <p lang="en" className="mt-5 text-sm text-slate-600">English summary: H.Res. 1414 concerns consideration of H.R. 1589. As checked November 30, 2026, petition 25 had 217 of 218 House member signatures. This is not enacted law; consult the official sources above for updates.</p>
        </section>
        <footer className="space-y-3 text-sm leading-relaxed text-slate-600"><p>FrontierMinds es un recurso educativo independiente, no afiliado al gobierno. No ofrece asesoría legal ni determina elegibilidad. Esta página no solicita datos personales ni recauda firmas.</p><Link href="/comunidad/uscis" className={linkClass}>Volver a la guía para usar USCIS en español</Link></footer>
      </div>
    </main>
  );
}
