require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = (password) => bcrypt.hashSync(password, bcrypt.genSaltSync(10));
const comparePassword = (password, hashedPassword) => bcrypt.compareSync(password, hashedPassword);
const signToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET);
const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { hashPassword, comparePassword, signToken, verifyToken };
