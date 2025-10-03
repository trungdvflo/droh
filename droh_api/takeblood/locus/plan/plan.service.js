'use strict'
const Helper       = require('./../../../helper/helper');
const Config       = require('./../../../config/config.json');
const LogDebug     = require('./../../../helper/log_debug');
const CustomError  = require('../../../helper/custom_error');
const moment       = require('moment');
const mongoose     = require('mongoose');
const LocusApi     = require('./../locus.api');

module.exports = {
    Create : async (batchId, planId, data) => {
        try{
            let path = `/batch/${batchId}/plan/${planId}/fromvehiclemodel`;
            let result = await LocusApi.requestPromise(path, data, 'PUT');
            console.log(result);
            return result;
        }catch(ex){
            throw new CustomError(ex);
        }
    },
}

