import { appointmentCollection } from '../models/appointment.model.js';
import { ObjectId } from 'mongodb';

export default class AppointmentController {
  constructor(db) {
    this.db = db;
  }

  async createAppointment(req, res) {
    try {
      const { date, doctorId, timeSlot } = req.body;

      // Get patient ID from JWT token
      const patientId = req.user.sub;

      // Find doctor in users collection with role "doctor"
      const doctor = await this.db.collection('users').findOne({ 
        _id: ObjectId.createFromHexString(doctorId),
        role: 'doctor'
      });
      
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor no encontrado' });
      }

      const officeCode = doctor.doctorData?.office_code;
      if (!officeCode) {
        return res.status(400).json({ message: 'El doctor no tiene oficina asignada' });
      }

      const office = await this.db.collection('offices').findOne({ code: officeCode });
      if (!office) {
        return res.status(404).json({ message: 'Oficina no encontrada' });
      }

      // Create appointment date combining date and time
      const appointmentDate = new Date(`${date}T${timeSlot}`);

      // Check if there's already an appointment at the same time with the same doctor
      const existingAppointment = await this.db.collection(appointmentCollection).findOne({
        doctor_id: doctorId,
        apointment_date: appointmentDate,
        status: { $in: ['scheduled', 'completed'] }
      });

      if (existingAppointment) {
        return res.status(400).json({ message: 'Ya existe una cita programada para este doctor en esta fecha y hora' });
      }

      const appointment = {
        apointment_date: appointmentDate,
        patient_id: patientId,
        doctor_id: doctorId,
        office_id: office._id.toString(),
        diagnosis: null,
        medicines: [],
        status: 'scheduled',
        createdAt: new Date()
      };

      const result = await this.db.collection(appointmentCollection).insertOne(appointment);
      res.status(201).json({ message: 'Cita creada exitosamente', appointmentId: result.insertedId });
    } catch (error) {
      console.error('Error creando cita:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async getAppointments(req, res) {
    try {
      const { userId, role } = req.query;
      let query = {};
      if (role === 'patient') {
        query.patient_id = userId;
      } else if (role === 'doctor') {
        query.doctor_id = userId;
      }
      const appointments = await this.db.collection(appointmentCollection).find(query).toArray();

      // Enrich appointments with doctor and office information
      const enrichedAppointments = await Promise.all(
        appointments.map(async (appointment) => {
          // Get doctor info from users collection
          const doctor = await this.db.collection('users').findOne(
            { _id: ObjectId.createFromHexString(appointment.doctor_id) }
          );

          // Get office info
          const office = await this.db.collection('offices').findOne(
            { _id: ObjectId.createFromHexString(appointment.office_id) }
          );

          return {
            ...appointment,
            doctor: doctor ? {
              firstName: doctor.person.firstName,
              lastName: doctor.person.lastName,
              specialism: doctor.doctorData.specialism
            } : null,
            office: office ? {
              name: office.name,
              floor: office.floor
            } : null
          };
        })
      );

      res.json(enrichedAppointments);
    } catch (error) {
      console.error('Error obteniendo citas:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async getPatientAppointments(req, res) {
    try {
      const patientId = req.user.sub;
      const appointments = await this.db.collection(appointmentCollection)
        .find({ patient_id: patientId })
        .sort({ apointment_date: 1 })
        .toArray();

      // Enrich appointments with doctor and office information
      const enrichedAppointments = await Promise.all(
        appointments.map(async (appointment) => {
          // Get doctor info from users collection
          const doctor = await this.db.collection('users').findOne(
            { _id: ObjectId.createFromHexString(appointment.doctor_id) }
          );

          // Get office info
          const office = await this.db.collection('offices').findOne(
            { _id: ObjectId.createFromHexString(appointment.office_id) }
          );

          return {
            ...appointment,
            doctor: doctor ? {
              firstName: doctor.person.firstName,
              lastName: doctor.person.lastName,
              specialism: doctor.doctorData.specialism
            } : null,
            office: office ? {
              name: office.name,
              floor: office.floor
            } : null
          };
        })
      );

      res.json(enrichedAppointments);
    } catch (error) {
      console.error('Error obteniendo citas del paciente:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async getDoctorAppointments(req, res) {
    try {
      const doctorId = req.user.sub;
      const appointments = await this.db.collection(appointmentCollection)
        .find({ doctor_id: doctorId })
        .sort({ apointment_date: 1 })
        .toArray();

      // Enrich appointments with patient and office information
      const enrichedAppointments = await Promise.all(
        appointments.map(async (appointment) => {
          // Get patient info from users collection
          const patient = await this.db.collection('users').findOne(
            { _id: ObjectId.createFromHexString(appointment.patient_id) }
          );

          // Get office info
          const office = await this.db.collection('offices').findOne(
            { _id: ObjectId.createFromHexString(appointment.office_id) }
          );

          return {
            ...appointment,
            patient: patient ? {
              firstName: patient.person.firstName,
              lastName: patient.person.lastName,
              email: patient.person.email,
              phone: patient.person.phoneNumber
            } : null,
            office: office ? {
              name: office.name,
              floor: office.floor
            } : null
          };
        })
      );

      res.json(enrichedAppointments);
    } catch (error) {
      console.error('Error obteniendo citas del doctor:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async updateAppointment(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const result = await this.db.collection(appointmentCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { $set: updates }
      );
      if (result.modifiedCount > 0) {
        res.json({ message: 'Cita actualizada' });
      } else {
        res.status(404).json({ message: 'Cita no encontrada' });
      }
    } catch (error) {
      console.error('Error actualizando cita:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async deleteAppointment(req, res) {
    try {
      const { id } = req.params;
      const result = await this.db.collection(appointmentCollection).deleteOne({ _id: ObjectId.createFromHexString(id) });
      if (result.deletedCount > 0) {
        res.json({ message: 'Cita eliminada' });
      } else {
        res.status(404).json({ message: 'Cita no encontrada' });
      }
    } catch (error) {
      console.error('Error eliminando cita:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async addDiagnosis(req, res) {
    try {
      const { id } = req.params;
      const { clinical, recommendations } = req.body;
      const doctorId = req.user.sub;

      // Verificar que la cita pertenece al doctor
      const appointment = await this.db.collection(appointmentCollection).findOne({
        _id: ObjectId.createFromHexString(id),
        doctor_id: doctorId
      });

      if (!appointment) {
        return res.status(404).json({ message: 'Cita no encontrada o no autorizada' });
      }

      const result = await this.db.collection(appointmentCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { 
          $set: { 
            diagnosis: { clinical, recommendations },
            status: 'completed',
            completedAt: new Date()
          } 
        }
      );

      if (result.modifiedCount > 0) {
        res.json({ message: 'Diagnóstico agregado exitosamente' });
      } else {
        res.status(404).json({ message: 'Cita no encontrada' });
      }
    } catch (error) {
      console.error('Error agregando diagnóstico:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async addMedicines(req, res) {
    try {
      const { id } = req.params;
      const { medicines } = req.body;
      const doctorId = req.user.sub;

      console.log("addMedicines - ID recibido:", id);
      console.log("addMedicines - Doctor ID:", doctorId);
      console.log("addMedicines - Medicamentos:", medicines);

      // Verificar que la cita pertenece al doctor
      const appointment = await this.db.collection(appointmentCollection).findOne({
        _id: ObjectId.createFromHexString(id),
        doctor_id: doctorId
      });

      console.log("addMedicines - Cita encontrada:", appointment ? "Sí" : "No");

      if (!appointment) {
        return res.status(404).json({ message: 'Cita no encontrada o no autorizada' });
      }

      const result = await this.db.collection(appointmentCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { $set: { medicines } }
      );

      console.log("addMedicines - Resultado update:", result);

      if (result.matchedCount > 0) {
        res.json({ message: 'Medicamentos agregados exitosamente' });
      } else {
        res.status(404).json({ message: 'Cita no encontrada' });
      }
    } catch (error) {
      console.error('Error agregando medicamentos:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async cancelAppointment(req, res) {
    try {
      const { id } = req.params;
      const patientId = req.user.sub;

      // Verificar que la cita pertenece al paciente
      const appointment = await this.db.collection(appointmentCollection).findOne({
        _id: ObjectId.createFromHexString(id),
        patient_id: patientId
      });

      if (!appointment) {
        return res.status(404).json({ message: 'Cita no encontrada o no autorizada' });
      }

      // Verificar que la cita no esté completada
      if (appointment.status === 'completed') {
        return res.status(400).json({ message: 'No se puede cancelar una cita completada' });
      }

      const result = await this.db.collection(appointmentCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { 
          $set: { 
            status: 'cancelled',
            cancelledAt: new Date()
          } 
        }
      );

      if (result.modifiedCount > 0) {
        res.json({ message: 'Cita cancelada exitosamente' });
      } else {
        res.status(404).json({ message: 'Cita no encontrada' });
      }
    } catch (error) {
      console.error('Error cancelando cita:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async getAppointmentHistory(req, res) {
    try {
      const patientId = req.user.sub;
      const appointments = await this.db.collection(appointmentCollection)
        .find({ 
          patient_id: patientId,
          status: 'completed'
        })
        .sort({ apointment_date: -1 })
        .toArray();

      // Enrich appointments with doctor and office information
      const enrichedAppointments = await Promise.all(
        appointments.map(async (appointment) => {
          const doctor = await this.db.collection('users').findOne(
            { _id: ObjectId.createFromHexString(appointment.doctor_id) }
          );

          const office = await this.db.collection('offices').findOne(
            { _id: ObjectId.createFromHexString(appointment.office_id) }
          );

          return {
            ...appointment,
            doctor: doctor ? {
              firstName: doctor.person.firstName,
              lastName: doctor.person.lastName,
              specialism: doctor.doctorData.specialism
            } : null,
            office: office ? {
              name: office.name,
              floor: office.floor
            } : null
          };
        })
      );

      res.json(enrichedAppointments);
    } catch (error) {
      console.error('Error obteniendo historial de citas:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }
}
