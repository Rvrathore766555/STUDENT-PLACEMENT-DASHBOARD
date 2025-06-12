const activeTokens = new Set();

const addToken = (token) => {
    activeTokens.add(token);
};

const removeToken = (token) => {
    activeTokens.delete(token);
};

const hasToken = (token) => {
    return activeTokens.has(token);
};

const clearTokens = () => {
    activeTokens.clear();
};

// Call clearTokens on server startup (this will be called in your main server file)
module.exports = {
    addToken,
    removeToken,
    hasToken,
    clearTokens,
};