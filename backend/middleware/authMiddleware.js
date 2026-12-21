import jwt from 'jsonwebtoken';

export const getJwtSecret = () => process.env.JWT_SECRET || 'jewelzip_dev_secret_key';

export const signToken = (user) =>
  jwt.sign(
    { id: String(user._id || user.id), email: user.email, name: user.name },
    getJwtSecret(),
    { expiresIn: '7d' }
  );

export function protect(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please login to continue.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please login again.' });
  }
}

export function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.slice(7).trim(), getJwtSecret());
    } catch {
      req.user = null;
    }
  }
  next();
}
