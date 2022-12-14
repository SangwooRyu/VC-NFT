// @flow

import type { Dispatch } from 'redux';

import { translate } from '../../base/i18n';
import { IconNFT } from '../../base/icons';
import { connect } from '../../base/redux';
import { AbstractButton, type AbstractButtonProps } from '../../base/toolbox/components';
import { openNFTDialog } from '../actions';

import {
    isLocalParticipantModerator
} from '../../base/participants';

type Props = AbstractButtonProps & {
    participantID: String;
    /**
     * The redux {@code dispatch} function.
     */
    dispatch: Dispatch<any>
};

/**
 * Implementation of a button for toggling fullscreen state.
 */
class NFTButton extends AbstractButton<Props, *> {
    accessibilityLabel = 'nft.menuName';
    label = 'nft.menuName';
    icon = IconNFT;
    tooltip = 'nft.menuName';


    /**
     * Handles clicking / pressing the button, and opens the appropriate dialog.
     *
     * @protected
     * @returns {void}
     */
    _handleClick() {
        const { handleClick, dispatch } = this.props;

        if (handleClick) {
            handleClick();
            return;
        }
        dispatch(openNFTDialog());
    }

    /**
     * Indicates whether this button is in toggled state or not.
     *
     * @override
     * @protected
     * @returns {boolean}
     */
    // _isToggled() {
    //     return true;
    // }
}

/**
 * Function that maps parts of Redux state tree into component props.
 *
 * @param {Object} state - Redux state.
 * @returns {Object}
 */
const mapStateToProps = (state: Object, ownProps: Props) => {
    let { visible } = ownProps;

    if (typeof visible === 'undefined') {
        // If the containing component provides the visible prop, that is one
        // above all, but if not, the button should be autonomus and decide on
        // its own to be visible or not.
        const isModerator = isLocalParticipantModerator(state);
        const nft_user = state['features/base/jwt'].user;
        const isLogined = nft_user? true : false;

        visible = isModerator && isLogined;
    }

    return {
        visible
    };
};

export default translate(connect(mapStateToProps)(NFTButton));
