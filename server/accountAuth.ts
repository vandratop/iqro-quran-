import type express from 'express';
import {
  getSharedSessionSecret,
  handleAdminDevLogin,
  handleAdminDevMe,
  handleAdminDevSetup,
  handleAdminDevStatus,
  handleAdminDevUserRole,
  handleAdminDevUsers,
  handleAuthGoogleLogin,
  handleAuthLogin,
  handleAuthMe,
  handleAuthRegister,
  handleAuthResetPassword,
} from '../api/_accountCore.ts';

export type {
  IqroUserRole,
  PublicUserAccount,
  StoredUserAccount,
} from '../api/_accountCore.ts';

export function registerAccountAndAdminRoutes(
  app: express.Express,
  sessionSecret: string = getSharedSessionSecret()
): void {
  app.post('/api/auth/register', (req, res) => {
    void handleAuthRegister(req, res, sessionSecret);
  });

  app.post('/api/auth/login', (req, res) => {
    void handleAuthLogin(req, res, sessionSecret);
  });

  app.post('/api/auth/reset-password', (req, res) => {
    void handleAuthResetPassword(req, res);
  });

  app.post('/api/auth/google-login', (req, res) => {
    void handleAuthGoogleLogin(req, res, sessionSecret);
  });

  app.get('/api/auth/me', (req, res) => {
    handleAuthMe(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/status', (req, res) => {
    handleAdminDevStatus(req, res);
  });

  app.post('/api/admin-dev/setup', (req, res) => {
    void handleAdminDevSetup(req, res, sessionSecret);
  });

  app.post('/api/admin-dev/login', (req, res) => {
    void handleAdminDevLogin(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/me', (req, res) => {
    handleAdminDevMe(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/users', (req, res) => {
    handleAdminDevUsers(req, res, sessionSecret);
  });

  app.patch('/api/admin-dev/users/:id/role', (req, res) => {
    void handleAdminDevUserRole(req, res, String(req.params.id || ''), sessionSecret);
  });
}
