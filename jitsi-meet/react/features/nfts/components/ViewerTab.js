// @flow

import Spinner from '@atlaskit/spinner';

import React, { useState, useEffect, useCallback, useRef } from 'react';

import { hideDialog, openDialog } from '../../base/dialog';
import { translate } from '../../base/i18n';
import { connect } from '../../base/redux';
import { Icon, IconPlusCircle } from '../../base/icons';

import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/standard-button';

import { contractAddress, contractAbi } from '../erc721meta';

/**
 * The type of the React {@code Component} props of {@link CalendarTab}.
 */
type Props = {

    /**
     * Invoked to change the configured calendar integration.
     */
    dispatch: Function,

    /**
     * Invoked to obtain translated strings.
     */
    t: Function
};

function ViewerTab({
    dispatch,
    t
}: Props) {
    const [loading, setLoading ] = useState(false);
    const [erc721list, setErc721list] = useState([]);

    useEffect(() => {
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

    const onClickOK = () => {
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
                        <div className='my-nft-section'>
                            <span className='nft-dialog-section-title'> { t('nft.myNFTTab') } </span>
                            {
                                erc721list.length === 0? <div className='no-nft'> {t('nft.noNFT')} </div> :
                                <div className="nft-list">
                                {erc721list.map((token)=>{
                                    return (
                                        <div key={token.tokenId}>
                                            <img src={ getValidUrl(token.tokenURI) } className="nft-single"/>
                                        </div>
                                    );
                                })}
                                </div>
                            }
                        </div>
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
                        { t('dialog.Ok') }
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


function _mapStateToProps(state) {
    return {

    };
}

export default translate(connect(_mapStateToProps)(ViewerTab));
