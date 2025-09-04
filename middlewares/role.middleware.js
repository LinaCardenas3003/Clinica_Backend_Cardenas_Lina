export default function permit(...allowedRoles) {
  return (req, res, next) => {
    const user = req.user; // Assuming user is attached to req by auth middleware
    if (user && allowedRoles.includes(user.role)) {
      next();
    } else {
      res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }
  };
}
