let bcrypt;
try {
    bcrypt = require('bcrypt');
} catch (e) {
    throw new Error('bcrypt is required. Please install the bcrypt package.');
}

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

function hashPassword(plain) {
    return bcrypt.hash(plain, SALT_ROUNDS);
}

function comparePassword(plain, hashed) {
    return bcrypt.compare(plain, hashed);
}

module.exports = { hashPassword, comparePassword };

