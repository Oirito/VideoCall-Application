import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
import express from "express";
import{ createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import userRoute from "./routes/userRoute.js";

import { connectToSocket } from "./controllers/socketmanger.js";


const app = express();
const server = createServer(app);
const io = connectToSocket(server);


app.set("port",(process.env.PORT||8000));
app.use(cors());
app.use(express.json({limit:"40kb"}));
app.use(express.urlencoded({extended:true,limit:"40kb"}));


app.get("/home",(req,res)=>{
    return res.json({"hello":"world"});
});

app.use("/api/v1/user",userRoute);

const start=async()=>{
    const connection=await mongoose.connect("mongodb+srv://oirito:youtoo123456789@cluster0.ff18sro.mongodb.net/");
    console.log("MongoDB connected");
    server.listen(app.get("port"),()=>{//youtoo123456789
        console.log("Listening on port 8000");
    });
}
start();