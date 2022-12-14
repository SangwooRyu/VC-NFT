/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';

import Layout from '../../components/Layout';
import s from './GalleryPage.module.scss';

import { Spin, Modal } from 'antd';
import { contractAddress, contractAbi } from './erc721meta';
import Web3 from 'web3';
import axios from 'axios';

export default function GalleryPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [erc721list, setErc721list] = useState([]);

  useEffect(() => {
        // Load Web3 Object
        if(typeof window.ethereum !== "undefined"){
            try {
                window.web3 = new Web3(window.ethereum);
                window.ethereum.enable();
            } catch (err) {
                console.log(err);
            }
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

        const encodedMeta = await contract.methods.tokenURI(tokenId).call();
        const decodedMeta = decodeURIComponent(atob(encodedMeta));
        const jsonMeta = JSON.parse(decodedMeta);
        setErc721list((prev)=>{
            return [...prev, {tokenId, tokenURI: jsonMeta.tokenURI, tokenOwner: tokenOwner, tokenName: jsonMeta.name}];
        })
    }

    // Below for testing multiple elements
    // for(let i = 100; i < 105; i++){
    //     setErc721list((prev)=>{
    //         return [...prev, {tokenId: i, tokenURI: 'https://picsum.photos/600', tokenOwner: '0xe092b1fa25DF5786D151246E492Eed3d15EA4dAA', tokenName: i}];
    //     });
    // }
    setLoading(false);
  }

  const onClickMore = async (token) => {
    const apiRoot = window._env_.VMEETING_API_BASE;
    const resp = await axios.get(`${apiRoot}/users/get-email-by-metamask-account?metamaskAccount=${token.tokenOwner}`);
    const recvEmail = resp.data.email;

    Modal.info({
        title: t('nft.info'),
        content: (
          <div className={s.modalContainer}>
            <img src={ getValidUrl(token.tokenURI) } className={s.imgInModal}/>
            <div className={s.detailContainer}>
                <div className={s.detailRow}>
                    <div className={s.detailSub}>
                    {t('nft.name')}
                    </div>
                    <div className={s.detailDesc}>
                    {token.tokenName}
                    </div>
                </div>
                <div className={s.detailRow}>
                    <div className={s.detailSub}>
                    {t('nft.owner')}
                    </div>
                    <div className={s.detailDesc}>
                    {recvEmail}
                    </div>
                </div>
                <div className={s.detailRow}>
                    <div className={s.detailSub}>
                    {t('nft.tokenId')}
                    </div>
                    <div className={s.detailDesc}>
                    {token.tokenId}
                    </div>
                </div>
            </div>
          </div>
        ),
        onOk() {},
        width: "700px",
      });
  }

  return (
    <Layout>
      <section className={s.galleryMain}>
            <div className={s.galleryContent}>
                <h2>
                {t('nft.title')}
                </h2>
                {
                    loading? <Spin size="large" className={s.loading}/> :
                    <div className={s.fieldContainer}>
                    {
                        erc721list.length === 0? <div className='no-nft'> {t('nft.noNFT')} </div> :
                        <div className={s.nftList}>
                        {erc721list.map((token)=>{
                            return (
                                <div key={token.tokenId} className={s.nftSingleContainer} onClick={() => onClickMore(token)}>
                                    <div className={s.moreInfo}> {t('nft.more')} </div>
                                    <img src={ getValidUrl(token.tokenURI) } className={s.nftSingle}/>
                                </div>
                            );
                        })}
                        </div>
                    }
                    </div>
                }
            </div>
      </section>
    </Layout>
  );
}
