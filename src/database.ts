import { NoTransactionError, KeyError } from './errors.js';

export class InMemoryDatabase {
    private store = new Map<string, unknown>();
    private txstack: Map<string, unknown>[] = [];
    private DELETED = Symbol('deleted');
    /**
     * Retrieve the value of a key. If the key does not exist (or has been
     * deleted in the current transaction scope), throw a KeyError.
     */
    get(key: string): unknown {
        // check transaction layers from top → bottom
        for (let i = this.txstack.length - 1; i >= 0; i--) {
            const layer = this.txstack[i]!;

            if (layer.has(key)) {
                const val = layer.get(key);

                if (val === this.DELETED) {
                    throw new KeyError(key);
                }

                return val;
            }
        }

        // check main store
        if (!this.store.has(key)) {
            throw new KeyError(key);
        }

        const val = this.store.get(key);

        if (val === this.DELETED) {
            throw new KeyError(key);
        }

        return val;
    }

    /**
     * Insert or update a key with a specific value.
     */
    set(key: string, val: unknown): void {
        if (this.txstack.length > 0) {
            const layer = this.txstack[this.txstack.length - 1]!;
            layer.set(key, val);
        } else {
            this.store.set(key, val);
        }
    }

    /**
     * Remove a key from the database.
     */
    delete(key: string): void {
        if (this.txstack.length > 0) {
            const layer = this.txstack[this.txstack.length - 1]!;
            layer.set(key, this.DELETED);
        } else {
            this.store.delete(key);
        }
    }

    /**
     * Open a new transaction scope.
     */
    begin(): void {
        this.txstack.push(new Map());
    }

    /**
     * Save all changes made in the current scope. If it is a nested
     * transaction, the changes are pushed to the parent scope. If it is the
     * top-level transaction, changes are saved permanently to the main
     * database state. If no transactions are started, throw a NoTransactionError.
     */
    commit(): void {
        if (this.txstack.length === 0) {
            throw new NoTransactionError();
        }

        const current = this.txstack.pop()!;

        if (this.txstack.length > 0) {
            const parent = this.txstack[this.txstack.length - 1]!;

            for (const [key, val] of current.entries()) {
                parent.set(key, val);
            }
        } else {
            for (const [key, val] of current.entries()) {
                if (val === this.DELETED) {
                    this.store.delete(key);
                } else {
                    this.store.set(key, val);
                }
            }
        }
    }

    /**
     * Discard all changes made in the current scope and return the state to
     * how it was before the last begin(). If no transactions are started,
     * throw a NoTransactionError.
     */
    rollback(): void {
        if (this.txstack.length === 0) {
            throw new NoTransactionError();
        }
        this.txstack.pop();
    }
}
