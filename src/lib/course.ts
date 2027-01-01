import type { CollectionEntry } from 'astro:content';
export const COURSE = 'ia-appliquee-metiers-tech';
export const base = import.meta.env.BASE_URL;
export const courseUrl = base + 'courses/' + COURSE + '/';
export const lessonUrl = (slug: string) =>
  base + 'lessons/' + COURSE + '/' + slug + '/';
export function visibleModules(course: CollectionEntry<'courses'>) {
  return course.data.modules.filter(
    (m, i) => import.meta.env.DEV || (m.released ?? i < 3),
  );
}
export const symbols = [
  'target',
  'chat',
  'check',
  'layers',
  'shield',
  'book',
  'agent',
  'code',
] as const;
