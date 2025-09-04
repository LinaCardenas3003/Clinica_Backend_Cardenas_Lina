# Enlaces GitHub
El frontend de mi plataforma se encuentra en el siguiente enlace
https://github.com/LinaCardenas3003/Clinica_Frontend_Cardenas_Lina.git

el reto #1 de Sevicios
https://github.com/LinaCardenas3003/Retos_Express_Cardenas_Lina.git

# Sistema de Gestión de Clínica Médica

Un sistema completo de gestión para clínicas médicas que permite la administración de usuarios, citas médicas, medicamentos y oficinas. Desarrollado con Node.js, Express, MongoDB y React.

## Características Principales

### Administrador
- **Gestión completa de usuarios**: Crear, editar y eliminar administradores, doctores y pacientes
- **Gestión de oficinas**: Administrar oficinas médicas con códigos, nombres y pisos
- **Gestión de medicamentos**: CRUD completo de medicamentos con códigos, nombres y descripciones

### Doctor
- **Gestión de citas**: Ver citas asignadas y actualizar su estado
- **Diagnóstico y recetas**: Proceso integrado de dos pasos:
  1. Agregar diagnóstico clínico y recomendaciones
  2. Prescribir medicamentos con dosis e instrucciones específicas
- **Acceso a medicamentos**: Vista de medicamentos disponibles (solo lectura)

### Paciente
- **Agendamiento de citas**: 
  - Selección por especialidad médica
  - Elección de doctor disponible
  - Selección de fecha y hora
- **Gestión de citas**: Ver citas programadas y cancelar si es necesario
- **Historial médico**: Acceso completo al historial con diagnósticos y recetas

## Tecnologías Utilizadas

### Backend
- **Node.js** - Runtime de JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de datos NoSQL
- **JWT** - Autenticación y autorización
- **Bcrypt** - Encriptación de contraseñas
- **Dotenv** - Gestión de variables de entorno

### Frontend
- **React.js** - Biblioteca de interfaz de usuario
- **Vite** - Herramienta de construcción
- **CSS3** - Estilos personalizados con variables CSS

## Estructura del Proyecto

```
proyecto/
├── clinicaBackend/           # Backend API
│   ├── config/
│   │   └── db.js            # Configuración de base de datos
│   ├── controllers/         # Controladores de lógica de negocio
│   │   ├── appointment.controller.js
│   │   ├── auth.controller.js
│   │   ├── medications.controller.js
│   │   ├── offices.controller.js
│   │   └── user.controller.js
│   ├── dtos/               # Data Transfer Objects
│   │   ├── profile.dto.js
│   │   └── user.create.dto.js
│   ├── middlewares/        # Middlewares de autenticación y validación
│   │   ├── admin.middleware.js
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   └── user.validator.js
│   ├── models/            # Modelos de datos
│   │   ├── appointment.model.js
│   │   ├── offices.model.js
│   │   ├── patients.model.js
│   │   └── user.model.js
│   ├── routes/            # Definición de rutas API
│   │   ├── appointment.route.js
│   │   ├── medications.route.js
│   │   ├── offices.route.js
│   │   └── user.route.js
│   ├── app.js            # Archivo principal del servidor
│   └── package.json      # Dependencias del backend
├── clinicaFrontend/       # Frontend React
│   ├── public/
│   │   └── images/       # Imágenes estáticas
│   ├── src/
│   │   ├── pages/        # Componentes de páginas
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── DoctorDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── PatientDashboard.jsx
│   │   ├── styles/       # Archivos CSS
│   │   │   ├── AdminDashboard.css
│   │   │   ├── DoctorDashboard.css
│   │   │   ├── index.css
│   │   │   ├── Login.css
│   │   │   └── PatientDashboard.css
│   │   ├── App.jsx       # Componente principal
│   │   └── main.jsx      # Punto de entrada
│   ├── package.json      # Dependencias del frontend
│   └── vite.config.js    # Configuración de Vite
└── README.md             # Este archivo
```

## Instalación y Configuración

