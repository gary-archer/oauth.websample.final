import {type JSX, type MouseEvent, useState} from 'react';
import ReactModal from 'react-modal';
import {ErrorDetailsView} from './errorDetailsView';
import type {ErrorSummaryViewProps} from './errorSummaryViewProps';

/*
 * Manages rendering of error summary information
 */
export function ErrorSummaryView(props: ErrorSummaryViewProps): JSX.Element {

    const [showDetails, setShowDetails] = useState(false);

    /*
     * Return the markup for the hyperlink
     */
    function renderHyperlink(): JSX.Element {

        if (isNonError()) {
            return (
                <>
                </>
            );
        }

        return (
            <a href='#' className='text-red-600 text-center underline' onClick={handleSummaryClick}>
                {props.hyperlinkMessage}
            </a>
        );
    }

    /*
     * Only render real errors
     */
    function isNonError() {

        if (!props.error) {
            return true;
        }

        if (props.errorsToIgnore.indexOf(props.error.getErrorCode()) !== -1) {
            return true;
        }

        return false;
    }

    /*
     * Return the markup for the modal dialog
     */
    function renderModalDialog(): JSX.Element {

        const errorDetailsProps = {
            title: props.dialogTitle,
            error: props.error,
            handleClose: handleDetailsDialogClose,
        };

        // Set the width to align with tailwindcss max-w-screen-2xl, which is 1536px
        const customStyles = {
            overlay: {
                backgroundColor: 'lightgray',
            },
            content: {
                maxWidth: '1536px',
                margin: 'auto',
            },
        };

        return (

            <ReactModal
                isOpen={showDetails}
                onRequestClose={handleDetailsDialogClose}
                contentLabel={props.dialogTitle}
                style={customStyles}
            >
                <ErrorDetailsView {...errorDetailsProps}/>
            </ReactModal>
        );
    }

    /*
     * Invoke error details when the link is clicked
     */
    function handleSummaryClick(event: MouseEvent<HTMLAnchorElement>) {

        event.preventDefault();
        setShowDetails(true);
    }

    /*
     * Reset state when the dialog's close button is clicked
     */
    function handleDetailsDialogClose() {
        setShowDetails(false);
    }

    // Some errors, such as login required, are not rendered
    if (isNonError()) {
        return  (
            <>
            </>
        );
    }

    if (props.centred) {

        return (

            // Render the hyperlink as a centred row
            <>
                <div className='text-center mx-auto'>
                    {renderHyperlink()}
                </div>
                {renderModalDialog()}
            </>

        );
    } else {

        return (

            // Render the hyperlink in part of an existing row
            <>
                {renderHyperlink()}
                {renderModalDialog()}
            </>
        );
    }
}
