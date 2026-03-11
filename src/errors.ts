export class KeyError extends Error {
  constructor(key: string) {
    super(`Key '${key}' not found.`);
    this.name = 'KeyError';
  }
}

export class NoTransactionError extends Error {
  constructor() {
    super('No transaction is started.');
    this.name = 'NoTransactionError';
  }
}
