const config = require('../config/config')

const jwt = require('jsonwebtoken');

const createToken = (userId, email, role) => {
  return jwt.sign({ id: userId, email: email, role: role }, config.SECRET, { expiresIn: '8h' });
}

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, config.SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = decoded;
    next();
  });
}

module.exports = { createToken, verifyToken };