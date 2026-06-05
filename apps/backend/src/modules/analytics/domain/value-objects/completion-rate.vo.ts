export interface CategoryRate {
  category: string;
  total: number;
  completed: number;
  completionRate: number;
}

export class CompletionRateResult {
  readonly byCategory: CategoryRate[];
  readonly overall: number;

  constructor(byCategory: CategoryRate[]) {
    this.byCategory = byCategory;
    const totalAll = byCategory.reduce((s, c) => s + c.total, 0);
    const completedAll = byCategory.reduce((s, c) => s + c.completed, 0);
    this.overall = totalAll > 0 ? completedAll / totalAll : 0;
  }
}
