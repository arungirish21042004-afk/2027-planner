import { DexiePlannerRepository } from './dexieRepository';
import type { IPlannerRepository } from './interfaces';

export const plannerRepo: IPlannerRepository = new DexiePlannerRepository();
