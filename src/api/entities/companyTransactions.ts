import type {Company} from './company';
import type {Transaction} from './transaction';

/*
 * A composite entity of a company and its transactions
 */
export interface CompanyTransactions {
    id: number;
    company: Company;
    transactions: Transaction[];
}
