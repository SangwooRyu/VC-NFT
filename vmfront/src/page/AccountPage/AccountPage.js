/* eslint-disable react-hooks/exhaustive-deps */
import { isEmpty, keys } from 'lodash';
import React, { useContext, useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { Avatar, Button, DatePicker, Input, Space, Tooltip, Typography, Upload, Modal, notification } from 'antd';
import { CheckOutlined, CloseCircleOutlined, LoadingOutlined, WarningTwoTone, WarningFilled } from '@ant-design/icons';
import moment from 'moment';
import jwtDecode from 'jwt-decode';

import * as api from '../../api';
import { AppContext } from '../../AppContext';
import Layout from '../../components/Layout';
import { getAvatarColor, getInitials } from '../../utils/avatar';
import * as validators from '../../utils/validators';

import s from './AccountPage.module.scss';

const { Text } = Typography;
const API_ROOT = window._env_.VMEETING_API_BASE;
const SITE_ID = window._env_.DEFAULT_SITE_ID;
const { interfaceConfig = {} } = window;

export default function AccountPage() {
  const { t } = useTranslation();
  const { user, site, setCurrentUser, token } = useContext(AppContext);
  
  const [ form, setForm ] = useState({});
  const [ saved, setSaved ] = useState('');
  const [ loading, setLoading ] = useState(false);
  const [ pwdReset, setPwdReset ] = useState(false);
  const [ emailVerify, setEmailVerify ] = useState(false);
  const [ error, setError ] = useState({});
  const [ avatar, setAvatar ] = useState(false);
  const headers = { Authorization: `Bearer ${token}` };
  const avatarColor = getAvatarColor(getInitials(user?.name));

  function showModal(){
    let secondsToGo = 6;

    Modal.confirm({
        title: t('withdrawal.warning'),
        content: t('withdrawal.checkMsg'),
        okText: t('info.ok'),
        cancelText: t('info.cancel'),
        onOk: () => {
            withdraw();
            const modal2 = Modal.success({
              title: 'Success!',
              content: t('withdrawal.success', { second: secondsToGo }),
              onOk: () => {
                  api.logout().then(() => {
                    api.clearAuthToken();
                    window.location.href = '/';
                  })
              }
            });
        
            const timer = setInterval(() => {
                secondsToGo -= 1;
                modal2.update({
                    title: 'Success!',
                    content: t('withdrawal.success', { second: secondsToGo }),
                  });
              }, 1000);
              setTimeout(() => {
                clearInterval(timer);
                modal2.destroy();
                api.logout().then(() => {
                  api.clearAuthToken();
                  window.location.href = '/';
                })
              }, secondsToGo * 1000);
        }
    });
  }

  

  const onBlur = event => {
    const { name, value } = event.target;
    setError({ ...error, [name]: undefined });
    if (name === 'name' && value !== user.name) {
      if (!value || value.length < 2) {
        setError({ ...error, name: 'name_too_short' });
      } else {
        setForm({ name: value });
      }
    } else if (name === 'email' && value !== user.email) {
      if (!value || validators.email(value)) {
        setError({ ...error, email: 'invalid_params' });
      } else {
        setForm({ email: value });
      }
    } else if(name === 'birthDate' && value !== user.birthDate) {
      if (!value || validators.birthDate(value)) {
        setError({ ...error, birthDate: 'invalid_params' });
      } else {
        setForm({ birthDate: value });
      }
   } else if(name === 'phoneNumber' && value !== user.phoneNumber) {
      if (validators.phoneNumber(value)) {
        setError({ ...error, phoneNumber: 'invalid_phone_number' });
      }else if(!value){
        setForm({ phoneNumber: value });
      } else {
        setForm({ phoneNumber: value });
      }
    } 
  };

  function withdraw() {
    setLoading(true);
    api.users().withdraw(user.id)
      .then(() => {
        console.log('withdrawl is sent.');
        setLoading(false);
        setSaved('withdrawl');
      })
      .catch(error => {
        console.error('onDelete is failed:', error.response);
        notification.error({
          title: t('admin.fetchFailed'),
          message: error.message,
        });
        setLoading(false);
      });
  };


  const onCheck = () => {
    showModal();
  }

  const onVerifyEmail = () => {
    // setLoading(true);
    setEmailVerify(true);
    api.emailVerify()
    .then(() => {
      console.log('email verify mail is sent.');
      // setLoading(false);
      setEmailVerify(false);
      setSaved('emailVerify');
    })
    .catch(error => {
      console.error('emailVerification failed:', error.response);
      // setLoading(false);
      setEmailVerify(false);
    });
  }

  const onResetPassword = () => {
    // setLoading(true);
    setPwdReset(true);
    api.passwordReset()
      .then(() => {
        console.log('reset password is sent.');
        // setLoading(false);
        setPwdReset(false);
        setSaved('passwordReset');

        // 6초 후에 저장 메시지를 없앤다.
        // setTimeout(() => setSaved(''), 6000);
      })
      .catch(error => {
        console.error('onResetPassword is failed:', error.response);
        notification.error({
          title: t('admin.fetchFailed'),
          message: error.message,
        });
        // setLoading(false);
        setPwdReset(false);
      });
  };

  const onAvatarImageUpload = info => {
    const { response } = info.file;
    
    if (info.file.status === 'done') {
      const token = response;
      api.setAuthToken(token);
      const { context } = jwtDecode(token);
      setCurrentUser(context);
      setError({});
      setSaved('avatar');
      setAvatar(false);
  
      // 6초 후에 저장 메시지를 없앤다.
      setTimeout(() => setSaved(''), 6000);
    } else if (info.file.status === 'uploading') {
      setAvatar(true);
    }
  }

  const onAvatarImageDelete = async e => {
    e.preventDefault();
    e.stopPropagation();

    try {
      setLoading(true);
      const resp = await api.deleteAvatar();
      const token = resp.data;
      const { error } = resp.data;
      if (error) {
        setError({ avatar: error });
      } else {
        api.setAuthToken(token);
        const { context } = jwtDecode(token);
        setCurrentUser(context);
        setError({});
        setSaved('avatar');
        setAvatar(false);
        // 6초 후에 저장 메시지를 없앤다.
        setTimeout(() => setSaved(''), 6000);
      }
      setLoading(false);
    } catch (err) {
      console.error('onAvatarImageDelete failed:', err);
      setLoading(false);
      setAvatar(false);
    }
  }

  useEffect(() => {
    if (isEmpty(form)) return;
    
    api.updateAccount(form)
      .then(resp => {
        const { error } = resp.data;
        if (error) {
          setError({ [keys(form)[0]]: error });
        } else {
          const token = resp.data;
          api.setAuthToken(token);
          const { context } = jwtDecode(token);
          setCurrentUser(context);
          
          setError({});
          console.log("In line 220, keys(form[0]) is: ", keys(form[0]));
          setSaved(keys(form)[0]);
  
          // 6초 후에 저장 메시지를 없앤다.
          setTimeout(() => setSaved(''), 6000);
        }
        setForm({});
      });
  }, [form]);


  const [metamaskMsg, setMetamaskMsg] = useState('');
  const [metamaskLoading, setMetamaskLoading] = useState(false);
  
  const onRegisterMetamask = async () => {
    try {
      setMetamaskLoading(true);
      setMetamaskMsg('');
      // * check meta mask 설치 여부
      if (!window.ethereum) {
        setMetamaskMsg(t('metamask.uninstalled'));
        return;
      }
      const result = await window.ethereum.request({ method: "eth_requestAccounts" })
      
      const resp = await api.registerMetamaskAccount({ account: result[0] });
      const { token } = resp.data;
      const { error } = resp.data;
      
      if (error) {
        return;
      } 
      api.setAuthToken(token);
      const { context } = jwtDecode(token);
      setCurrentUser(context);
    } finally {
      setMetamaskLoading(false);
    }
  }

  console.log(user);

  return (
    <Layout>
      <section className={s.accountMain}>
        <div className={s.accountContent}>
          <h2>
            {interfaceConfig.APP_NAME} {t('account.title')}
          </h2>
          <div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>{t('register.avatar')}</span>
              <Upload
                name="avatar"
                listType="picture-card"
                className={s.avatarUploader}
                showUploadList={false}
                accept="image/*"
                action={`${API_ROOT}/avatar`}
                headers={headers}
                onChange={onAvatarImageUpload}>
                <Tooltip placement="bottom" title={t('account.changeImage')}>
                  {user.avatar
                    ? (
                      <img src={user.avatar} alt="avatar" style={{ width: '100%' }} />
                    ) : (
                      <Avatar
                        className={s.avatar}
                        size={100}
                        style={{ backgroundColor: avatarColor }}>
                        {user.name?.[0] || user.username[0]}
                      </Avatar>
                    )}
                </Tooltip>
                {user.avatar && (
                  <Tooltip title={t('account.deleteImage')}>
                    <Button
                      className={s.deleteImage}
                      type="link"
                      shape="circle"
                      icon={<CloseCircleOutlined />}
                      onClick={onAvatarImageDelete} />
                  </Tooltip>
                )}
              </Upload>
            </div>
            
            <span className={s.message}>
              {avatar && (
                <div className={s.infoContainer}>
                  <LoadingOutlined />
                  <Text>{t('info.saving')}</Text>
                </div>
              )}
              {saved === 'avatar' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Text>{t('info.changeSaved')}</Text>
                </div>
              )}
              {!avatar && !error.avatar && saved !== 'avatar' && t('info.avatar')}
            </span>
          </div>
          <div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>{t('register.username')}</span>
              <span className={s.value}>{user.username}</span>
            </div>
            <span className={s.message}>
              {t('info.username')}
            </span>
          </div>
          <div className={s.fieldContainer}>
            <div className={s.field}>
              <label htmlFor='name' className={s.title}>{t('register.fullName')}</label>
              <Input name='name' defaultValue={user.name} onBlur={onBlur} />
            </div>
            <span className={s.message}>
              {form.name && (
                <div className={s.infoContainer}>
                  <LoadingOutlined />
                  <Text>{t('info.saving')}</Text>
                </div>
              )}
              {saved === 'name' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Text>{t('info.changeSaved')}</Text>
                </div>
              )}
              {error.name && (
                <div className={s.infoContainer}>
                  <WarningTwoTone />
                  <Text>
                    {error.name === 'name_too_short' ? t('error.fullnameTooShort') : t('error.invalidValue')}
                  </Text>
                </div>
              )}
              {!form.name && !error.name && saved !== 'name' && t('info.fullName')}
            </span>
          </div>

          <div className={s.fieldContainer}>
            <div className={s.field}>
              <label htmlFor='birthDate' className={s.title}>{t('register.birthdate')}</label>
              <DatePicker name='birthDate' format="YYYY-MM-DD" defaultValue={moment(user.birthDate)} onBlur={onBlur} />
            </div>
            <span className={s.message}>
              {form.name && (
                <div className={s.infoContainer}>
                  <LoadingOutlined />
                  <Text>{t('info.saving')}</Text>
                </div>
              )}
              {saved === 'birthDate' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Text>{t('info.changeSaved')}</Text>
                </div>
              )}
              {error.name && (
                <div className={s.infoContainer}>
                  <WarningTwoTone />
                  <Text>
                    {error.name === 'name_too_short' ? t('error.fullnameTooShort') : t('error.invalidValue')}
                  </Text>
                </div>
              )}
              {!form.name && !error.name && saved !== 'birthDate' && t('info.birthdate')}
            </span>
          </div>

          <div className={s.fieldContainer}>
            <div className={s.field}>
              <label htmlFor='phoneNumber' className={s.title}>{t('register.phoneNumber')}</label>
              <Input name='phoneNumber' defaultValue={user.phoneNumber} onBlur={onBlur} />
            </div>
            <span className={s.message}>
              {form.phoneNumber && (
                <div className={s.infoContainer}>
                  <LoadingOutlined />
                  <Text>{t('info.saving')}</Text>
                </div>
              )}
              {saved === 'phoneNumber' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Text>{t('info.changeSaved')}</Text>
                </div>
              )}
              {error.phoneNumber && (
                <div className={s.infoContainer}>
                  <WarningTwoTone />
                  <Text>
                    {error.phoneNumber === 'invalid_phone_number' ? t('error.invalidPhoneNumber') : t('error.invalidValue')}
                  </Text>
                </div>
              )}
              {!form.phoneNumber && !error.phoneNumber && saved !== 'phoneNumber' && t('info.phoneNumber')}
            </span>
          </div>

          <div className={s.fieldContainer}>
            <div className={s.field}>
              <label htmlFor='email' className={s.title}>{t('register.email')}</label>
              <Input name='email' defaultValue={user.email} onBlur={onBlur} />
            </div>
            <span className={s.message}>
              {form.email && (
                <div className={s.infoContainer}>
                  <LoadingOutlined />
                  <Text>{t('info.saving')}</Text>
                </div>
              )}
              {saved === 'email' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Text>{t('info.changeSaved')}</Text>
                </div>
              )}
              {error.email && (
                <div className={s.infoContainer}>
                  <WarningTwoTone />
                  <Text>
                    {error.email === 'email_in_use' ? t('error.emailInUse') : t('error.invalidValue')}
                  </Text>
                </div>
              )}
              {!form.email && !error.email && saved !== 'email' && t('info.email')}
            </span>
          </div>
          {site === SITE_ID && (<div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>
                <Space>
                  {t('emailVerifyConfirm.title')}
                  {!user.email_verified && <WarningFilled style={{ color: '#ff0000' }}/>}
                </Space>
              </span>
                <Button
                  disabled= { Boolean(user.email_verified || loading) }
                  onClick={onVerifyEmail}
                  loading={loading || emailVerify}
                  size="large"
                >
                  {t('emailVerifyConfirm.sendEmail')}
                </Button>
            </div>
            <span className={s.message}>
              {saved === 'emailVerify' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Trans i18nKey='emailVerifyConfirm.emailSentMessage'>
                    We have sent a message to {{ email: user.email }}. Click the link in the message to verify your email. Did not receive the message? Contact <a href={interfaceConfig.SUPPORT_URL || 'vmeeting-info@kedutech.kr'}>technical support</a>.
                  </Trans>
                </div>
              )}
              { user.email_verified ? t('info.alreadyVerified') : saved !== 'emailVerify' && t('info.emailVerify')}
            </span>
          </div>)}
          <div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>{t('register.password')}</span>
              <Button
                disabled={loading}
                onClick={onResetPassword}
                loading={loading || pwdReset}
                size="large">
                {t('login.passwordReset')}
              </Button>
            </div>
            <span className={s.message}>
              {saved === 'passwordReset' && (
                <div className={s.infoContainer}>
                  <CheckOutlined />
                  <Trans i18nKey='account.message'>
                    We have sent a message to {{ email: user.email }}. Click the link in the message to reset your password. Did not receive the message? Contact <a href={interfaceConfig.SUPPORT_URL || 'vmeeting-info@kedutech.kr'}>technical support</a>.
                  </Trans>
                </div>
              )}
              {saved !== 'passwordReset' && t('info.passwordReset')}
            </span>
          </div>
          
          <div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>{t('register.metamask')}</span>
              <span className={s.text}>{user.metamaskAccount}</span>
              <Button
                disabled={loading}
                loading={loading || metamaskLoading}
                onClick={onRegisterMetamask}
                size="large">
                {t('metamask.register')}
              </Button>
            </div>
            <span className={s.message}>
              <div className={s.infoContainer}>
                {t('metamask.info')}
              </div>
              <div className={s.infoContainer} style={{ color: 'red' }}>
                {metamaskMsg !== '' && metamaskMsg}
              </div>
            </span>
          </div>
          
          {site === SITE_ID && (<div className={s.fieldContainer}>
            <div className={s.field}>
              <span className={s.title}>{t('register.withdrawal')}</span>
              <Button
                type="primary"
                disabled={loading}
                loading={loading}
                danger="true"
                onClick={onCheck}
                size="large">
                {t('register.withdrawal')}
              </Button>
            </div>
            <span className={s.message}>
              {t('info.withdrawal')}
            </span>
          </div>)}
        </div>
      </section>
    </Layout>
  );
}
