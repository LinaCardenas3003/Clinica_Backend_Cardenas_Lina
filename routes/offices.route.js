import express from 'express';
import OfficesController from '../controllers/offices.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import adminMiddleware from '../middlewares/admin.middleware.js';

export default function officesRoute(db) {
  const router = express.Router();
  const controller = new OfficesController(db);

  // Todas las rutas requieren autenticación
  router.use(authMiddleware);

  // Solo administradores pueden gestionar oficinas
  router.use(adminMiddleware);

  router.post('/', (req, res) => controller.createOffice(req, res));
  router.get('/', (req, res) => controller.getAllOffices(req, res));
  router.get('/:id', (req, res) => controller.getOfficeById(req, res));
  router.put('/:id', (req, res) => controller.updateOffice(req, res));
  router.delete('/:id', (req, res) => controller.deleteOffice(req, res));

  return router;
}
