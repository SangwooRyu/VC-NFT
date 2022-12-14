import axios from 'axios';
import Cookies from 'js-cookie';
import jwtDecode from 'jwt-decode';

const apiRoot = window._env_.VMEETING_API_BASE;
const JWT_TOKEN_VERSION = window._env_.JWT_TOKEN_VERSION;
const JWT_TOKEN_KEY = 'token/https://vmeeting.io';
const TWO_FACTOR_TOKEN_KEY = 'two-factor-token';

export function fetchCurrentUser() {
  return axios.get(`${apiRoot}/current-user`, { withCredentials: true });
}

export function login(form) {
  return axios.post(`${apiRoot}/login`, form);
}

export function logout() {
  return axios.get(`${apiRoot}/logout`);
}

export function signup(form) {
  return axios.post(`${apiRoot}/signup`, form);
}

export function emailVerify(form) {
  return axios.post(`${apiRoot}/email-verify`, form);
}

export function emailVerifyConfirm(form) {
  return axios.patch(`${apiRoot}/email-verify-confirm`, form);
}

export function passwordReset(form) {
  return axios.post(`${apiRoot}/password-reset`, form);
}

export function updateAccount(form) {
  return axios.patch(`${apiRoot}/account`, form);
}

export function passwordResetConfirm(form) {
  return axios.post(`${apiRoot}/password-reset-confirm`, form);
}

export function updatePassword(form) {
  return axios.patch(`${apiRoot}/password-reset-confirm`, form);
}

export function passwordChangeLater(form) {
  return axios.post(`${apiRoot}/password-change-later`, form);
}

export function deleteAvatar() {
  return axios.delete(`${apiRoot}/avatar`);
}

export function getAuthContext() {
  const token = window.localStorage.getItem(JWT_TOKEN_KEY);
  const twoFactorToken = window.localStorage.getItem(TWO_FACTOR_TOKEN_KEY);

  try {
    if (token) {
      const { exp, context } = jwtDecode(token);

      // 유효한 토큰인 경우만 token을 리턴한다.
      if (Date.now() < exp * 1000 && context.tv === JWT_TOKEN_VERSION) {
        return { context, token };
      }
    }
    if (twoFactorToken) {
      const { exp, context } = jwtDecode(twoFactorToken);

      // 유효한 토큰인 경우만 token을 리턴한다.
      if (Date.now() < exp * 1000 && context.tv === JWT_TOKEN_VERSION) {
        return { twoFactorContext: context, twoFactorToken };
      }
    }
  } catch (err) {
    console.error('getAuthContext is failed.', err);
  }

  window.localStorage.removeItem(JWT_TOKEN_KEY);
  window.localStorage.removeItem(TWO_FACTOR_TOKEN_KEY);
  return null;
}

export function setAuthToken(token) {
  window.localStorage.setItem(JWT_TOKEN_KEY, token);
  window.localStorage.removeItem(TWO_FACTOR_TOKEN_KEY);
}

export function setTwoFactorToken(token) {
  window.localStorage.setItem(TWO_FACTOR_TOKEN_KEY, token);
}

export function clearAuthToken() {
  Cookies.remove('remember_me');
  window.localStorage.removeItem(JWT_TOKEN_KEY);
  window.localStorage.removeItem(TWO_FACTOR_TOKEN_KEY);
}

export function getCaptcha() {
  return axios.get(`${apiRoot}/captcha`);
}

export function verifyCaptcha(data) {
  return axios.post(`${apiRoot}/verify-captcha`, data);
}

export function loginAttemptCount(data) {
  return axios.post(`${apiRoot}/login-attempt-count`, data);
}

export function registerMetamaskAccount(data) {
  return axios.post(`${apiRoot}/users/metamask-account`, data);
}