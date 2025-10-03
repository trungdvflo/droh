'use strict'
const Helper       = require('./../../helper/helper');
const Config       = require('./../../config/config.json')
const moment       = require('moment');
const mongoose     = require('mongoose');
const LogDebug     = require('./../../helper/log_debug');
const CustomError  = require('../../helper/custom_error');
const LocusApi     = require('./locus.api');
module.exports = {
    Create : async (locusBatchId, locusPlanId, data) => {
        try{
            let path = `/batch/${locusBatchId}/plan/${locusPlanId}/fromvehiclemodel`;
            let result = await LocusApi.requestPromise(path, data, 'PUT');
            console.log(result);
            return result;
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    GetPlan: async (locusBatchId, locusPlanId) => {
        try{
            let path = `/batch/${locusBatchId}/compact-plan/${locusPlanId}`;
            let result = await LocusApi.requestPromise(path, {include: "TOURS,UNASSIGNED_TASKS"}, 'GET');
            console.log(result);
            return result;
            let sample =  {
                "vehicles": [],
                "configuration": {
                    "preset": null,
                    "clusteringMode": "ENABLED",
                    "fairnessMode": "NONE",
                    "vehicleAppointment": null,
                    "minTravelDuration": null,
                    "trafficModel": null,
                    "staticRouting": "DISABLED",
                    "forceUseAllVehicles": "DISABLED",
                    "vehicleAppointmentMode": null,
                    "enableTspForStaticRouting": false
                },
                "staticTours": [],
                "serializedVaeConfiguration": null,
                "planCallbacks": [],
                "customFields": {},
                "autoAssign": false,
                "populateResources": true,
                "planId": {
                    "clientId": "onehealth",
                    "batchId": "locus-test1",
                    "planId": "locus-test1-plan"
                },
                "teamId": {
                    "clientId": "onehealth",
                    "teamId": "hcm"
                },
                "createdOn": "2019-08-05T10:48:40.466+0000",
                "updatedOn": "2019-08-05T10:53:17.903+0000",
                "progress": [
                    {
                        "id": "01_ll",
                        "name": "Gathering data",
                        "value": 100,
                        "type": "PERCENT"
                    },
                    {
                        "id": "02_pl",
                        "name": "Planning",
                        "value": 100,
                        "type": "PERCENT"
                    },
                    {
                        "id": "03_pl",
                        "name": "Planning",
                        "value": 100,
                        "type": "PERCENT"
                    },
                    {
                        "id": "04_uo",
                        "name": "Tuning",
                        "value": 100,
                        "type": "PERCENT"
                    }
                ],
                "tours": [
                    {
                        "visits": [
                            {
                                "id": "customer",
                                "chosenLocationId": "Loc1",
                                "eta": {
                                    "COMPLETED": {
                                        "initialEta": {
                                            "arrivalTime": "2019-08-06T00:20:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        },
                                        "currentEta": {
                                            "arrivalTime": "2019-08-06T00:20:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        }
                                    },
                                    "ACCEPTED": {
                                        "initialEta": {
                                            "arrivalTime": "2019-08-05T23:53:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        },
                                        "currentEta": {
                                            "arrivalTime": "2019-08-05T23:53:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        }
                                    },
                                    "ARRIVED": {
                                        "initialEta": {
                                            "arrivalTime": "2019-08-06T00:00:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        },
                                        "currentEta": {
                                            "arrivalTime": "2019-08-06T00:00:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        }
                                    },
                                    "STARTED": {
                                        "initialEta": {
                                            "arrivalTime": "2019-08-05T23:53:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        },
                                        "currentEta": {
                                            "arrivalTime": "2019-08-05T23:53:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        }
                                    },
                                    "TRANSACTING": {
                                        "initialEta": {
                                            "arrivalTime": "2019-08-06T00:00:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        },
                                        "currentEta": {
                                            "arrivalTime": "2019-08-06T00:00:00.000+0000",
                                            "estimatedOn": "2019-08-05T10:48:42.649+0000"
                                        }
                                    }
                                },
                                "visitSource": "TASK",
                                "sourceId": "spmdtask001",
                                "clientId": "onehealth",
                                "summary": {
                                    "totalTravelDistance": 1290,
                                    "totalTravelDuration": 391
                                },
                                "violations": [],
                                "visitTravel": {
                                    "timeDistancePair": {
                                        "distance": 1290,
                                        "duration": 326
                                    },
                                    "polyline": "_{baA}|_jSAzA@d@O?OAcASwC{@QAo@U}@YWE[?e@Ha@CmASsASwCYgGw@mBIcAA]@@h@Ax@B`A]rCi@nEUBiBHmAJk@H]DO~@"
                                },
                                "chosenSlot": {
                                    "start": "2019-08-06T00:00:00.000+0000",
                                    "end": "2019-08-06T01:00:00.000+0000"
                                },
                                "chosenHomebaseId": null
                            }
                        ],
                        "summary": {},
                        "tourId": {
                            "clientId": "onehealth",
                            "tourId": "tour-1"
                        },
                        "userVisitsData": [],
                        "hasDirections": false,
                        "vehicle": {},
                        "assignedUser": {
                            "carrierClientId": "onehealth",
                            "userId": "locustest"
                        },
                        "tourName": "Tour 1",
                        "tourDay": null,
                        "tags": [],
                        "tourTrips": [],
                        "customProperties": {}
                    }
                ],
                "unassignedTaskIds": [],
                "unassignedDetails": [],
                "appliedEdits": [],
                "appliedNetEdits": [],
                "status": "ASSIGNING",
                "planSummary": {},
                "statusUpdates": [],
                "serializedMetrics": null,
                "routeRestrictions": [],
                "nextStatus": "ASSIGNED",
                "hasBeenFrozen": false,
                "enableFrozenStatus": false,
                "isMinimalPlan": false,
                "metadataOnMinimalPlan": true,
                "limitPlanEdits": false,
                "replanIds": [],
                "version": 19
            }

            return sample;

        }catch(ex){
            throw new CustomError(ex);
            LogDebug.error(ex);
        }
    },
    GetTaskDetail: async (taskId) => {
        try{
            // return {
            //     "clientId": "onehealth-devo",
            //     "taskId": "SV08004694",
            //     "taskType": null,
            //     "homebase": null,
            //     "homebases": [],
            //     "noHomebase": null,
            //     "address": null,
            //     "customer": null,
            //     "status": {
            //         "status": "ACCEPTED",
            //         "triggerTime": "2019-08-30T02:13:35.248+0000",
            //         "checklistValues": {},
            //         "updatedByUser": false,
            //         "receiveTime": "2019-08-30T02:13:39.857+0000",
            //         "location": null,
            //         "actor": {
            //             "id": "onehealth-devo/0349681387"
            //         },
            //         "assignedUser": {
            //             "carrierClientId": "onehealth-devo",
            //             "userId": "0349681387"
            //         },
            //         "vehicleStatus": null
            //     }
            // }

            let path = '/task/'+taskId
            let result = await LocusApi.requestPromise(path, {}, 'GET');
            if(result.errorCode){
                throw new CustomError("ProblemData", "vi", result.message);
            }
            return result;
        }catch(ex){
            throw new CustomError(ex);
            LogDebug.error(ex);
        }
    },

}

