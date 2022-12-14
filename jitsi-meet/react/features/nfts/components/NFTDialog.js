// @flow

import React, { Component } from 'react';

import { DialogWithTabsWithoutSubmit, hideDialog } from '../../base/dialog';
import { connect } from '../../base/redux';

import MintingTab from './MintingTab';
import SendingTab from './SendingTab';
import ViewerTab from './ViewerTab';

import Web3 from 'web3';

declare var interfaceConfig: Object;

/**
 * The type of the React {@code Component} props of
 * {@link ConnectedSettingsDialog}.
 */
type Props = {

    /**
     * Which settings tab should be initially displayed. If not defined then
     * the first tab will be displayed.
     */
    defaultTab: string,

    participantID: string,

    /**
     * Information about the tabs to be rendered.
     */
    _tabs: Array<Object>,

    /**
     * Invoked to save changed settings.
     */
    dispatch: Function
};

type State = {
    inSaving: boolean
}

/**
 * A React {@code Component} for displaying a dialog to modify local settings
 * and conference-wide (moderator) settings. This version is connected to
 * redux to get the current settings.
 *
 * @augments Component
 */
class NFTs extends Component<Props, State> {
    /**
     * Initializes a new {@code ConnectedSettingsDialog} instance.
     *
     * @param {Props} props - The React {@code Component} props to initialize
     * the new {@code ConnectedSettingsDialog} instance with.
     */
    constructor(props: Props) {
        super(props);

        this.state = {
            inSaving: false
        }

        // Bind event handlers so they are only bound once for every instance.
        this._closeDialog = this._closeDialog.bind(this);
    }

    componentDidMount() {
        // Load Web3 Object
        if(typeof window.ethereum !== "undefined"){
            try {
                window.web3 = new Web3(window.ethereum);
                window.ethereum.enable();
            } catch (err) {
                console.log(err);
            }
        }
    }

    /**
     * Implements React's {@link Component#render()}.
     *
     * @inheritdoc
     * @returns {ReactElement}
     */
    render() {
        const { _tabs, defaultTab, dispatch } = this.props;
        const defaultTabIdx
            = _tabs.findIndex(({ name }) => name === defaultTab);
        const tabs = _tabs.map(tab => {
            return {
                ...tab,
                onMount: tab.onMount
                    ? (...args) => dispatch(tab.onMount(...args))
                    : undefined,
                submit: (...args) => tab.submit
                    && dispatch(tab.submit(...args))
            };
        });

        return (
            <DialogWithTabsWithoutSubmit
                closeDialog = { this._closeDialog }
                cssClassName = 'settings-dialog'
                defaultTab = {
                    defaultTabIdx === -1 ? undefined : defaultTabIdx
                }
                /** 
                 * onSubmit prop was previously calling _closeDialog
                 * which always dispatched hideDialog
                 * so now we call a dummy function _submitDialog
                 * submission of values is handled individually in each tab of Settings dialogs
                 */
                onSubmit = { this._submitDialog }
                tabs = { tabs }
                titleKey = 'nft.title' />
        );
    }

    _closeDialog: () => void;

    _submitDialog: () => void;

    _submitDialog() {
        console.log("Submit dialog function called");
    }

    /**
     * Callback invoked to close the dialog without saving changes.
     *
     * @private
     * @returns {void}
     */
    _closeDialog() {
        console.log("Close dialog function called");
        this.props.dispatch(hideDialog());
    }
}

/**
 * Maps (parts of) the Redux state to the associated props for the
 * {@code ConnectedSettingsDialog} component.
 *
 * @param {Object} state - The Redux state.
 * @private
 * @returns {{
 *     tabs: Array<Object>
 * }}
 */
function _mapStateToProps(state, ownProps) {
    const tabs = [];

    tabs.push({
        name: 'NFT_MINTING',
        component: MintingTab,
        label: 'nft.createTab',
        styles: 'nfts-pane'
    });

    tabs.push({
        name: 'NFT_SENDING',
        component: SendingTab,
        label: 'nft.sendingTab',
        styles: 'nfts-pane',
        props: {
            _participantID: ownProps.participantID
        }
    });

    tabs.push({
        name: 'NFT_VIEWER',
        component: ViewerTab,
        label: 'nft.myNFTTab',
        styles: 'nfts-pane'
    });

    return { _tabs: tabs };
}

export default connect(_mapStateToProps)(NFTs);
