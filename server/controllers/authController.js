const { OAuth2Client } = require('google-auth-library');
const { User } = require('../models');
const { comparePassword, signToken } = require('../helpers/helper');

class AuthController {
  static async register(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await User.create({ email, password, role: 'customer' });
      res.status(201).json({ id: user.id, email: user.email, role: user.role });
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) throw { name: 'BadRequest' };
      const user = await User.findOne({ where: { email } });
      if (!user || !comparePassword(password, user.password)) throw { name: 'LoginError' };
      const access_token = signToken({ id: user.id, email: user.email, role: user.role });
      res.status(200).json({ access_token, id: user.id, email: user.email, role: user.role });
    } catch (err) {
      next(err);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const { googleToken } = req.body;
      if (!googleToken) throw { name: 'BadRequest' };
      const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
      const ticket = await client.verifyIdToken({ idToken: googleToken, audience: process.env.GOOGLE_CLIENT_ID });
      const { email } = ticket.getPayload();
      const [user] = await User.findOrCreate({
        where: { email },
        defaults: {
          email,
          password: `${require('crypto').randomBytes(32).toString('hex')}Aa1!`,
          role: 'customer'
        }
      });
      const access_token = signToken({ id: user.id, email: user.email, role: user.role });
      res.status(200).json({ access_token, id: user.id, email: user.email, role: user.role });
    } catch (err) {
      if (err.name === 'Error' || err.name === 'OAuth2ClientError') err = { name: 'Unauthorized' };
      next(err);
    }
  }
}

module.exports = AuthController;
