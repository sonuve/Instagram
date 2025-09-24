import express from 'express'
import dotenv from 'dotenv'
import { connectDb } from './Utile/db.js';
import authoRouter from './Router/User.Router.js';
import postRoute from './Router/Post.Router.js';
import chatRute from './Router/Message.Router.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import {app,server} from './Soket/socket.io.js'

dotenv.config({});

const port=process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use(cors({
    origin: 'http://localhost:5173', // or your frontend URL
    credentials: true // This is crucial
  }));



//Router
app.use("/autho/user",authoRouter);
app.use("/autho/post",postRoute);
app.use("/autho/chat",chatRute);

app.get("/",(req,res)=>{
    res.send("hello world");
})
server.listen(port,()=>{
    console.log(`Listean Port ${port}`);
    connectDb();
   
})