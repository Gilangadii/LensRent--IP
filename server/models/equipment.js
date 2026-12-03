'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Equipment extends Model {

    static associate(models) {
      Equipment.belongsTo(models.User, { foreignKey: 'rentedBy', as: 'renter' });
    }
  }
  Equipment.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Equipment name is required' },
        notEmpty: { msg: 'Equipment name is required' }
      }
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Category is required' },
        notEmpty: { msg: 'Category is required' },
        isIn: {
          args: [['Camera', 'Lens', 'Drone', 'Lighting']],
          msg: 'Category must be Camera, Lens, Drone, or Lighting'
        }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'Description is required' },
        notEmpty: { msg: 'Description is required' }
      }
    },
    pricePerDay: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Price per day is required' },
        isInt: { msg: 'Price per day must be an integer' },
        min: {
          args: [1000],
          msg: 'Price per day must be at least 1000'
        }
      }
    },
    imgUrl: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Image URL is required' },
        notEmpty: { msg: 'Image URL is required' },
        isUrl: { msg: 'Image URL must be a valid URL' }
      }
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'Available',
      validate: {
        isIn: {
          args: [['Available', 'Rented']],
          msg: 'Status must be Available or Rented'
        }
      }
    },
    rentDays: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Rent days cannot be negative'
        }
      }
    },
    orderId: DataTypes.STRING,
    rentedBy: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Equipment',
    tableName: 'Equipments'
  });
  return Equipment;
};