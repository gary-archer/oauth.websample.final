import type {JSX} from 'react';
import type {ContainerViewProps} from './containerViewProps';

/*
 * The container view simply adds some spacing
 */
export function ContainerView({ children }: ContainerViewProps): JSX.Element {

    return  (
        <div className='max-w-screen-2xl mx-auto sm:px-8 md:px-16 lg:px-24 py-2'>
            {children}
        </div>
    );
}
