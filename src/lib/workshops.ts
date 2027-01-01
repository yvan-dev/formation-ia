import { z } from 'astro:content';
const text = z.string().trim().min(1);
const step = z
  .object({
    label: text,
    title: text,
    text,
    quote: text.optional(),
    sample: text.optional(),
    code: text.optional(),
    sim: z.literal(true).optional(),
    ask: text,
    choices: z.array(text).length(3),
    hints: z.array(text).length(3),
    key: z.number().int().min(0).max(2),
    note: text,
  })
  .strict()
  .refine(
    (s) => [s.quote, s.sample, s.code, s.sim].filter(Boolean).length === 1,
    'Un seul support par étape',
  );
export type Step = z.infer<typeof step>;
const files = import.meta.glob('../workshops/*.json', {
  eager: true,
  import: 'default',
});
export const workshops = new Map<string, Step[]>();
for (const [file, source] of Object.entries(files)) {
  const result = z.record(z.array(step).min(3)).safeParse(source);
  if (!result.success) throw new Error(file + ': ' + result.error.message);
  for (const [slug, steps] of Object.entries(result.data)) {
    if (workshops.has(slug)) throw new Error('Atelier en double : ' + slug);
    workshops.set(slug, steps);
  }
}
