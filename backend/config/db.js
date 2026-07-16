import {Sequelize} from "sequelize";
import dotenv from "dotenv";
dotenv.config();

const sequelize =  new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,{
        host:process.env.DB_HOST,
        dialect:'mysql',
        logging:false,
    }
);
const connectDB = async()=>{
    try {
        await sequelize.authenticate();
        console.log("mysql connect successfully !");
        await sequelize.sync({ alter: true });
        console.log("All tables synced");
    } catch (error) {
        console.log("Failed to connect to the database !",error.message);
    }
};
export {sequelize,connectDB};