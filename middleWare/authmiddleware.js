//Ensure user is authenticated

exports.ensureAuthenticated = (req,res,next)=>{
    if(req.session.user){
        return next();
    }
    res.redirect('/login'); //unauthenticated users are sent back to login page
}

//Ensure user is a manager

exports.ensureManager = (req,res,next)=>{
    if(req.session.user && req.session.user.role === 'brooder_manager'){
        return next();
    }
    res.redirect('/'); //unauthenticated managers are sent back to login page
}

//ensure user is a sales agent
exports.ensureSaleRep = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'sales_rep'){
        return next();
    }
    res.redirect('/'); //unauthenticated managers are sent back to login page
}
exports.ensureFarmer = (req,res,next)=> {
    if(req.session.user && req.session.user.role === 'farmer'){
        return next();
    }
    res.redirect('/'); //unauthenticated farmers are sent back to login page
}





