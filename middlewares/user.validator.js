import { body } from 'express-validator';

export const createUserValidator = [
    body('role').exists().withMessage('El rol es obligatorio'),
    body('password').isStrongPassword().exists().withMessage('El password es obligatorio y debe ser uno fuerte.'),
    body().custom((value, { req }) => {
        if (req.body.role === 'administrator') {
            if (!req.body.username) {
                throw new Error('El username es obligatorio para administrador');
            }
        } else {
            if (!req.body.person) {
                throw new Error('Los datos personales son obligatorios');
            }
            if (!req.body.person.firstName || req.body.person.firstName.length < 2) {
                throw new Error('El nombre debe existir con mínimo 2 caracteres.');
            }
            if (!req.body.person.lastName || req.body.person.lastName.length < 2) {
                throw new Error('El apellido debe existir con mínimo 2 caracteres.');
            }
            if (!req.body.person.email || !req.body.person.email.includes('@')) {
                throw new Error('El email es obligatorio y debe ser válido');
            }
            if (!req.body.person.phoneNumber) {
                throw new Error('El número telefónico es obligatorio');
            }
        }
        return true;
    })
];

export const updateUserValidator = createUserValidator.filter((val, ind) => ind <= 2);

export const loginValidator = [
    body().custom((value, { req }) => {
        if (!req.body.username && !req.body.email) {
            throw new Error('Debe enviar username o email');
        }
        if (req.body.username && req.body.email) {
            throw new Error('Enviar solo username o email, no ambos');
        }
        if (req.body.email && !req.body.email.includes('@')) {
            throw new Error('El email debe ser válido');
        }
        return true;
    }),
    body('password').exists().withMessage('Debe enviar la contraseña')
];
