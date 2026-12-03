'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const equipments = require('../data/equipment.json').map((el) => {
      el.createdAt = new Date();
      el.updatedAt = new Date();
      return el;
    });

    await queryInterface.bulkInsert('Equipments', equipments, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Equipments', null, {});
  }
};