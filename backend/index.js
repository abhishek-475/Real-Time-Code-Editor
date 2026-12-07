import express from "express";
import http from "http";


const app = express();

const server = http.createServer(app)

const port = process.env.PORT || 5000;


app.listen(port,()=>{
    console.log(`server running at port: ${port}`);
    
})