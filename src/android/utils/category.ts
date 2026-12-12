import { Category } from '../models/enums';

export function formatCategoryName(category: string): string {
  if (category === Category.WORK) return 'Work';
  if (category === Category.HEALTH) return 'Health';
  if (category === Category.PERSONAL) return 'Personal';
  return category;
}
