import express from 'express';
import UserController from '../controllers/user.controller.js';
import { createUserValidator, loginValidator } from '../middlewares/user.validator.js';
import verifyToken from '../middlewares/auth.middleware.js';
import permit from '../middlewares/role.middleware.js';

export default function userRoute(db) {
  const route = express.Router();
  const controller = new UserController(db);

  route.post('/register', createUserValidator, (req, res) => controller.register(req, res));
  route.post('/login', loginValidator, (req, res) => controller.login(req, res));
  route.get('/', verifyToken, permit('administrator'), (req, res) => controller.getUsers(req, res));
  route.get('/role/:role', verifyToken, permit('administrator', 'doctor'), (req, res) => controller.getUsersByRole(req, res));
  route.put('/:id', verifyToken, permit('administrator'), (req, res) => controller.updateUser(req, res));
  route.delete('/:id', verifyToken, permit('administrator'), (req, res) => controller.deleteUser(req, res));

  return route;
}

// Create a separate route for doctors functionality
export function doctorsRoute(db) {
  const route = express.Router();
  const controller = new UserController(db);

  route.get('/specialties', verifyToken, (req, res) => controller.getDoctorSpecialties(req, res));
  route.get('/with-office', verifyToken, (req, res) => controller.getDoctorsWithOffice(req, res));

  return route;
}