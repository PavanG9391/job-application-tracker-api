const express = require('express');
const applicationsRouter = require("./routes/applications.routes");


const app = express();
app.use(express.json());

// why app is crashed
app.use((req,res,next)=>{
    console.log(`${req.method} ${req.url}`);
    next();
})

app.get("/",(req,res)=>{
    res.send("Welcome to  job tracker API")
})

app.use("/applications",applicationsRouter);

app.use((req,res)=>{
    res.status(404).json({success :false, error : "route not found"})
})

app.use((err,req,res,next)=>{
    console.log(err.stack);
    res.status(500).json({success:false, error:"Internal server error"})

})

app.listen(3000,()=>{
    console.log("server running on local lost 3000");
})
