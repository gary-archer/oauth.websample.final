import type {NavigateFunction} from 'react-router';
import {TransactionsViewModel} from './transactionsViewModel';

/*
 * Input to the transactions view
 */
export interface TransactionsViewProps {
    viewModel: TransactionsViewModel;
    navigate: NavigateFunction;
}
