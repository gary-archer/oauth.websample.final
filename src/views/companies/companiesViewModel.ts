import EventBus from 'js-event-bus';
import {ApiClient} from '../../api/client/apiClient';
import type {GetOptions} from '../../api/client/getOptions';
import {ErrorFactory} from '../../errors/errorFactory';
import type {CompaniesViewState} from './companiesViewState';

/*
 * The companies view model manages API state
 */
export class CompaniesViewModel {

    private readonly apiClient: ApiClient;
    private readonly eventBus: EventBus;
    private listener: (() => void) | null;
    private snapshot: CompaniesViewState;

    public constructor(apiClient: ApiClient, eventBus: EventBus) {

        this.apiClient = apiClient;
        this.eventBus = eventBus;
        this.listener = null;
        this.snapshot = {companies: [], error: null};
    }

    /*
     * Subscribe a listener for useSyncExternalStore and return an unsubscribe function
     */
    public subscribe(listener: () => void): () => void {

        this.listener = listener;
        return () => {
            this.listener = null;
        };
    }

    /*
     * Return the current state
     */
    public getSnapshot(): CompaniesViewState {
        return this.snapshot;
    }

    /*
     * Enable the view to use the EventBus
     */
    public getEventBus(): EventBus {
        return this.eventBus;
    }

    /*
     * Get data from the API and notify the view
     */
    public async callApi(options: GetOptions): Promise<void> {

        this.snapshot = {companies: this.snapshot.companies, error: null};

        try {

            const result = await this.apiClient.getCompanyList(options);
            if (result) {
                this.snapshot = {companies: result, error: null};
            }

        } catch (e: any) {

            this.snapshot = {companies: [], error: ErrorFactory.fromException(e)};

        } finally {

            this.notifyView();
        }
    }

    /*
     * Update the view when the model data changes
     */
    private notifyView(): void {
        if (this.listener) {
            this.listener();
        }
    }
}
