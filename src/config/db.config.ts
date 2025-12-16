import mongoose from "mongoose";
import config from './index';
async function connectDB(){
    try {
        await mongoose.connect(config.MONGODB_URI!);
        console.log("Database connection establish!")
    } catch (error) {
         console.log("DB error",error);
         throw error;
    }
}

export default connectDB;
