// @flow

import DropdownMenu, {
    DropdownItem,
    DropdownItemGroup
} from '@atlaskit/dropdown-menu';
import Spinner from '@atlaskit/spinner';
import { FieldTextStateless } from '@atlaskit/field-text';

import React, { useState, useEffect, useCallback, useRef } from 'react';

import { getAuthUrl } from '../../../api/url';
import { hideDialog, openDialog } from '../../base/dialog';
import { translate } from '../../base/i18n';
import { connect } from '../../base/redux';

import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/standard-button';

import { contractAddress, contractAbi } from '../erc721meta';

import axios from 'axios';
import { getParticipantById, getParticipantDisplayName } from '../../base/participants';

/**
 * The type of the React {@code Component} props of {@link CalendarTab}.
 */
type Props = {
    _isMeetingRoom: Boolean,

    _participantID: String,

    _defaultReceiver: Object,

    _particpants: Object,

    /**
     * Invoked to change the configured calendar integration.
     */
    dispatch: Function,

    /**
     * Invoked to obtain translated strings.
     */
    t: Function
};

function SendingTab({
    _isMeetingRoom,
    _defaultReceiver,
    _participants,
    _apiBase,
    dispatch,
    t
}: Props) {
    const [loading, setLoading ] = useState(false);
    const [selectedTokenId, setSelectedTokenId] = useState(-1);
    const [erc721list, setErc721list] = useState([]);
    const [nftReceiverName, setNFTReceiverName] = useState('');
    const [nftReceiverEmail, setNFTReceiverEmail] = useState('');

    useEffect(() => {
        if(_defaultReceiver){
            setNFTReceiverName(_defaultReceiver.name);
            setNFTReceiverEmail(_defaultReceiver.email);
        }
        loadMyNFTs();
    }, []);

    const getValidUrl = (url = "") => {
        let newUrl = window.decodeURIComponent(url);
        newUrl = newUrl.trim().replace(/\s/g, "");
    
        if(/^(:\/\/)/.test(newUrl)){
            return `https${newUrl}`;
        }
        if(!/^(f|ht)tps?:\/\//i.test(newUrl)){
            return `https://${newUrl}`;
        }
    
        return newUrl;
    };

    const loadMyNFTs = async () => {
        setLoading(true);
        const contract = await new window.web3.eth.Contract(contractAbi, contractAddress);
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const account = accounts[0];

        const name = await contract.methods.name().call();
        const symbol = await contract.methods.symbol().call();
        const totalSupply = await contract.methods.totalSupply().call();

        let arr = [];
        for(let i = 1; i <= totalSupply; i++){
            arr.push(i);
        }
        for(let tokenId of arr){
            const tokenOwner = await contract.methods.ownerOf(tokenId).call();

            if(String(tokenOwner).toLowerCase() === account){
                const encodedMeta = await contract.methods.tokenURI(tokenId).call();
                const decodedMeta = decodeURIComponent(atob(encodedMeta));
                const jsonMeta = JSON.parse(decodedMeta);
                setErc721list((prev)=>{
                    return [...prev, {tokenId, tokenURI: jsonMeta.tokenURI, tokenName: jsonMeta.name}];
                })
            }
        }

        // Below for testing multiple elements
        // for(let i = 100; i < 110; i++){
        //     setErc721list((prev)=>{
        //         return [...prev, {tokenId: i, tokenURI: 'https://picsum.photos/600', tokenName: i}];
        //     });
        // }
        setLoading(false);
    }

    const sendNFT = async () => {
        const resp = await axios.get(`${_apiBase}/users/get-metamask-account-by-email?email=${nftReceiverEmail}`);
        const recvAccount = resp.data.metamaskAccount;
        const contract = await new window.web3.eth.Contract(contractAbi, contractAddress);
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const account = accounts[0];

        const encodedMeta = await contract.methods.tokenURI(selectedTokenId).call();
        const decodedMeta = decodeURIComponent(atob(encodedMeta));
        const jsonMeta = JSON.parse(decodedMeta);
        const urls = jsonMeta.tokenURI.split('/');
        const nftDBId = urls[urls.length - 1];

        await contract.methods.transferFrom(account, recvAccount, selectedTokenId).send({ from: account })
        .on('confirmation', async function(confirmationNumber, receipt){
            try{
                const form = new FormData();
                form.append('newOwner', nftReceiverEmail);

                const patchResp = await axios.patch(`${_apiBase}/nfts/transfer/${nftDBId}`, form);
            }
            catch(e){
                console.log(e);
            }
        });
    }

    const onClickItem = e => {
        const itemId = e.currentTarget.getAttribute('data-imageid');
        setSelectedTokenId(itemId);
    };

    const onClickDropdownItem  = (e) => {
        const dispName = e.currentTarget.getAttribute('data-name');
        const email = e.currentTarget.getAttribute('data-email');
        setNFTReceiverName(dispName);
        setNFTReceiverEmail(email);
    }

    const onNFTReceiverChange = ({ target: { value } }) => {
        setNFTReceiverEmail(value);
    };

    const onClickOK = async () => {
        await sendNFT();
        dispatch(hideDialog());
    }

    const onClickCancel = () => {
        dispatch(hideDialog());
    }

    return (
        <>
            <div className = 'nft-content'>
                {loading ? (
                    <div className = 'nft-loading'>
                        <Spinner
                            isCompleting = { false }
                            size = 'small' />
                    </div>
                ) : (
                    <div>
                        <div className='nft-select-section'>
                            <span className='nft-dialog-section-title'> {t('nft.chooseToSend')} </span>
                            {
                                erc721list.length === 0? <div className='no-nft'> {t('nft.noNFT')} </div> :
                                <div className="nft-list grid-limit">
                                {erc721list.map((token)=>{
                                    return (
                                        <div key={token.tokenId}>
                                            <img
                                                src = { getValidUrl(token.tokenURI) }
                                                className = {String(token.tokenId) === selectedTokenId? "nft-single nft-selected" : "nft-single selectable"}
                                                data-imageid = {token.tokenId}
                                                onClick = { onClickItem } />
                                        </div>
                                    );
                                })}
                                </div>
                            }
                        </div>
                        {
                            _isMeetingRoom? 
                            <div className='nft-receiver-section'>
                                <span className='nft-dialog-section-title'> {t('nft.chooseRecv')} </span>
                                <div className = 'nft-dropdown-menu'>
                                    <DropdownMenu
                                        shouldFitContainer = { true }
                                        trigger = { nftReceiverName? `${nftReceiverName} (${nftReceiverEmail})` : t('nft.chooseRecv') }
                                        triggerButtonProps = {{
                                            shouldFitContainer: true,
                                            id: 'nft-dropdown-id'
                                        }}
                                        triggerType = 'button' >
                                        <DropdownItemGroup>
                                            {
                                                _participants.map(e => {
                                                    return (
                                                        <DropdownItem
                                                            data-name = {e.displayName}
                                                            data-email = {e.email}
                                                            isSelected = {e.email === nftReceiverEmail}
                                                            key={e.id}
                                                            onClick={onClickDropdownItem}
                                                            >
                                                            {`${e.displayName} (${e.email})`}
                                                        </DropdownItem>
                                                    );
                                                })
                                            }
                                        </DropdownItemGroup>
                                    </DropdownMenu>
                                </div>
                            </div> :
                            <div className='nft-receiver-section'>
                                <FieldTextStateless
                                    compact = { true }
                                    id = 'setNFTReceiver'
                                    isReadOnly = { false }
                                    label = { t('nft.recvMail') }
                                    onChange = { onNFTReceiverChange }
                                    placeholder = { t('nft.recvMail') }
                                    shouldFitContainer = { true }
                                    type = 'text'
                                    value = { nftReceiverEmail } 
                                />
                            </div>
                        }
                    </div>
                )}
            </div>
            <div className='nft-dialog-footer'>
                <ButtonGroup>
                    <Button
                        appearance = 'primary'
                        key = 'submit'
                        onClick = { onClickOK }
                        type = 'button'>
                        { t('nft.send') }
                    </Button>
                    <Button
                        appearance = 'subtle'
                        key = 'cancel'
                        onClick = { onClickCancel }
                        type = 'button'>
                        { t('dialog.Cancel') }
                    </Button>
                </ButtonGroup>
            </div>
        </>
    );
}


function _mapStateToProps(state, ownProps) {
    const { conference } = state['features/base/conference'];
    const isMeetingRoom = conference? true : false;
    const participants = conference? conference.getParticipants() : undefined;

    let participantList = [];
    if(participants && participants.length > 0){
        participantList = participants.reduce((result, e) => {
            const dispName = getParticipantDisplayName(state, e.getId());
            const p = getParticipantById(state, e.getId());
            if(!p.email) return result;
            const email = p.email;
            const ret = {
                id: e.getId(),
                displayName: dispName,
                email: email
            }
            result.push(ret);
            return result;
        }, []);
    }

    const defaultReceiver = ownProps._participantID? getParticipantById(state, ownProps._participantID) : undefined;


    return {
        _apiBase: getAuthUrl(state),
        _isMeetingRoom: isMeetingRoom,
        _participants: participantList,
        _defaultReceiver: ownProps._participantID && defaultReceiver.email? defaultReceiver : undefined
    };
}

export default translate(connect(_mapStateToProps)(SendingTab));
