import { ObjectId } from 'mongodb';

export default class MedicationsController {
  constructor(db) {
    this.db = db;
  }

  async createMedication(req, res) {
    try {
      const {
        code,
        name,
        description,
        active = true
      } = req.body;

      // Verificar si el código ya existe
      const existingCode = await this.db.collection('medications').findOne({ code });
      if (existingCode) {
        return res.status(400).json({ message: "El código ya está registrado" });
      }

      // Verificar si el nombre ya existe
      const existingName = await this.db.collection('medications').findOne({ name });
      if (existingName) {
        return res.status(400).json({ message: "El nombre ya está registrado" });
      }

      const newMedication = {
        code,
        name,
        description,
        active,
        createdAt: new Date()
      };

      const result = await this.db.collection('medications').insertOne(newMedication);

      res.status(201).json({
        message: "Medicamento creado exitosamente",
        medicationId: result.insertedId
      });
    } catch (error) {
      console.error("Error creando medicamento:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getAllMedications(req, res) {
    try {
      const medications = await this.db.collection('medications')
        .find({ active: true }) // Solo medicamentos activos
        .sort({ name: 1 })
        .toArray();
      res.json(medications);
    } catch (error) {
      console.error("Error obteniendo medicamentos:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getAllMedicationsForAdmin(req, res) {
    try {
      const medications = await this.db.collection('medications')
        .find({})
        .sort({ name: 1 })
        .toArray();
      res.json(medications);
    } catch (error) {
      console.error("Error obteniendo medicamentos:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getMedicationById(req, res) {
    try {
      const medication = await this.db.collection('medications').findOne({
        _id: ObjectId.createFromHexString(req.params.id)
      });

      if (!medication) {
        return res.status(404).json({ message: "Medicamento no encontrado" });
      }

      res.json(medication);
    } catch (error) {
      console.error("Error obteniendo medicamento:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async updateMedication(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Exclude _id from update data to prevent MongoDB immutable field error
      const { _id, ...filteredUpdateData } = updateData;

      const result = await this.db.collection('medications').updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { $set: filteredUpdateData }
      );

      if (result.matchedCount > 0) {
        res.json({ message: 'Medicamento actualizado exitosamente' });
      } else {
        res.status(404).json({ message: 'Medicamento no encontrado' });
      }
    } catch (error) {
      console.error("Error actualizando medicamento:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async deleteMedication(req, res) {
    try {
      const result = await this.db.collection('medications').deleteOne({
        _id: ObjectId.createFromHexString(req.params.id)
      });

      if (result.deletedCount > 0) {
        res.json({ message: 'Medicamento eliminado exitosamente' });
      } else {
        res.status(404).json({ message: 'Medicamento no encontrado' });
      }
    } catch (error) {
      console.error('Error eliminando medicamento:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }
} 