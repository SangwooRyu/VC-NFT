/* eslint-disable react/prop-types */

import React, { useContext } from 'react';
import {
  BrowserRouter as Router,
  Redirect,
  Route,
  Switch,
  useLocation
} from 'react-router-dom';
import { Layout, ConfigProvider } from 'antd';

import { AppContext } from './AppContext';
import AccountPage from './page/AccountPage';
import Home from './page/Home';
import AdminPage from './page/AdminPage';
import Features from './page/Features';
// import LearnersAttention from './page/LearnersAttention';
import LoginPage from './page/LoginPage';
import LogoutPage from './page/LogoutPage';
import MeetingManage from './page/MeetingManage/MeetingManage';
import RegisterPage from './page/RegisterPage';
// import ReservationPage from './page/ReservationPage';
import PasswordExpired from './page/PasswordExpired';
import PasswordResetConfirm from './page/PasswordResetConfirm';
import EmailVerifyConfirm from './page/EmailVerifyConfirm';
import Privacy from './page/Privacy';
import Tos from './page/Tos';
import useQuery from './utils/useQuery';

import ko_KR from 'antd/es/locale/ko_KR';
import ConsentPage from './page/ConsentPage/ConsentPage';
import LearnersAttention from './page/LearnersAttention/LearnersAttention';
import MeetingDetails from './page/MeetingManage/MeetingDetails';

import GalleryPage from './page/GalleryPage';

import TwoFactorLoginPage from './page/TwoFactorLogin';

const root = window._env_.VMEETING_FRONT_BASE;

function Routes() {

  return (
    <Router>
      <ConfigProvider locale={ko_KR}>
        <Layout>
          <Switch>
            <Route
              exact
              path={`${root}/`}
              component={Home} />
            <Route
              exact
              path={`${root}/consent`}
              component={ConsentPage} />
            <Route
              exact
              path={`${root}/features`}
              component={Features} />
            <PrivateRoute
              path={`${root}/meetingmanage`}
              component={MeetingManage} />
            <PrivateRoute
              path={`${root}/meetingdetails/:id`}
              component={MeetingDetails} />
            <PrivateRoute
              exact
              path={`${root}/learnersattention`}
              component={LearnersAttention} />
            <AdminRoute path={`${root}/admin`}>
              <AdminPage />
            </AdminRoute>
            <AnonymousRoute path={`${root}/login`}>
              <LoginPage />
            </AnonymousRoute>
            <PrivateRoute path={`${root}/logout`}>
              <LogoutPage />
            </PrivateRoute>
            <PrivateRoute path={`${root}/account`}>
              <AccountPage />
            </PrivateRoute>
            <AnonymousRoute path={`${root}/register`}>
              <RegisterPage />
            </AnonymousRoute>
            <Route
              path={`${root}/two_factor_login`}
              component={TwoFactorLoginPage} />
            <Route
              path={`${root}/password_reset_confirm/:id([a-f\\d]+)-:token(.+)`}
              component={PasswordResetConfirm} />
            <Route
              path={`${root}/password_expired/:id([a-f\\d]+)-:token(.+)`}
              component={PasswordExpired} />
            <Route
              path={`${root}/email_verify_confirm/:id([a-f\\d]+)-:token(.+)`}
              component={EmailVerifyConfirm} />
            <Route path={`${root}/privacy`} component={Privacy} />
            <Route path={`${root}/tos`} component={Tos} />
            <Route path={`${root}/gallery`} component={GalleryPage}/>
          </Switch>
        </Layout>
      </ConfigProvider>
    </Router>
  );
}

function AdminRoute({ children, ...rest }) {
  const { user } = useContext(AppContext);

  if (!user || !user.isAdmin) {
    window.location.href = '/';
  }

  return (
    <Route {...rest}>
      {children}
    </Route>
  );
}

function AnonymousRoute({ children, ...rest }) {
  const { isAuthenticated } = useContext(AppContext);
  const location = useLocation();
  const next = useQuery().get('next');

  if (isAuthenticated && !location.pathname.includes('password_expired')) {
    window.location.href = next || '/';
    return null;
  }

  return (
    <Route {...rest}>
      {children}
    </Route>
  );
}

function PrivateRoute({ children, ...rest }) {
  const { isAuthenticated } = useContext(AppContext);
  const location = useLocation();

  return (
    <Route {...rest}>
      { isAuthenticated
        ? children
        : <Redirect to = {{
            pathname: `${root}/login`,
            state: { from: location }
          }} /> }
    </Route>
  );
}

export default Routes;
