const fs = require("fs");
const path = require("path");

const DATA_FILE  = path.join(__dirname,"../data.json");

function readData(){
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw).applications;
}

function writeFile(applications){
    fs.writeFileSync(DATA_FILE,JSON.stringify({applications},null,2));
}

function sendSuccess(res,status,data) {
    res.status(status).json({
        success: true,
        data: data
    });
}

function sendError(res,status,message){
    res.status(status).json({
        success: false,
        error: message
    });
}

exports.getAllApplications=(req,res)=>{

   const {status,sort,page,limit} = req.query;

   let result = readData();

   if(status){
    result = result.filter((app)=>app.status === status);
   }

   if(sort === "date"){
    result = result.slice().sort((a,b)=>(a.appliedDate > b.appliedDate ? 1 : -1));
   }

   if(page && limit){
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const start = (pageNum - 1) * limitNum;
    result = result.slice(start, start + limitNum);
   }

    sendSuccess(res,200,result);

};

exports.getApplicationById=(req,res)=>{
    const id = Number(req.params.id);
    const applications = readData();
    const application = applications.find((app)=>app.id === id);
    if(!application){
        return sendError(res,404,"Application not found");
    }
    
    sendSuccess(res,200,application);
}

// Tally up the applications by status, eg {applied: 3, interviewing: 2, rejected: 1, offered: 1}
exports.getStats=(req,res)=>{
    const applications = readData();
    const stats = applications.reduce((acc,app)=>{
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
    },{});
    if(!stats){
        return sendError(res,404,"No applications found");
    }
    sendSuccess(res,200,stats);
}

exports.createApplication=(req,res)=>{
    const {company,role, status} = req.body;

    if(!company || !role ){
        return sendError(res,400,"Company and role are required");
    }
    const applications = readData();

    const nextId = applications.length > 0 ? Math.max(...applications.map(app => app.id)) + 1 : 1;
    const appliedDate = new Date().toISOString().split("T")[0]; // Get current date in YYYY-MM-DD format    

    const newApplication = {
        id: nextId,
        company,
        role,
        status: status || "applied",
        appliedDate,
    };
    applications.push(newApplication);
    writeFile(applications);
    sendSuccess(res,201,newApplication);
}

exports.updateApplication = (req, res) => {
    const id = Number(req.params.id);
    const applications = readData();
    const application = applications.find((app) => app.id === id);
    if (!application) {
        return sendError(res, 404, "Application not found");
    }

    const { company, role, status } = req.body;
    if (company !== undefined) application.company = company;
    if (role !== undefined) application.role = role;
    if (status !== undefined) application.status = status;
    writeFile(applications);
    sendSuccess(res,200,application);
}


exports.deleteApplication = (req, res) => {
    const id = Number(req.params.id);
    let applications = readData();
    const applicationIndex = applications.findIndex((app) => app.id === id);
    if (applicationIndex === -1) {
        return sendError(res, 404, "Application not found");
    }

    applications.splice(applicationIndex, 1);
    writeFile(applications);
   res.status(204).end();

}

