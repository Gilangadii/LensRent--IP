const authorization = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') throw { name: 'Forbidden' };
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = authorization;
