import { site } from '../data/site';

/** Lo que se ofrece en el enlace: un servicio o el bloque «a la medida». */
interface WaInterest {
  id: string;
  /** Lo que completa «Hola, vi tu página web y me interesa …». */
  waInterest: string;
}

/** Dónde está el enlace; se envía a GA4 como `source` (spec §9.1). */
export type WaSource =
  | 'hero'
  | 'audience'
  | 'about'
  | 'testimonials'
  | 'services'
  | 'skills'
  | 'contact'
  // Respaldo cuando el formulario falla y botón de /gracias (T3.32).
  | 'form-fallback'
  | 'thanks'
  | 'floating';

const DEFAULT_INTEREST = 'entrenar contigo';

/** Lo que el visitante completa para que el coach le responda con el precio. */
const QUALIFIERS = ['Mi nivel:', 'Mi meta:'];

export function waMessage(service?: Pick<WaInterest, 'waInterest'>): string {
  return [
    `Hola, vi tu página web y me interesa ${service?.waInterest ?? DEFAULT_INTEREST}.`,
    '',
    ...QUALIFIERS.map((line) => `${line} `),
  ].join('\n');
}

export function waLink({
  service,
}: { service?: Pick<WaInterest, 'waInterest'> } = {}): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(waMessage(service))}`;
}

/** Atributos de un enlace de WhatsApp: `href` + los `data-*` que lee la analítica. */
export function waAttrs({
  service,
  source,
}: {
  service?: WaInterest;
  source: WaSource;
}) {
  return {
    href: waLink({ service }),
    'data-track': 'whatsapp',
    'data-source': source,
    'data-service': service?.id ?? 'general',
    target: '_blank',
    rel: 'noopener',
  } as const;
}
