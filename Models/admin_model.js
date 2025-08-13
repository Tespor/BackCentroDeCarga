const { DataTypes, Model } = require('sequelize');
const sequelize = require('../utils/database');

class Admin extends Model { }

Admin.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        }
    },
    {
        sequelize: sequelize,
        modelName: 'Admin',
        tableName: 'Admins',
        timestamps: false
    }
);

module.exports = Admin;