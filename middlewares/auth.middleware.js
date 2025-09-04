import jwt from 'jsonwebtoken';

const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');

  if (!authHeader) return res.status(401).json({ message: 'Acceso denegado.' });

  // Remove 'Bearer ' prefix if present
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  try {
    const verified = jwt.verify(token, process.env.SECRET_JWT_KEY);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Token Inválido' });
  }
};

export default verifyToken;
