const activeTokens = new Set();

const addToken = (token) => {
    console.log("Adding token to activeTokens:", token); // Debugging log
    activeTokens.add(token);
};

const removeToken = (token) => {
    console.log("Removing token from activeTokens:", token); // Debugging log
    activeTokens.delete(token);
};

const hasToken = (token) => {
    const exists = activeTokens.has(token);
    console.log("Checking token in activeTokens:", token, "Exists:", exists); // Debugging log
    return exists;
};

const clearTokens = () => {
    console.log("Clearing all tokens from activeTokens"); // Debugging log
    activeTokens.clear();
};

// Call clearTokens on server startup (this will be called in your main server file)
module.exports = {
    addToken,
    removeToken,
    hasToken,
    clearTokens,
};