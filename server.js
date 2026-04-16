const express=require("express");

const app=express();

const corsMiddleware=(req,res,next)=>{
  res.setHeader("Access-Control-Allow-Origin","*");
  next();
};

app.use(corsMiddleware);

app.get("/api/classify",async(req,res)=>{
  try{
    const{name}=req.query;

    if(!name||name.trim()===""){
      return res.status(400).json({
        status:"error",
        message:"Name parameter is required"
      });
    }

    if(!/[a-zA-Z]/.test(name)){
      return res.status(422).json({
        status:"error",
        message:"Name must be a string"
      });
    }

    const response=await fetch(
      `https://api.genderize.io?name=${encodeURIComponent(name)}`
    );

    if(!response.ok){
      return res.status(502).json({
        status:"error",
        message:"Failed to fetch data from external API"
      });
    }

    const data=await response.json();

    if(!data.gender||data.count===0){
      return res.status(200).json({
        status:"error",
        message:"No prediction available for the provided name"
      });
    }

    const sample_size=data.count;
    const probability=data.probability;

    const is_confident=probability>=0.7&&sample_size>=100;

    const processed_at=new Date().toISOString();

    return res.status(200).json({
      status:"success",
      data:{
        name:data.name,
        gender:data.gender,
        probability,
        sample_size,
        is_confident,
        processed_at
      }
    });

  }catch(err){
    return res.status(500).json({
      status:"error",
      message:"Internal server error"
    });
  }
});

const PORT=process.env.PORT||3000;

app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});