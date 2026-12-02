import {type JSX, useEffect, useState} from 'react';
import Modal from 'react-modal';
import {Route, Routes, useNavigate} from 'react-router';
import {EventNames} from '../events/eventNames';
import {LoginRequiredEvent} from '../events/loginRequiredEvent';
import {HtmlStorageHelper} from '../utilities/htmlStorageHelper';
import {CompaniesView} from '../views/companies/companiesView';
import type {CompaniesViewProps} from '../views/companies/companiesViewProps';
import {ErrorSummaryView} from '../views/errors/errorSummaryView';
import type {ErrorSummaryViewProps} from '../views/errors/errorSummaryViewProps';
import {ContainerView} from '../views/headings/containerView';
import {HeaderButtonsView} from '../views/headings/headerButtonsView';
import type {HeaderButtonsViewProps} from '../views/headings/headerButtonsViewProps';
import {LoginRequiredView} from '../views/headings/loginRequiredView';
import type {LoginRequiredViewProps} from '../views/headings/loginRequiredViewProps';
import {SessionView} from '../views/headings/sessionView';
import type {SessionViewProps} from '../views/headings/sessionViewProps';
import {TitleView} from '../views/headings/titleView';
import type {TitleViewProps} from '../views/headings/titleViewProps';
import {TransactionsView} from '../views/transactions/transactionsView';
import type {TransactionsViewProps} from '../views/transactions/transactionsViewProps';
import {CurrentLocation} from '../views/utilities/currentLocation';
import type {AppProps} from './appProps';

/*
 * The React application view
 */
