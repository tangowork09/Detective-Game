/**
 * IAP port. Real impl plugs in Stripe + server receipt verification. Mock
 * grants instantly and persists ownership locally so the upgrade UI is
 * exercised end-to-end without payment infra.
 */
export interface IapProduct {
  id: string;
  title: string;
  price: string; // "$9.99" — display only; real impl reads from store
  kind: 'consumable' | 'one-time' | 'subscription';
  tokens?: number;
  bonus?: number;
  description: string;
}

export interface IIapProvider {
  catalog(): Promise<IapProduct[]>;
  purchase(productId: string): Promise<{ success: boolean; receipt?: string; reason?: string }>;
  restore(): Promise<string[]>;
  ownedNonConsumables(): Promise<string[]>;
}

const CATALOG: IapProduct[] = [
  { id: 'starter', title: 'Starter Case', price: '$1.99', kind: 'consumable', tokens: 200, description: 'A handful of leads.' },
  { id: 'notebook', title: 'Notebook', price: '$4.99', kind: 'consumable', tokens: 500, description: 'A solid stash.' },
  { id: 'briefcase', title: 'Briefcase', price: '$9.99', kind: 'consumable', tokens: 1200, bonus: 200, description: 'Best Value.' },
  { id: 'vault', title: 'Vault', price: '$19.99', kind: 'consumable', tokens: 3000, bonus: 800, description: 'Whale pack.' },
  { id: 'crime_scene', title: 'Crime Scene', price: '$49.99', kind: 'consumable', tokens: 8000, bonus: 3000, description: 'Mega whale.' },
  { id: 'detective_edition', title: "Detective's Edition", price: '$9.99', kind: 'one-time', description: 'Removes all walls. Forever.' },
  { id: 'casefile_pass', title: 'Casefile Pass (Season)', price: '$4.99', kind: 'subscription', description: 'Faster regen, exclusive cases.' },
];

export class MockIapProvider implements IIapProvider {
  private readonly OWNED_KEY = 'tvh:iap:owned';

  constructor() {
    if (typeof import.meta !== 'undefined' && !import.meta.env?.DEV) {
      console.warn(
        '[MockIapProvider] Running in a non-DEV build. Replace with a real verified IAP provider before shipping. Purchases will NOT charge.'
      );
    }
  }

  async catalog(): Promise<IapProduct[]> {
    return CATALOG;
  }

  async purchase(productId: string): Promise<{ success: boolean; receipt?: string; reason?: string }> {
    const product = CATALOG.find((p) => p.id === productId);
    if (!product) return { success: false, reason: 'unknown product' };
    await new Promise((r) => setTimeout(r, 600));
    if (product.kind !== 'consumable') {
      const owned = this.loadOwned();
      owned.add(productId);
      this.saveOwned(owned);
    }
    return { success: true, receipt: `mock-${productId}-${Date.now()}` };
  }

  async restore(): Promise<string[]> {
    return [...this.loadOwned()];
  }

  async ownedNonConsumables(): Promise<string[]> {
    return [...this.loadOwned()];
  }

  private loadOwned(): Set<string> {
    try {
      const raw = window.localStorage.getItem(this.OWNED_KEY);
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  }

  private saveOwned(set: Set<string>): void {
    window.localStorage.setItem(this.OWNED_KEY, JSON.stringify([...set]));
  }
}
