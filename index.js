const express=require('express');
const pool = require('./db');
const app=express();
const cors=require('cors')
const PORT=8000;

const bodyParser=require('body-parser');
const{body,validationResult}=require('express-validator');

app.use(bodyParser.json());

//  app.use((req,res,next)=>{
//     res.header("Allow-control-allow-orogin","*");
//     res.header("Allow-control-allow-methods","GET,HEAD,OPTIONS,POST,PUT");
//     res.header("Allow-control-allow-headers","origin,x-requested-with,content-type,Accept,Autheuntication");
//     next();
// })
app.use(cors());

app.get('/',(req,res)=>{
    res.send("<h1>ExpressJs Api page !</h1>")
})

app.get('/menu',async(req,res)=>{
    try{
        const result = await pool.query('SELECT * FROM menu');
        res.json({status:"200",Menulist:result.rows});
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});
// ----------------------------------------------------------------------------------
// MENUCARD

app.get('/menucard',async(req,res)=>{
    try{
        const result = await pool.query('SELECT menu.mid, menu_name, menu_price, group_name, qty_type FROM menu JOIN food_group ON food_group.gid = menu.gid JOIN qtymast ON qtymast.qid = menu.qid');
        res.json({status:"200",Menucard:result.rows});
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});




// ----------------------------------------------------------------------------------



app.get('/menuById',[
    //validation Rule
    body('id').notEmpty().withMessage('id is required')
],async(req,res)=>{
    try{
        //const {id}=req.params;
        // console.log("id="+id);

        // Handle Validate Errors
        const errors=validationResult(req); 
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()})
        }else{

         const{ id }=req.body;
        const result = await pool.query('SELECT * FROM menu where mid=$1',[id]);
        // res.json(result.rows);
        if(result.rows.length>0)
        {
            res.json({status:"200",message:"Success",data:result.rows});
        }else
        {
            res.status(404).json({status:"404",message:"Menu Item Not Found"});
        }
    }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


app.delete('/delmenu',[
     //validation Rule
    body('id').notEmpty().withMessage('id is required')
],async(req,res)=>{
    try{
        // const {id}=req.params;
        // console.log("id="+id);

        // HAndle Validate Errors
        const errors=validationResult(req); 
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()})
        }else{

        const{ id }=req.body;
        const result = await pool.query('DELETE FROM menu where mid=$1',[id]);
        // res.json(result.rows);
        if(result.rowCount>0)
        {
            res.send({status:"200",message:"Delete Success",data:result.rows});
        }
        // else if(result.rows[0])
        // {
        //     res.send({status:"400",message:"Delete Failed"});
        // }
        else
        {
            res.status(404).json({status:"404",message:"Menu Item Not Found"});
        }
    }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


app.post('/addmenu',[
     //validation Rule
     body('menu_name').notEmpty().withMessage('menu_name is required'),
     body('menu_price').notEmpty().withMessage('menu_price is required'),
     body('gid').notEmpty().withMessage('gid is required'),
     body('qid').notEmpty().withMessage('qid is required')
],async(req,res)=>{
    try{
        // Handle Validate Errors
        const errors=validationResult(req); 
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()})
        }else{

        const {menu_name,menu_price,gid,qid}=req.body;

        const result = await pool.query('insert into menu (menu_name,menu_price,gid,qid) values ($1,$2,$3,$4) Returning*',[menu_name,menu_price,gid,qid]);

        // res.json(result.rows);
        if(result.rowCount>0)
            {
                // res.send({status:"200",message:"Add Success"});
                res.status(200).json({ status: "200", message: "Add Success", data: result.rows[0] });
            }
            else
            {
                res.status(400).json({status:"404",message:"Add Failed"});
            }
        }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});



