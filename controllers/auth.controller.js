import { getDB } from "../config/db.js";
import { userCollection } from "../models/user.model.js";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function login(req, res) {
  const { email, password } = req.body;

  try {
    const db = getDB();
    // Buscar usuario por email
    const query = { $or: [{ email: email }, { "person.email": email }] };

    const user = await db.collection(userCollection).findOne(query);

    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // Verificar contraseña (asumiendo que está hasheada con bcrypt)
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // Crear token JWT
    const token = jwt.sign(
      { 
        sub: user._id.toString(),
        email: user.email || user.person?.email,
        role: user.role 
      },
      process.env.SECRET_JWT_KEY,
      { expiresIn: '24h' }
    );

    const userResponse = {
      id: user._id,
      email: user.email || user.person?.email,
      role: user.role,
      person: user.person,
      doctorData: user.doctorData
    };

    res.json({ 
      message: "Ingreso exitoso", 
      user: userResponse,
      token: token
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
}

export async function register(req, res) {
  const { password, role, person, doctorData } = req.body;

  try {
    const db = getDB();
    // Verificar si el email ya existe
    const existingEmail = await db.collection(userCollection).findOne({ 
      "person.email": person.email 
    });
    if (existingEmail) {
      return res.status(400).json({ message: "El correo electrónico ya está registrado" });
    }

    // Verificar si la identificación ya existe
    const existingIdentification = await db.collection(userCollection).findOne({ 
      "person.identification": person.identification 
    });
    if (existingIdentification) {
      return res.status(400).json({ message: "La identificación ya está registrada" });
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      password: hashedPassword,
      role,
      person,
      doctorData: role === 'doctor' ? doctorData : undefined,
      createdAt: new Date()
    };

    const result = await db.collection(userCollection).insertOne(newUser);
    
    res.status(201).json({ 
      message: "Usuario creado exitosamente", 
      userId: result.insertedId 
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
}

export async function getUsersByRole(req, res) {
  const { role } = req.params;

  try {
    const db = getDB();
    const users = await db.collection(userCollection)
      .find({ role })
      .project({ password: 0 })
      .toArray();

    res.json(users);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
}
