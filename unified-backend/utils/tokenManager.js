import jwt from 'jsonwebtoken';

const activeTokens = new Set();

export const addToken = (token) => {
  activeTokens.add(token);
};

export const removeToken = (token) => {
  activeTokens.delete(token);
};

export const hasToken = (token) => {
  return activeTokens.has(token);
};

export const clearTokens = () => {
  activeTokens.clear();
};

export const generateAccessToken = (user) => {
  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.TOKEN_EXPIRY || '24h' }
  );
  addToken(token);
  return token;
};

export const generateRefreshToken = (user) => {
  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  addToken(token);
  return token;
};