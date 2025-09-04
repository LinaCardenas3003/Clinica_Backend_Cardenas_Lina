import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { userCollection } from '../models/user.model.js';
import UserCreateDto from '../dtos/user.create.dto.js';
import ProfileDto from '../dtos/profile.dto.js';

export default class UserController {
  constructor(db) {
    this.db = db;
  }

  async register(req, res) {
    try {
      const { password, role, person, doctorData } = req.body;

      // Verificar si el email ya existe
      const existingEmail = await this.db.collection(userCollection).findOne({
        $or: [{ email: person?.email }, { "person.email": person?.email }]
      });
      if (existingEmail) {
        return res.status(400).json({ message: "El correo electrónico ya está registrado" });
      }

      // Verificar si la identificación ya existe (para no admin)
      if (role !== 'administrator' && person?.identification) {
        const existingIdentification = await this.db.collection(userCollection).findOne({
          "person.identification": person.identification
        });
        if (existingIdentification) {
          return res.status(400).json({ message: "La identificación ya está registrada" });
        }
      }

      const hashedPassword = bcrypt.hashSync(password, 10);

      let newUser;
      if (role === 'administrator') {
        newUser = {
          email: person?.email,
          password: hashedPassword,
          role,
          createdAt: new Date()
        };
      } else {
        newUser = {
          password: hashedPassword,
          role,
          person,
          doctorData: role === 'doctor' ? doctorData : undefined,
          createdAt: new Date()
        };
      }

      const result = await this.db.collection(userCollection).insertOne(newUser);

      res.status(201).json({
        message: "Usuario creado exitosamente",
        userId: result.insertedId
      });
    } catch (error) {
      console.error("Error en registro:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Buscar usuario por email
      const query = { $or: [{ email: email }, { "person.email": email }] };
      const user = await this.db.collection(userCollection).findOne(query);

      if (!user) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }

      if (!bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }

      const token = jwt.sign({ sub: user._id, email: user.email || user.person?.email, role: user.role }, process.env.SECRET_JWT_KEY);

      res.json({
        token,
        user: new ProfileDto(user)
      });
    } catch (error) {
      console.error("Error en login:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getUsers(req, res) {
    try {
      const users = await this.db.collection(userCollection).find({}).toArray();
      const usersMap = users.map(user => new ProfileDto(user));
      res.json(usersMap);
    } catch (error) {
      console.error("Error obteniendo usuarios:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async deleteUser(req, res) {
    try {
      const result = await this.db.collection(userCollection).deleteOne({ _id: ObjectId.createFromHexString(req.params.id) });
      if (result.deletedCount > 0) {
        res.json({ message: 'Usuario eliminado' });
      } else {
        res.status(404).json({ message: 'Usuario no encontrado' });
      }
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  }

  async getUsersByRole(req, res) {
    try {
      const { role } = req.params;
      const users = await this.db.collection(userCollection)
        .find({ role })
        .project({ password: 0 })
        .toArray();
      res.json(users);
    } catch (error) {
      console.error("Error obteniendo usuarios por rol:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Handle password hashing if provided
      if (updateData.password) {
        updateData.password = bcrypt.hashSync(updateData.password, 10);
      }

      // Handle confirmPassword - remove it as it's not needed in DB
      if (updateData.confirmPassword) {
        delete updateData.confirmPassword;
      }

      // Exclude _id from update data to prevent MongoDB immutable field error
      const { _id, ...filteredUpdateData } = updateData;

      // If we have person fields in flat structure, convert to nested person object
      const personFields = ['first_name', 'last_name', 'email', 'phone_number', 'blood_type', 'address', 'identification'];
      const hasPersonFields = personFields.some(field => filteredUpdateData.hasOwnProperty(field));

      if (hasPersonFields) {
        const person = {};
        personFields.forEach(field => {
          if (filteredUpdateData[field] !== undefined) {
            // Convert snake_case to camelCase for backend
            const camelCaseField = field.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
            person[camelCaseField] = filteredUpdateData[field];
            delete filteredUpdateData[field];
          }
        });
        filteredUpdateData.person = person;
      }

      // Handle doctor-specific fields
      const doctorFieldMapping = {
        'code': 'code',
        'specialism': 'specialism',
        'start_date': 'startDate',
        'active': 'active',
        'office_code': 'office_code'
      };
      const doctorFields = Object.keys(doctorFieldMapping);
      const hasDoctorFields = doctorFields.some(field => filteredUpdateData.hasOwnProperty(field));

      if (hasDoctorFields) {
        const doctorData = {};
        doctorFields.forEach(field => {
          if (filteredUpdateData[field] !== undefined) {
            doctorData[doctorFieldMapping[field]] = filteredUpdateData[field];
            delete filteredUpdateData[field];
          }
        });
        filteredUpdateData.doctorData = doctorData;
      }

      const result = await this.db.collection(userCollection).updateOne(
        { _id: ObjectId.createFromHexString(id) },
        { $set: filteredUpdateData }
      );

      if (result.matchedCount > 0) {
        res.json({ message: 'Usuario actualizado exitosamente' });
      } else {
        res.status(404).json({ message: 'Usuario no encontrado' });
      }
    } catch (error) {
      console.error("Error actualizando usuario:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getDoctorSpecialties(req, res) {
    try {
      const doctors = await this.db.collection(userCollection)
        .find({ role: 'doctor', 'doctorData.active': true })
        .project({ 'doctorData.specialism': 1 })
        .toArray();
      
      const specialties = [...new Set(doctors.map(doctor => doctor.doctorData?.specialism).filter(Boolean))];
      res.json(specialties);
    } catch (error) {
      console.error("Error obteniendo especialidades:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }

  async getDoctorsWithOffice(req, res) {
    try {
      const doctors = await this.db.collection(userCollection)
        .find({ role: 'doctor', 'doctorData.active': true })
        .toArray();

      // Get offices data
      const offices = await this.db.collection('offices').find({}).toArray();
      const officesMap = new Map(offices.map(office => [office.code, office]));

      const doctorsWithOffice = doctors.map(doctor => ({
        _id: doctor._id,
        first_name: doctor.person?.firstName,
        last_name: doctor.person?.lastName,
        specialism: doctor.doctorData?.specialism,
        office: officesMap.get(doctor.doctorData?.office_code) || null
      }));

      res.json(doctorsWithOffice);
    } catch (error) {
      console.error("Error obteniendo doctores con oficina:", error);
      res.status(500).json({ message: "Error del servidor" });
    }
  }
}
