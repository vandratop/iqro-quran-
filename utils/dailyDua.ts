import { DOA_LIST } from '../constants';
import { Doa } from '../types';

export function getDailyDua(date: Date = new Date()): Doa {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const index = (dayOfYear + date.getFullYear()) % DOA_LIST.length;
  return DOA_LIST[index] || DOA_LIST[0];
}
