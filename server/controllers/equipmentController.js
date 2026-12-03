const { Equipment, User } = require('../models');
const { GoogleGenAI } = require('@google/genai');
const midtransClient = require('midtrans-client');

class EquipmentController {
  static async getAll(req, res, next) {
    try {
      const where = {};
      if (req.query.category) where.category = req.query.category;
      if (req.query.status) where.status = req.query.status;
      const equipments = await Equipment.findAll({
        where,
        include: { model: User, as: 'renter', attributes: ['id', 'email'] }
      });
      res.status(200).json(equipments);
    } catch (err) { next(err); }
  }

  static async getOne(req, res, next) {
    try {
      const equipment = await Equipment.findByPk(req.params.id, {
        include: { model: User, as: 'renter', attributes: ['id', 'email'] }
      });
      if (!equipment) throw { name: 'NotFound' };
      res.status(200).json(equipment);
    } catch (err) { next(err); }
  }

  static async create(req, res, next) {
    const { name, category, description, pricePerDay, imgUrl } = req.body;
    try {
      const equipment = await Equipment.create({ name, category, description, pricePerDay, imgUrl });
      res.status(201).json(equipment);
    } catch (err) { next(err); }
  }

  static async update(req, res, next) {
    const { name, category, description, pricePerDay, imgUrl } = req.body;
    try {
      const equipment = await Equipment.findByPk(req.params.id);
      if (!equipment) throw { name: 'NotFound' };
      await equipment.update({ name, category, description, pricePerDay, imgUrl });
      res.status(200).json(equipment);
    } catch (err) { next(err); }
  }

  static async delete(req, res, next) {
    try {
      const equipment = await Equipment.findByPk(req.params.id);
      if (!equipment) throw { name: 'NotFound' };
      await equipment.destroy();
      res.status(200).json({ message: 'Equipment deleted' });
    } catch (err) { next(err); }
  }

  static async recommend(req, res, next) {
    try {
      const { prompt } = req.body;
      if (!prompt) throw { name: 'PromptRequired' };

      const equipments = await Equipment.findAll({ where: { status: 'Available' } });
      const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await genAI.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `Rekomendasikan unit kamera atau lensa yang paling cocok sesuai kebutuhan dan budget pengguna. Jawab dalam bahasa Indonesia yang ringkas dan jelas.\n\nKebutuhan dan budget pengguna: ${prompt}\n\nDaftar unit tersedia:\n${JSON.stringify(equipments)}`
      });

      res.status(200).json({ recommendation: response.text });
    } catch (err) { 
      next(err); 
    }
  }

  static async createMidtransToken(req, res, next) {
    try {
      const { rentDays } = req.body;
      if (!rentDays || !Number.isFinite(Number(rentDays)) || Number(rentDays) < 1) {
        throw { name: 'RentDaysInvalid' };
      }

      const equipment = await Equipment.findByPk(req.params.id);
      if (!equipment) throw { name: 'NotFound' };
      if (equipment.status !== 'Available') {
        throw { name: 'EquipmentUnavailable' };
      }

      const totalPrice = equipment.pricePerDay * Number(rentDays);
      const orderId = `RENT-${equipment.id}-${req.user.id}-${Date.now()}`;
      const snap = new midtransClient.Snap({
        isProduction: false,
        serverKey: process.env.MIDTRANS_SERVER_KEY,
        clientKey: process.env.MIDTRANS_CLIENT_KEY
      });
      const transaction = await snap.createTransaction({
        transaction_details: { order_id: orderId, gross_amount: totalPrice },
        customer_details: { email: req.user.email }
      });

      await equipment.update({ orderId });
      res.status(200).json({ snapToken: transaction.token, orderId });
    } catch (err) { 
      next(err); 
    }
  }

  static async rent(req, res, next) {
    try {
      const { rentDays } = req.body;
      if (!rentDays || !Number.isFinite(Number(rentDays)) || Number(rentDays) < 1) {
        throw { name: 'RentDaysInvalid' };
      }

      const equipment = await Equipment.findByPk(req.params.id);
      if (!equipment) throw { name: 'NotFound' };
      if (equipment.status === 'Rented') {
        throw { name: 'EquipmentAlreadyRented' };
      }

      if (!equipment.orderId) {
        throw { name: 'PaymentTransactionRequired' };
      }

      const expectedOrderPrefix = `RENT-${equipment.id}-${req.user.id}-`;
      if (!equipment.orderId.startsWith(expectedOrderPrefix)) {
        throw { name: 'PaymentOwnerMismatch' };
      }

      const snap = new midtransClient.Snap({
        isProduction: false,
        serverKey: process.env.MIDTRANS_SERVER_KEY,
        clientKey: process.env.MIDTRANS_CLIENT_KEY
      });
      const payment = await snap.transaction.status(equipment.orderId);
      const totalPrice = equipment.pricePerDay * Number(rentDays);
      const paymentSuccessful = payment.transaction_status === 'settlement'
        || (payment.transaction_status === 'capture' && payment.fraud_status === 'accept');

      if (payment.order_id !== equipment.orderId || Number(payment.gross_amount) !== totalPrice) {
        throw { name: 'PaymentDetailsMismatch' };
      }
      if (!paymentSuccessful) {
        throw { name: 'PaymentIncomplete' };
      }

      await equipment.update({
        status: 'Rented',
        rentDays: Number(rentDays),
        rentedBy: req.user.id
      });
      res.status(200).json({ message: 'Equipment rented successfully', data: equipment });
    } catch (err) { next(err); }
  }

  static async returnEquipment(req, res, next) {
    try {
      const equipment = await Equipment.findByPk(req.params.id);
      if (!equipment) throw { name: 'NotFound' };
      if (equipment.rentedBy !== req.user.id && req.user.role !== 'admin') {
        throw { name: 'Forbidden' };
      }

      await equipment.update({ status: 'Available', rentDays: 0, orderId: null, rentedBy: null });
      res.status(200).json({ message: 'Equipment returned successfully', data: equipment });
    } catch (err) { next(err); }
  }
}

module.exports = EquipmentController;
