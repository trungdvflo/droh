/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var configSchema = new Schema({
    notification_message : {},
    cash_info : {},
    pac_server : {},
    his_server : {},
    drfitness : {},
    versions :{},
    service_info:{
        laboratory: {type: Number, description: '%'},
        surgery: {type: Number, description: '%'},
        radiology: {type: Number, description: '%'},
        service: {type: Number, description: '%'},
        x_ray: {type: Number, description: '%'},
        endoscopy: {type: Number, description: '%'},
        ultra_sound: {type: Number, description: '%'},
        bed:{type: Number, description: '%'},
        consultation: {type: Number, description: '%'},
        drug: {type: Number, description: '%'},
        material: {type: Number, description: '%'},
        tdcn_dt: {type: Number, description: '%'},
        tdcn_dn: {type: Number, description: '%'},
        tdcn_tntl: {type: Number, description: '%'},
        tdcn_lgtl: {type: Number, description: '%'},
        ct: {type: Number, description: '%'},
        mri: {type: Number, description: '%'},
        dy: {type: Number, description: '%'},
        vltl: {type: Number, description: '%'},
        tdcn_dc: {type: Number, description: '%'},
        blood: {type: Number, description: '%'},
        minor_surgery: {type: Number, description: '%'},
        deltal: {type: Number, description: '%'},
        vehicle: {type: Number, description: '%'},
        obstetrical: {type: Number, description: '%'},
        procedure: {type: Number, description: '%'},
        emergency: {type: Number, description: '%'},
        consultation_package: {type: Number, description: '%'},
        discount: {type: Number, description: '%'},
        vaccine: {type: Number, description: '%'},
        service_package: {type: Number, description: '%'},
        drug_dy: {type: Number, description: '%'},
    },
    draw_money: {
        atm:{
            draw_type: {
                type: String,
                enum: ['percent', 'amount'],
            },
            draw_value: Number,
            update_history:[{
                draw_type: {
                    type: String,
                    enum: ['percent', 'amount'],
                },
                draw_value: Number, 
                updated_time: {
                    type: Date,
                    default: Date.now,
                }
            }]
        },
        visa:{
            draw_type: {
                type: String,
                enum: ['percent', 'amount'],
            },
            draw_value: Number,
            update_history:[{
                draw_type: {
                    type: String,
                    enum: ['percent', 'amount'],
                },
                draw_value: Number, 
                updated_time: {
                    type: Date,
                    default: Date.now,
                }
            }]
        },
        cash: {
            draw_type: {
                type: String,
                enum: ['percent', 'amount'],
            },
            draw_value: Number,
            update_history:[{
                draw_type: {
                    type: String,
                    enum: ['percent', 'amount'],
                },
                draw_value: Number, 
                updated_time: {
                    type: Date,
                    default: Date.now,
                }
            }]
        },
    },
    created_time : Date,
    modified_time : Date,
    deleted : Number
},{ collection : 'config' })

configSchema.post('save', function (doc) {
    console.log("post save ")
    if (doc.wasNew) {
        Helper.RequestInternalToken(function (err, token) {
            if (err) {
                console.log(err);
                return;
            }

            if (token) {
                var droh_api = Config.droh_api;
                var route = "/config/reload";
                var url = droh_api + route;
                var header = {
                    internal_token: token
                }
                request({
                    url: url,
                    headers: header,
                }, function (err, res, body) {
                    if (err) {
                        console.log(err);
                        return;
                    }

                    console.log("body ", body);
                })
            }
        })
    }
})


configSchema.post('update', function (doc) {
    console.log("post update ");
    Helper.RequestInternalToken(function (err, token) {
        if (err) {
            console.log(err);
            return;
        }

        if (token) {
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token: token
            }
            request({
                url: url,
                headers: header,
            }, function (err, res, body) {
                if (err) {
                    console.log(err);
                    return;
                }

                console.log("body ", body);
            })
        }
    })
});

configSchema.post('findOneAndUpdate', function (doc) {
    console.log("findOneAndUpdate ");
    Helper.RequestInternalToken(function (err, token) {
        if (err) {
            console.log(err);
            return;
        }

        if (token) {
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token: token
            }
            request({
                url: url,
                headers: header,
            }, function (err, res, body) {
                if (err) {
                    console.log(err);
                    return;
                }

                console.log("body ", body);
            })
        }
    })
});


module.exports = configSchema;