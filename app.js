import express from 'express';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import userRoute, { doctorsRoute } from './routes/user.route.js';
import appointmentRoute from './routes/appointment.route.js';
import officesRoute from './routes/offices.route.js';
import medicationsRoute from './routes/medications.route.js';

const app = express();

app.use(express.json());

// Conectar a la base de datos
const db = await connectDB();

const createDefaultAdmin = async () => {
  try {
    const adminEmail = 'admin@clinica.com';
    const adminExists = await db.collection('users').findOne({ email: adminEmail });

    if (!adminExists) {
      const hashedPassword = bcrypt.hashSync('Admin123*', 10);
      const adminUser = {
        email: adminEmail,
        password: hashedPassword,
        role: 'administrator',
        createdAt: new Date()
      };

      await db.collection('users').insertOne(adminUser);
      console.log('Cuenta de administrador predeterminada creada:', adminEmail);
    } else {
      console.log('Cuenta de administrador ya existe:', adminEmail);
    }
  } catch (error) {
    console.error('Error al crear cuenta de administrador:', error);
  }
};

await createDefaultAdmin();

app.use('/user', userRoute(db));
app.use('/doctors', doctorsRoute(db));
app.use('/appointment', appointmentRoute(db));
app.use('/offices', officesRoute(db));
app.use('/medications', medicationsRoute(db));

app.get('/test', (req, res) => {
  res.json({ message: 'Server is working' });
});

const port = process.env.PORT || 3000;
const hostname = process.env.HOSTNAME || 'localhost';

app.listen(port, () => {
  console.log(`I'm Alive Wiiiiiiiiiiiii Running on ${hostname.replace('http://', '')}:${port}`);
});
