let moment = require('moment')
module.exports = {
    List : async(limit,skip,sort,model,condition,nested)=>{
        // nested = [{
        //     main_model : "schedule_donate",
        //     condition : { username : "0904531347" },
        //     local_feild : '_id',
        //     ref_feild : "user",
        //     alias_feild : "user",
        //     model : "users",
        //     unwind : true
        // }]
        nested = nested || [];
        limit = limit || Constaint.DEFAULT_LIMIT;
        skip =  skip || 0,
        sort = sort || { created_time : -1 };
        let list = null;
        let count = 0;
        if (nested.length == 0){
            list = await model.find(condition)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            count = await model.count(condition)
        }else{
            var query = [
                {
                    $match : condition
                }
            ]
            nested.forEach(ele => {
                query.push({
                    $lookup : {
                        from: ele.model,
                        localField: ele.local_feild,
                        foreignField: ele.ref_feild,
                        as: ele.alias_feild
                    }
                })
                if (ele.unwind)
                    query.push({
                        $unwind : { path :`$${ele.alias_feild}` , preserveNullAndEmptyArrays : true }
                    })
                query.push({
                    $match : ele.condition
                })
            });
            query.push({
                $sort : sort
            })
            query.push({ $skip : skip })
            query.push({ $limit : limit })
            console.log(JSON.stringify(query))
            list = await model.aggregate(query);
            count = await model.aggregate(query.concat([{ $project : { _id : 1 } }]))
            count = count ? count.length : 0
        }
      
        return {
            list : list,
            count : count
        }
    },
    /**
     * @name QueryParser
     * @param from DD/MM/YYYY
     * @param to DD/MM/YYYY
     * @returns result object
     */
    QueryParser: (query)=>{
        try{
            
            if (query.from){
                query.from =  new Date(moment(query.from,'DD/MM/YYYY'))
            }

            if (query.to)
                query.to = new Date((new Date(moment(query.to,'DD/MM/YYYY'))).getTime() + (1000*60*60*24-1))

            return query;
        }catch(ex){
            console.error(ex)
            return false;
        }
    }
}