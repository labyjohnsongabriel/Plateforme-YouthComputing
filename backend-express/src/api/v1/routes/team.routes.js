// src/api/v1/routes/team.routes.js
import express from 'express';
const router = express.Router();
import * as teamController from '../controllers/team.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  createTeamMemberValidator,
  updateTeamMemberValidator,
  teamMemberIdValidator,
} from '../validators/team.validator.js';

// Public routes
router.get('/', teamController.getTeamMembers);
router.get('/active', teamController.getActiveTeamMembers);
router.get('/departments', teamController.getDepartments);
router.get('/department/:department', teamController.getTeamByDepartment);
router.get('/:id', teamMemberIdValidator, validate, teamController.getTeamMemberById);

// Protected routes
router.use(authenticate);
router.use(requireAdmin);

router.post('/', createTeamMemberValidator, validate, teamController.createTeamMember);
router.put('/:id', updateTeamMemberValidator, validate, teamController.updateTeamMember);
router.delete('/:id', teamMemberIdValidator, validate, teamController.deleteTeamMember);
router.post('/reorder', teamController.reorderTeamMembers);

export default router;