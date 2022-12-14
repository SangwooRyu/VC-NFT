// @flow

import Spinner from '@atlaskit/spinner';
import { FieldTextStateless } from '@atlaskit/field-text';

import React, { useState, useEffect, useCallback, useRef } from 'react';

import { getAuthUrl } from '../../../api/url';
import { hideDialog, openDialog } from '../../base/dialog';
import { translate } from '../../base/i18n';
import { connect } from '../../base/redux';
import { Icon, IconPlusCircle } from '../../base/icons';
import logger from '../logger';
import axios from 'axios';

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

function MintingTab({
    _apiBase,
    dispatch,
    t
}: Props) {
    const [loading, setLoading ] = useState(false);
    const [nftFile, setNFTFile] = useState(null);
    const [nftName, setNFTName] = useState('');
    const [fileUploaded, setFileUploaded] = useState(false);

    const uploadButton = useRef(null);
    const previewNFT = useRef(null);

    const onUpload = useCallback(async e => {
        const imageFile = e.target.files;

        setNFTFile(imageFile);
        var reader = new FileReader();
        reader.onload = function (){
            previewNFT.current.src = reader.result;
        }
        reader.readAsDataURL(imageFile[0]);
        setFileUploaded(true);
        //e.target.value = '';
    }, []);

    const uploadKeyPress = useCallback(e => {
        if (uploadButton.current && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            uploadButton.current.click();
        }
    }, [ uploadButton.current ]);

    const onNFTNameChange = ({ target: { value } }) => {
        setNFTName(value);
    };

    const mintNFT = async () => {
        setLoading(true);
        try {
            const form = new FormData();
            form.append(nftFile[0].name, nftFile[0]);
            form.append('nftname', nftName);

            const resp = await axios.post(`${_apiBase}/nfts`, form);
            const _nft = resp.data[resp.data.length - 1];
            const _nftUrl = `${window.location.host}${_apiBase}/nfts/${_nft._id}`

            const contract = await new window.web3.eth.Contract(contractAbi, contractAddress);
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            const account = accounts[0];

            if(_nftUrl){
                const result = await contract.methods.mintNFT(account, _nftUrl, nftName).send({ from: account })
                .on('error', async function (error, receipt) {
                    try {
                        const deleteResp = await axios.delete(`${_apiBase}/nfts/${_nft._id}`);
                    }
                    catch (e){
                        console.log(e);
                    }
                });
                //const result = await contract.methods.mintNFT(account, 'https://picsum.photos/600').send({ from: account });
                console.log(result);
            }

            setLoading(false);
        } catch {
            setLoading(false);
            logger.error('Failed to upload image!');
        }
    }

    const onClickOK = async () => {
        await mintNFT();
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
                        <div className='nft-upload-section'>
                            <span className='nft-dialog-section-title'> {t('nft.upload')} </span>
                            {
                                fileUploaded? <img className="nft-dialog-img" ref={previewNFT} /> :
                                <div>
                                    <label
                                        aria-label = { t('nft.upload') }
                                        className = 'nft-upload-label'
                                        htmlFor = 'file-upload'
                                        onKeyPress = { uploadKeyPress }
                                        tabIndex = { 0 } >
                                        <Icon
                                            className = { 'add-background' }
                                            size = { 20 }
                                            src = { IconPlusCircle } />
                                        {t('nft.uploadDesc')}
                                    </label>
                                    <input
                                        accept = 'image/*'
                                        className = 'file-upload-btn'
                                        id = 'file-upload'
                                        onChange = { onUpload }
                                        ref = { uploadButton }
                                        type = 'file' />
                                </div>
                            }
                        </div>
                        <div className='nft-name-section'>
                            <FieldTextStateless
                                compact = { true }
                                id = 'setNFTName'
                                isReadOnly = { false }
                                label = { t('nft.name') }
                                onChange = { onNFTNameChange }
                                placeholder = { t('settings.name') }
                                shouldFitContainer = { true }
                                type = 'text'
                                value = { nftName } />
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
        _apiBase: getAuthUrl(state),
    };
}

export default translate(connect(_mapStateToProps)(MintingTab));
