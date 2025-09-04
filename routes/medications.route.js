import express from 'express';
import MedicationsController from '../controllers/medications.controller.js';
import verifyToken from '../middlewares/auth.middleware.js';
import permit from '../middlewares/role.middleware.js';

const route = express.Router();

export default function medicationsRoute(db) {
  const controller = new MedicationsController(db);

  // Rutas para medicamentos - solo administrador puede crear, editar y eliminar
  route.post('/', verifyToken, permit('administrator'), (req, res) => controller.createMedication(req, res));
  route.get('/', verifyToken, (req, res) => controller.getAllMedications(req, res)); // Solo medicamentos activos para doctores
  route.get('/admin/all', verifyToken, permit('administrator'), (req, res) => controller.getAllMedicationsForAdmin(req, res)); // Todos los medicamentos para admin
  route.get('/:id', verifyToken, (req, res) => controller.getMedicationById(req, res));
  route.put('/:id', verifyToken, permit('administrator'), (req, res) => controller.updateMedication(req, res));
  route.delete('/:id', verifyToken, permit('administrator'), (req, res) => controller.deleteMedication(req, res));

  return route;
} 