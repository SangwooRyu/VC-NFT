// @flow

import { openDialog } from '../base/dialog';
import NFTDialog from './components/NFTDialog';

/**
 * Action that triggers toggle of the security options dialog.
 *
 * @returns {Function}
 */
export function openNFTDialog(defaultTab: string) {
    return function(dispatch: (Object) => Object) {
        dispatch(openDialog(NFTDialog, {defaultTab}));
    };
}