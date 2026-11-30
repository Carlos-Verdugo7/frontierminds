'use client';

import {sendEvent} from '@/lib/site-analytics';
import styles from './meals.module.css';

export default function MealActions({slug, url, message}: {slug: string; url: string; message: string}) {
  return <div className={styles.actions}>
    <a href={'https://wa.me/?text=' + encodeURIComponent(message + '\n' + url)} target="_blank" rel="noopener noreferrer"
      onClick={() => sendEvent('grocery_list_share_click', {list: slug})}>Compartir por WhatsApp</a>
    <button type="button" onClick={() => {sendEvent('grocery_list_print_click', {list: slug}); window.print();}}>Imprimir lista</button>
  </div>;
}
