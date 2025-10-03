var Config = require('../config/config.json')
module.exports = {
    List : async(limit,skip,sort,model,condition)=>{
        limit = limit || Constaint.DEFAULT_LIMIT;
        skip =  skip || 0,
        sort = sort || { created_time : -1 };
        let list = await model.find(condition)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        let count = await model.count(condition)
        return {
            list : list,
            count : count
        }
    }
}