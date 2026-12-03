require('dotenv').config();

const connection = {
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  dialect: process.env.DB_DIALECT || 'postgres'
};

module.exports = {
  development: connection,
  test: { ...connection, database: process.env.DB_TEST_NAME || connection.database },
  production: connection
};
