import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import express from 'express';

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}))
app.use(bodyParser.text());

app.use(cookieParser());

app.get('/health',(_req,res)=>{
    res.json({
        message:"Hello from api "
    })
})

export default app;
