import { ObjectId } from 'mongodb';
import { officesCollection } from '../models/offices.model.js';

export default class OfficesController {
  constructor(db) {
    this.db = db;
  }

  async createOffice(req, res) {
    try {
      const { code, name, floor, active = true } = req.body;

      // Verificar si el código ya existe
      const existingCode = await this.db.collection(officesCollection).findOne({ code });
      if (existingCode) {
        return res.status(400).json({ message: "El código de oficina ya está registrado" });
      }

      const newOffice = {
        code,
        name,
        floor,
        active,
        createdAt: new Date()
      };

      const result = await this.db.collection(officesCollection).insertOne(newOffice);

      res.status(201).json({
        message: "Oficina creada exitosamente",
        officeId: result.insertedId
      });
    } catch (error) {
      console.error("Error creando oficina:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getAllOffices(req, res) {
    try {
      const offices = await this.db.collection(officesCollection).find({}).toArray();
      res.json(offices);
    } catch (error) {
      console.error("Error obteniendo oficinas:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getOfficeById(req, res) {
    try {
      const office = await this.db.collection(officesCollection).findOne({
        _id: ObjectId.createFromHexString(req.params.id)
      });

      if (!office) {
        return res.status(404).json({ message: "Oficina no encontrada" });
      }

      res.json(office);
    } catch (error) {
      console.error("Error obteniendo oficina:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async updateOffice(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Exclude _id from update data to prevent MongoDB immutable field error
      const { _id, ...filteredUpdateData } = updateData;

      const result = await this.db.collection(officesCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { $set: filteredUpdateData }
      );

      if (result.matchedCount > 0) {
        res.json({ message: 'Oficina actualizada exitosamente' });
      } else {
        res.status(404).json({ message: 'Oficina no encontrada' });
      }
    } catch (error) {
      console.error("Error actualizando oficina:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async deleteOffice(req, res) {
    try {
      const result = await this.db.collection(officesCollection).deleteOne({
        _id: ObjectId.createFromHexString(req.params.id)
      });

      if (result.deletedCount > 0) {
        res.json({ message: 'Oficina eliminada exitosamente' });
      } else {
        res.status(404).json({ message: 'Oficina no encontrada' });
      }
    } catch (error) {
      console.error('Error eliminando oficina:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }
}
