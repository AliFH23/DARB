import express from 'express';

const app = express();

app.use(express.json());

app.get('/api/health',(req,res) => {
    res.status(200).json({
        success : true,
        message : 'DARB API is running',
    });
});

app.get('/api/about',(req,res) => {
    res.status(200).json({
        success : true,
        data:{
            name : 'DARB',
            tagline : 'Smart Freight Network',
        },
    });
});
export default app;