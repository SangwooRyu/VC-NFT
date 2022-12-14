// @flow

import type { Dispatch } from 'redux';

import { translate } from '../../../base/i18n';
import { IconGiftBox } from '../../../base/icons';
import { connect } from '../../../base/redux';
import { AbstractButton, type AbstractButtonProps } from '../../../base/toolbox/components';
import { startFloatEvent } from '../../actions';
import { COMMAND_START_FLOAT_EVENT } from '../../constants';

import {
    isLocalParticipantModerator
} from '../../../base/participants';

type Props = AbstractButtonProps & {
    /**
     * The redux {@code dispatch} function.
     */
    dispatch: Dispatch<any>
};

/**
 * Implementation of a button for toggling fullscreen state.
 */
class FloatEventButton extends AbstractButton<Props, *> {
    accessibilityLabel = 'floatEvent.title';
    label = 'floatEvent.title';
    icon = IconGiftBox;
    tooltip = 'floatEvent.title';


    /**
     * Handles clicking / pressing the button, and opens the appropriate dialog.
     *
     * @protected
     * @returns {void}
     */
    _handleClick() {
        const { handleClick, dispatch, conference } = this.props;

        if (handleClick) {
            handleClick();
            return;
        }

        // TODO: message 전송
        conference.sendMessage({
          type: COMMAND_START_FLOAT_EVENT,
        });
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
      conference: state['features/base/conference'].conference,
      visible
    };
};

export default translate(connect(mapStateToProps)(FloatEventButton));