app.put('/updatemenu',[
     //validation Rule
    body('menu_name').notEmpty().withMessage('menu_name is required'),
    body('menu_price').notEmpty().withMessage('menu_price is required'),
    body('gid').notEmpty().withMessage('gid is required'),
    body('qid').notEmpty().withMessage('qid is required'),
    body('mid').notEmpty().withMessage('mid is required')
],async(req,res)=>{
    try{
          // Handle Validate Errors
          const errors=validationResult(req); 
          if(!errors.isEmpty()){
              return res.status(400).json({ errors: errors.array()})
          }else{

        const {menu_name,menu_price,gid,qid,mid}=req.body;

        const result = await pool.query('update menu set menu_name=$1,menu_price=$2,gid=$3,qid=$4 where mid=$5',[menu_name,menu_price,gid,qid,mid]);

        // res.json(result.rows);
        // if(result.rows.length>0)
        //     {
        //         res.send({status:"200",message:"Update SUCCESSFUL"});
        //     }else
        //     {
        //         res.status(400).json({
        //             status:"400",message:"Update Failed"
        //         });
        //     }
        if(result.rowCount>0)
            {
                res.status(200).json({ status: "200", message: "update Success", data: result.rows[0] });
            }
            // else if(result.rows[0])
            // {
            //     res.send({status:"400",message:"Update Failed"});
            // }
            else
            {
                res.status(404).json({status:"404",message:"Menu Item Not Found"});
            }
          }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


// -----------------------------------------------------------------------------------
// FOOD GROUP MASTER

app.get('/food_group',async(req,res)=>{
    try{
        const result = await pool.query('SELECT * FROM food_group');
        res.json({status:"200",foodgroup:result.rows});
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});



app.get('/foodgroupById',[
    //validation Rule
    body('gid').notEmpty().withMessage('gid is required')
],async(req,res)=>{
    try{
        //const {id}=req.params;
        // console.log("id="+id);

        // Handle Validate Errors
        const errors=validationResult(req); 
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()})
        }else{

         const{ gid }=req.body;
        const result = await pool.query('SELECT * FROM food_group where gid=$1',[gid]);
        // res.json(result.rows);
        if(result.rows.length>0)
        {
            res.json({status:"200",message:"Success",data:result.rows});
        }else
        {
            res.status(404).json({status:"404",message:"Food group Not Found"});
        }
    }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


app.delete('/delfoodgroup',[
    //validation Rule
   body('gid').notEmpty().withMessage('gid is required')
],async(req,res)=>{
   try{
       
       // HAndle Validate Errors
       const errors=validationResult(req); 
       if(!errors.isEmpty()){
           return res.status(400).json({ errors: errors.array()})
       }else{

       const{ gid }=req.body;
       const result = await pool.query('DELETE FROM food_group where gid=$1',[gid]);
       // res.json(result.rows);
       if(result.rowCount>0)
       {
           res.send({status:"200",message:"Food group Delete Success",data:result.rows});
       }
       else
       {
           res.status(404).json({status:"404",message:"food group Not Found"});
       }
   }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});



app.post('/addfoodgroup',[
    //validation Rule
    body('group_name').notEmpty().withMessage('group_name is required'),
    
],async(req,res)=>{
   try{
       // Handle Validate Errors
       const errors=validationResult(req); 
       if(!errors.isEmpty()){
           return res.status(400).json({ errors: errors.array()})
       }else{

       const {group_name}=req.body;

       const result = await pool.query('insert into food_group (group_name) values ($1) Returning*',[group_name]);

       // res.json(result.rows);
       if(result.rowCount>0)
           {
               // res.send({status:"200",message:"Add Success"});
               res.status(200).json({ status: "200", message: "Food group Add Success", data: result.rows[0] });
           }
           else
           {
               res.status(400).json({status:"404",message:"Food group Add Failed"});
           }
       }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});



app.put('/updatefoodgroup',[
    //validation Rule

   body('gid').notEmpty().withMessage('gid is required'),
   body('group_name').notEmpty().withMessage('group_name is required')
   
],async(req,res)=>{
   try{
         // Handle Validate Errors
         const errors=validationResult(req); 
         if(!errors.isEmpty()){
             return res.status(400).json({ errors: errors.array()})
         }else{

       const {group_name,gid}=req.body;

       const result = await pool.query('update food_group set group_name=$1 where gid=$2 RETURNING*',[group_name,gid]);

       if(result.rowCount>0)
           {
               res.status(200).json({ status: "200", message: "Food group update Success", data: result.rows[0] });
           }
           else
           {
               res.status(404).json({status:"404",message:"food group Not Found"});
           }
         }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});


// ---------------------------------------------------------------------------------------

// QTYMast

app.get('/qty',async(req,res)=>{
    try{
        const result = await pool.query('select * from qtymast');
        res.json({Status:"200",Qtymast:result.rows});
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


app.get('/qtymastById',[
    //validation Rule
    body('qid').notEmpty().withMessage('qid is required')
],async(req,res)=>{
    try{
       
        // Handle Validate Errors
        const errors=validationResult(req); 
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()})
        }else{

         const{ qid }=req.body;
        const result = await pool.query('SELECT * FROM qtymast where qid=$1',[qid]);
        // res.json(result.rows);
        if(result.rows.length>0)
        {
            res.json({status:"200",message:"Success",data:result.rows});
        }else
        {
            res.status(404).json({status:"404",message:"qty mast Not Found"});
        }
    }
    }catch(err){
        console.error(err.message);
        res.status(500).send('server Error');
    }
});


app.delete('/delqtymast',[
    //validation Rule
   body('qid').notEmpty().withMessage('qid is required')
],async(req,res)=>{
   try{
       
       // HAndle Validate Errors
       const errors=validationResult(req); 
       if(!errors.isEmpty()){
           return res.status(400).json({ errors: errors.array()})
       }else{

       const{ qid }=req.body;
       const result = await pool.query('DELETE FROM qtymast where qid=$1',[qid]);
       // res.json(result.rows);
       if(result.rowCount>0)
       {
           res.send({status:"200",message:"qty mast Delete Success",data:result.rows});
       }
       else
       {
           res.status(404).json({status:"404",message:"qty mast Not Found"});
       }
   }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});



app.post('/addqtymast',[
    //validation Rule
    body('qty_type').notEmpty().withMessage('qty_type is required'),
    
],async(req,res)=>{
   try{
       // Handle Validate Errors
       const errors=validationResult(req); 
       if(!errors.isEmpty()){
           return res.status(400).json({ errors: errors.array()})
       }else{

       const {qty_type}=req.body;

       const result = await pool.query('insert into qtymast (qty_type) values ($1) Returning*',[qty_type]);

       // res.json(result.rows);
       if(result.rowCount>0)
           {
               // res.send({status:"200",message:"Add Success"});
               res.status(200).json({ status: "200", message: "Qty Mast Add Success", data: result.rows[0] });
           }
           else
           {
               res.status(400).json({status:"404",message:"Qty Mast Add Failed"});
           }
       }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});



app.put('/updateqtymast',[
    //validation Rule

   body('qid').notEmpty().withMessage('qid is required'),
   body('qty_type').notEmpty().withMessage('qty_type is required')
   
],async(req,res)=>{
   try{
         // Handle Validate Errors
         const errors=validationResult(req); 
         if(!errors.isEmpty()){
             return res.status(400).json({ errors: errors.array()})
         }else{

       const {qty_type,qid}=req.body;

       const result = await pool.query('update qtymast set qty_type=$1 where qid=$2 RETURNING*',[qty_type,qid]);

       if(result.rowCount>0)
           {
               res.status(200).json({ status: "200", message: "Qty Mast update Success", data: result.rows[0] });
           }
           else
           {
               res.status(404).json({status:"404",message:"Qty Mast Not Found"});
           }
         }
   }catch(err){
       console.error(err.message);
       res.status(500).send('server Error');
   }
});





app.listen(PORT,()=>{
    console.log('Server runing on http://localhost:8000')
});