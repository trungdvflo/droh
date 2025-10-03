'use strict';
const ErrUtil  = require('../error_code');
module.exports =  function CustomError(name , lang = 'vi', cusMessage = ''){
  let error_code = ErrUtil.GetERR(name ,lang, cusMessage);
  Error.captureStackTrace(this, this.constructor);
  this.name = (typeof name === "string") ? name : ((name.name) ? name.name : "ERROR_Exception");
  this.message = (name.message) ? name.message : (this.message ? this.message : cusMessage);

  if(error_code.name == this.name){
      this.message = this.message? this.message : error_code.message;
      this.code    = error_code.status;
      this.status  = error_code.status;
  }
  
};

require('util').inherits(module.exports, Error);