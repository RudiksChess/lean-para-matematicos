/** Enlaces entre demostración escrita y Lean de todas las demostraciones teóricas. */
import type { EnlaceTeoria, EnlacesPorPrueba } from './tipos';
import { ENLACES_LAMBDA } from './lambda';
import { ENLACES_TIPOS_Y_LOGICA } from './tipos-y-logica';
import { ENLACES_CUBO } from './cubo';

export type { EnlaceTeoria, EnlacesPorPrueba };
export const ENLACES_TEORIA: EnlacesPorPrueba = { ...ENLACES_LAMBDA, ...ENLACES_TIPOS_Y_LOGICA, ...ENLACES_CUBO };
export const enlacesDeTeoria = (id: string): EnlaceTeoria[] => ENLACES_TEORIA[id] ?? [];
