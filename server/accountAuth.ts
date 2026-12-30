import type express from 'express';
import {
  getSharedSessionSecret,
  handleAdminDevBackup,
  handleAdminDevCreateUser,
  handleAdminDevDeleteUser,
  handleAdminDevGuruNgajiRecords,
  handleAdminDevLogin,
  handleAdminDevMe,
  handleAdminDevRelationships,
  handleAdminDevSetup,
  handleAdminDevStatus,
  handleAdminDevUpdateUser,
  handleAdminDevUserRole,
  handleAdminDevUsers,
  handleAuthActiveTeachers,
  handleAuthGoogleLogin,
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthRegister,
  handleAuthResetPassword,
  handleAuthSharedLinks,
  handleAuthSyncProfile,
} from '../api/_accountCore.js';

export type {
  IqroUserRole,
  IqroUserStatus,
  PublicUserAccount,
  StoredUserAccount,
  TeacherStudentRelationship,
} from '../api/_accountCore.js';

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

  app.post('/api/auth/logout', (req, res) => {
    handleAuthLogout(req, res, sessionSecret);
  });

  app.get('/api/auth/me', (req, res) => {
    void handleAuthMe(req, res, sessionSecret);
  });

  app.post('/api/auth/sync-profile', (req, res) => {
    void handleAuthSyncProfile(req, res, sessionSecret);
  });

  app.all('/api/auth/shared-links', (req, res) => {
    void handleAuthSharedLinks(req, res, sessionSecret);
  });

  app.get('/api/auth/active-teachers', (req, res) => {
    void handleAuthActiveTeachers(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/status', (req, res) => {
    handleAdminDevStatus(req, res);
  });

  app.post('/api/admin-dev/setup', (req, res) => {
    void handleAdminDevSetup(req, res);
  });

  app.post('/api/admin-dev/login', (req, res) => {
    void handleAdminDevLogin(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/me', (req, res) => {
    handleAdminDevMe(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/users', (req, res) => {
    void handleAdminDevUsers(req, res, sessionSecret);
  });

  app.post('/api/admin-dev/users', (req, res) => {
    void handleAdminDevCreateUser(req, res, sessionSecret);
  });

  app.patch('/api/admin-dev/users/:id', (req, res) => {
    void handleAdminDevUpdateUser(req, res, String(req.params.id || ''), sessionSecret);
  });

  app.delete('/api/admin-dev/users/:id', (req, res) => {
    void handleAdminDevDeleteUser(req, res, String(req.params.id || ''), sessionSecret);
  });

  app.patch('/api/admin-dev/users/:id/role', (req, res) => {
    void handleAdminDevUserRole(req, res, String(req.params.id || ''), sessionSecret);
  });

  app.get('/api/admin-dev/relationships', (req, res) => {
    void handleAdminDevRelationships(req, res, undefined, sessionSecret);
  });

  app.post('/api/admin-dev/relationships', (req, res) => {
    void handleAdminDevRelationships(req, res, undefined, sessionSecret);
  });

  app.delete('/api/admin-dev/relationships/:id', (req, res) => {
    void handleAdminDevRelationships(
      req,
      res,
      String(req.params.id || ''),
      sessionSecret
    );
  });

  app.get('/api/admin-dev/guru-ngaji', (req, res) => {
    void handleAdminDevGuruNgajiRecords(req, res, sessionSecret);
  });

  app.get('/api/admin-dev/backup', (req, res) => {
    void handleAdminDevBackup(req, res, sessionSecret);
  });
}
