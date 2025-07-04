const jwt = require('jsonwebtoken');
const activeTokens = new Set();

const addToken = (token) => {
    console.log("Adding token to activeTokens:", token);
    activeTokens.add(token);
};

const removeToken = (token) => {
    console.log("Removing token from activeTokens:", token);
    activeTokens.delete(token);
};

const hasToken = (token) => {
    const exists = activeTokens.has(token);
    console.log("Checking token in activeTokens:", token, "Exists:", exists);
    return exists;
};

const clearTokens = () => {
    console.log("Clearing all tokens from activeTokens");
    activeTokens.clear();
};

const generateAccessToken = (user) => {
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
        expiresIn: process.env.TOKEN_EXPIRY || '24h', // 1 day expiry for access token
    });
    console.log("Generated access token:", token);
    addToken(token);
    return token;
};

const generateRefreshToken = (user) => {
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
        expiresIn: '24h', // 1 day expiry for refresh token
    });
    console.log("Generated refresh token:", token);
    addToken(token);
    return token;
};

module.exports = {
    addToken,
    removeToken,
    hasToken,
    clearTokens,
    generateAccessToken,
    generateRefreshToken,
};