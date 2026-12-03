const { verifyToken } = require('../helpers/helper');
const { User } = require('../models');

const authentication = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) throw { name: 'Unauthorized' };

    const payload = verifyToken(authorization.slice(7));
    const user = await User.findByPk(payload.id);
    if (!user) throw { name: 'Unauthorized' };

    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError'
      ? { name: 'Unauthorized' }
      : err);
  }
};

module.exports = authentication;
