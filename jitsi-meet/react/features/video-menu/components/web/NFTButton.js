/* @flow */

import React from 'react';

import ContextMenuItem from '../../../base/components/context-menu/ContextMenuItem';
import { translate } from '../../../base/i18n';
import { IconNFT } from '../../../base/icons';
import { connect } from '../../../base/redux';
import {
    isLocalParticipantModerator
} from '../../../base/participants';
import AbstractNFTButton, {
    type Props
} from '../AbstractNFTButton';

/**
 * Implements a React {@link Component} which displays a button for kicking out
 * a participant from the conference.
 *
 * NOTE: At the time of writing this is a button that doesn't use the
 * {@code AbstractButton} base component, but is inherited from the same
 * super class ({@code AbstractKickButton} that extends {@code AbstractButton})
 * for the sake of code sharing between web and mobile. Once web uses the
 * {@code AbstractButton} base component, this can be fully removed.
 */
class NFTButton extends AbstractNFTButton {
    /**
     * Instantiates a new {@code Component}.
     *
     * @inheritdoc
     */
    constructor(props: Props) {
        super(props);

        this._handleClick = this._handleClick.bind(this);
    }

    /**
     * Implements React's {@link Component#render()}.
     *
     * @inheritdoc
     * @returns {ReactElement}
     */
    render() {
        const { participantID, t } = this.props;

        return (
            <ContextMenuItem
                accessibilityLabel = { t('nft.menuName') }
                className = 'nftlink'
                icon = { IconNFT }
                id = { `nftlink${participantID}` }
                // eslint-disable-next-line react/jsx-handler-names
                onClick = { this._handleClick }
                text = { t('nft.menuName') } />
        );
    }

    _handleClick: () => void;
}

/**
 * Maps (parts of) the redux state to {@link KickButton}'s React {@code Component}
 * props.
 *
 * @param {Object} state - The redux store/state.
 * @private
 * @returns {Object}
 */
function _mapStateToProps(state: Object) {
    let visible;

    const isModerator = isLocalParticipantModerator(state);
    const nft_user = state['features/base/jwt'].user;
    const isLogined = nft_user? true : false;

    visible = isModerator && isLogined;
    return {
        visible
    };
}

export default translate(connect(_mapStateToProps)(NFTButton));

