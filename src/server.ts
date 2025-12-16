import http from 'node:http';
import app from './app';
import config from './config';
import connectDB from './config/db.config';


async function startServer(){
    try {
        await connectDB();
        const server = http.createServer(app);
        server.listen(config.PORT,()=>{
            console.log(`Server started on port: ${config.PORT}`)
        })
    } catch (error) {
       console.log('Error while start the server!',error);
       process.exit(1)
    }
}

startServer();
