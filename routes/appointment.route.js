import express from 'express';
import AppointmentController from '../controllers/appointment.controller.js';
import verifyToken from '../middlewares/auth.middleware.js';
import permit from '../middlewares/role.middleware.js';

export default function appointmentRoute(db) {
  const route = express.Router();
  const controller = new AppointmentController(db);

  // Rutas generales
  route.post('/', verifyToken, permit('patient'), (req, res) => controller.createAppointment(req, res));
  route.get('/', verifyToken, (req, res) => controller.getAppointments(req, res));
  
  // Rutas específicas por rol
  route.get('/patient', verifyToken, permit('patient'), (req, res) => controller.getPatientAppointments(req, res));
  route.get('/doctor', verifyToken, permit('doctor'), (req, res) => controller.getDoctorAppointments(req, res));
  route.get('/history', verifyToken, permit('patient'), (req, res) => controller.getAppointmentHistory(req, res));
  
  // Rutas para doctores
  route.put('/:id/diagnosis', verifyToken, permit('doctor'), (req, res) => controller.addDiagnosis(req, res));
  route.put('/:id/medicines', verifyToken, permit('doctor'), (req, res) => controller.addMedicines(req, res));
  
  // Rutas para pacientes
  route.put('/:id/cancel', verifyToken, permit('patient'), (req, res) => controller.cancelAppointment(req, res));
  
  // Rutas generales de CRUD
  route.put('/:id', verifyToken, permit('administrator'), (req, res) => controller.updateAppointment(req, res));
  route.delete('/:id', verifyToken, permit('administrator'), (req, res) => controller.deleteAppointment(req, res));

  return route;
}
