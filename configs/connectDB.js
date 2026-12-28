import mongoose from "mongoose";

export default async function connectDB(){
    try{
        if(mongoose.connections[0].readyState){
            return true
        }else{
            await mongoose.connect(process.env.MONGO_URI)
            console.log("Connected to DB successfully")
        }
    }catch(error){
        console.log("Connection failed. ERROR ->" , error)
    }
}