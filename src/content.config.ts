import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const modulos = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/modulos' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
    nivel: z.number().int().min(-1).max(8),
    orden: z.number().int().min(1),
    capituloTesis: z.string().optional(),
  }),
});

export const collections = { modulos };