### Prerrequisitos
- Node.js (versión 16 o superior)
- MongoDB (versión 4.4 o superior)
- npm

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd proyecto
```

### 2. Configurar el Backend

```bash
cd clinicaBackend
npm install
```

Crear archivo `.env` en la carpeta `clinicaBackend`:
```env
PORT=3000
HOSTNAME=localhost
MONGODB_URI=mongodb://localhost:27017/clinica_db
SECRET_JWT_KEY=tu_clave_secreta_jwt_aqui
```

### 3. Configurar el Frontend

```bash
cd ../clinicaFrontend
npm install
```

### 4. Iniciar la aplicación

**Terminal 1 - Backend:**
```bash
cd clinicaBackend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd clinicaFrontend
npm run dev
```

La aplicación estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Credenciales por Defecto

Al iniciar el servidor por primera vez, se crea automáticamente una cuenta de administrador:

- **Email**: admin@clinica.com
- **Contraseña**: Admin123*

## Estructura de la Base de Datos

### Colección `users`
```javascript
{
  _id: ObjectId,
  password: String,           // Hash bcrypt
  role: String,              // "administrator" | "doctor" | "patient"
  email: String,             // Solo para administradores
  person: {                  // Para doctores y pacientes
    firstName: String,
    lastName: String,
    email: String,
    phoneNumber: String,
    bloodType: String,
    address: String,
    identification: String
  },
  doctorData: {              // Solo para doctores
    code: String,
    specialism: String,
    startDate: String,
    active: Boolean,
    office_code: String
  },
  createdAt: Date
}
```

### Colección `appointments`
```javascript
{
  _id: ObjectId,
  patient_id: ObjectId,      // Referencia a users
  doctor_id: ObjectId,       // Referencia a users
  office_id: ObjectId,       // Referencia a offices
  apointment_date: Date,
  time_slot: String,
  status: String,            // "scheduled" | "completed" | "cancelled"
  diagnosis: {               // Solo si está completada
    clinical: String,
    recommendations: String
  },
  medicines: [{              // Medicamentos prescritos
    medicationId: ObjectId,
    name: String,
    dosage: String,
    note: String
  }],
  createdAt: Date
}
```

### Colección `medications`
```javascript
{
  _id: ObjectId,
  code: String,              // Código único
  name: String,              // Nombre del medicamento
  description: String,       // Descripción
  active: Boolean,           // Estado activo/inactivo
  createdAt: Date
}
```

### Colección `offices`
```javascript
{
  _id: ObjectId,
  code: String,              // Código único
  name: String,              // Nombre de la oficina
  floor: String,             // Piso
  createdAt: Date
}
```

## API Endpoints

### Autenticación
- `POST /user/login` - Iniciar sesión
- `POST /user/register` - Registrar usuario (solo admin)

### Usuarios
- `GET /user` - Obtener todos los usuarios (solo admin)
- `GET /user/role/:role` - Obtener usuarios por rol
- `PUT /user/:id` - Actualizar usuario (solo admin)
- `DELETE /user/:id` - Eliminar usuario (solo admin)

### Doctores
- `GET /doctors/specialties` - Obtener especialidades disponibles
- `GET /doctors/with-office` - Obtener doctores con información de oficina

### Citas
- `POST /appointment` - Crear cita (solo pacientes)
- `GET /appointment` - Obtener citas (según rol)
- `GET /appointment/patient` - Citas del paciente
- `GET /appointment/doctor` - Citas del doctor
- `GET /appointment/history` - Historial médico del paciente
- `PUT /appointment/:id/diagnosis` - Agregar diagnóstico (solo doctores)
- `PUT /appointment/:id/medicines` - Agregar medicamentos (solo doctores)
- `PUT /appointment/:id/cancel` - Cancelar cita (solo pacientes)

### Medicamentos
- `POST /medications` - Crear medicamento (solo admin)
- `GET /medications` - Obtener medicamentos activos
- `GET /medications/admin/all` - Obtener todos los medicamentos (solo admin)
- `GET /medications/:id` - Obtener medicamento por ID
- `PUT /medications/:id` - Actualizar medicamento (solo admin)
- `DELETE /medications/:id` - Eliminar medicamento (solo admin)

### Oficinas
- `POST /offices` - Crear oficina (solo admin)
- `GET /offices` - Obtener oficinas
- `PUT /offices/:id` - Actualizar oficina (solo admin)
- `DELETE /offices/:id` - Eliminar oficina (solo admin)