export function App(props: AppProps): JSX.Element {

    // Initialize React state from the view model
    const model = props.viewModel;
    const [isLoaded, setIsLoaded] = useState(model.getIsLoaded());
    const [error, setError] = useState(model.getError());

    // Set additional state and prepare React Router navigation
    const [isMobileLayout, setIsMobileLayout] = useState(isMobileLayoutRequired());
    const navigate = useNavigate();

    useEffect(() => {
        startup();
        return () => cleanup();

    }, []);

    /*
     * Run the app's startup logic
     */
    async function startup(): Promise<void> {

        // Support live reload during development
        if (IS_DEBUG) {
            await import('./livereload');
        }

        // Initialise the modal dialog system used for error popups
        Modal.setAppElement('#root');

        // Subscribe to application and window events
        model.getEventBus().on(EventNames.LoginRequired, onLoginRequired);
        window.addEventListener('onresize', onResize);
        window.addEventListener('storage', onStorage);

        // Initialise the main view model the first time
        await initialiseData();

        // Next deal with the authentication state
        await handlePageLoad();

        // Once the app is initialized, support live reload during development
        if (IS_DEBUG) {
            await import('./livereload');
        }
    }

     /*
     * Initialise the model on startup
     */
    async function initialiseData(): Promise<void> {
        await model.initialise();
        setError(model.getError());
    }

    /*
     * Get the authentication state and deal with any login error responses
     */
    async function handlePageLoad(): Promise<void> {

        // Handle any login responses
        const navigateTo = await model.handlePageLoad();
        setIsLoaded(model.getIsLoaded());
        setError(model.getError());

        // After a login, navigate back to the pre-login location
        if (navigateTo) {
            navigate(navigateTo, { replace: true });
        }
    }

    /*
     * Cleanup logic
     */
    function cleanup() {

        // Unsubscribe from application events
        model.getEventBus().detach(EventNames.LoginRequired, onLoginRequired);

        // Unsubscribe from window events
        window.removeEventListener('onresize', onResize);
        window.removeEventListener('storage', onStorage);
    }

    /*
     * Move to the login required view if there is no access token or if the session has expired
     */
    async function onLoginRequired(_event: LoginRequiredEvent): Promise<void> {
        navigate('/loggedout');
    }

    /*
     * The home button either initiates a login or navigates home
     */
    async function onHome(): Promise<void> {

        // Handle retrying initialisation
        if (!model.getIsInitialised()) {
            await initialiseData();
        }

        // Handle retrying page load errors
        if (!isLoaded) {
            await handlePageLoad();
        }

        if (isLoaded) {

            if (!model.getOAuthClient().isLoggedIn()) {

                // Trigger a login if required
                await model.login(CurrentLocation.path);
                setError(model.getError());

            } else {

                // Otherwise navigate home
                navigate('/');

                // Force a data reload if there were errors last time
                if (model.hasErrors()) {
                    model.triggerDataReload(false);
                }
            }
        }
    }

    /*
     * When logout is selected, clear state, then redirect to the logged out view
     */
    async function onLogout(): Promise<void> {

        // Inform other tabs that we are logged out, by writing a local storage item for a short time
        HtmlStorageHelper.raiseLoggedOutEvent();

        // Try to logout, which could fail due to activity on other tab, in which case move to a logged out state
        const success = await model.logout();
        setError(model.getError());
        if (!success) {
            onLoggedOut();
        }
    }

    /*
     * When there is a logout on another tab, a local storage update is made and we move to the login screen
     */
    async function onStorage(event: StorageEvent): Promise<void> {

        if (HtmlStorageHelper.isLoggedOutEvent(event)) {
            onLoggedOut();
        }
    }

    /*
     * A shared routine to move to a logged out state
     */
    function onLoggedOut(): void {

        CurrentLocation.path = '/';
        model.onLoggedOut();
        navigate('/loggedout');
    }

    /*
     * For test purposes this makes the access token in secure cookies act expired
     */
    async function onExpireAccessToken(): Promise<void> {
        await model.expireAccessToken();
        setError(model.getError());
    }

    /*
     * For test purposes this makes the refresh token and access token in secure cookies act expired
     */
    async function onExpireRefreshToken(): Promise<void> {
        await model.expireRefreshToken();
        setError(model.getError());
    }

    /*
     * Handle switching between mobile and desktop browser sizes
     * Avoid excessive re-rendering by sending a maximum of one render per 250 milliseconds
     */
    function onResize(): void {
        setTimeout(() => setIsMobileLayout(isMobileLayoutRequired()), 250);
    }

    /*
     * Calculate whether to use mobile views
     */
    function isMobileLayoutRequired(): boolean {
        return window.innerWidth < 768;
    }

    /*
     * Get properties for the title view
     */
    function getTitleProps(): TitleViewProps {

        if (isLoaded) {

            return {
                userInfo: {
                    viewModel: model.getViewModelStore().getUserInfoViewModel(),
                },
            };

        } else {

            return {
                userInfo: null,
            };
        }
    }

    /*
     * Get properties for the header buttons view
     */
    function getHeaderButtonProps(): HeaderButtonsViewProps {

        return {
            eventBus: model.getEventBus(),
            handleHomeClick: onHome,
            handleExpireAccessTokenClick: onExpireAccessToken,
            handleExpireRefreshTokenClick: onExpireRefreshToken,
            handleReloadDataClick: model.triggerDataReload,
            handleLogoutClick: onLogout,
        };
    }

    /*
     * Get properties for the error view
     */
    function getErrorProps(): ErrorSummaryViewProps {

        return {
            error: error!,
            errorsToIgnore: [],
            containingViewName: 'main',
            hyperlinkMessage: 'Problem Encountered',
            dialogTitle: 'SPA Error',
            centred: true,
        };
    }

    /*
     * Get properties for the session view
     */
    function getSessionProps(): SessionViewProps {

        return {
            sessionId: HtmlStorageHelper.getDelegationId(),
            eventBus: model.getEventBus(),
        };
    }

    /*
     * Get properties for the companies view
     */
    function getCompaniesProps(): CompaniesViewProps {

        return {
            viewModel: model.getViewModelStore().getCompaniesViewModel(),
            isMobileLayout,
        };
    }

    /*
     * Get properties for the transactions view
     */
    function getTransactionsProps(): TransactionsViewProps {

        return {
            viewModel: model.getViewModelStore().getTransactionsViewModel(),
            navigate,
        };
    }

    /*
     * Get properties for the login required view
     */
    function getLoginRequiredProps(): LoginRequiredViewProps {

        return {
            eventBus: model.getEventBus(),
            navigate,
        };
    }

    return (
        <ContainerView>
            <TitleView {...getTitleProps()} />
            <HeaderButtonsView {...getHeaderButtonProps()} />
            {error && <ErrorSummaryView {...getErrorProps()} />}
            {isLoaded &&
                <>
                    <SessionView {...getSessionProps()} />
                    <Routes>
                        <Route path='/companies/:id' element={<TransactionsView {...getTransactionsProps()} />} />
                        <Route path='/loggedout'     element={<LoginRequiredView {...getLoginRequiredProps()} />} />
                        <Route path='/*'             element={<CompaniesView {...getCompaniesProps()} />} />
                    </Routes>
                </>
            }
        </ContainerView>
    );
}
