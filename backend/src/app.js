import express from 'express';
import { sendSuccess } from './utils/apiResponse.js';


const app = express();

app.use(express.json());

app.get('/api/health',(req,res) => {
    sendSuccess(res, {message : 'DARB API is running'});
});

app.get('/api/about',(req,res) => {
    sendSuccess(res, {
        message : 'About DARB',
        data : {
            name : 'DARB',
            tagline : 'Smart Freight Network',
        }
    });
});
export default app;