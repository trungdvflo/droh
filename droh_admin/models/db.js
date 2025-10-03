//var mongoose = require('mongoose');
module.exports = {
    /*open: function () {
        var db = mongoose.connection;
        if( db.readyState == 1 ) 
            return;
        db.once('open', function (callback) {
            if (typeof callback == 'function')
                callback();
        }).on('error', console.error.bind(console, 'connection error:'));
    },*/
    modifyParams(schema) {
        return schema.pre('save', next => {
            var currentDate = new Date()
            this.modified_time = currentDate
            if (!this.created_time)
                this.created_time = currentDate
            next()
        })
    },
    count(model, data, callback) {
        model.count(data, (err, list) => {
            if (err)
                throw err
            callback(list)
        })
    },
    findItem(model, data, callback) {
        model.find(data, (err, list) => {
            if (err)
                throw err
            callback(list)
        })
    },
    findWithParam(model, data, callback) {
        //var populate = data.populate || false;
        model.find(data.search)
            .select(data.select)
            .sort(data.sort)
            .limit(data.limit)
            .skip(data.skip)
            .exec((err, items) => {
                if (err)
                    throw err
                callback(items)
            })
    },
    addItem(model, data, callback) {
        var item = new model(data)
        item.save(err => {
            if (err)
                throw err
            callback(item)
        })
    },
    deleteItem(model, data, callback) {
        model.remove(data, (err, numberRow) => {
            if (err)
                throw err
            callback({
                deleted: numberRow
            })
        })
    },
    updateItem(model, findData, updateData, callback) {
        model.findOneAndUpdate(findData, updateData, (err, item) => {
            if (err)
                throw err
            callback(item)
        })
    },
    simpleSearchItem(model, data, callback) {
        model.find( {$or : data}, (err, list) => {
            if (err)
                throw err
            callback(list)
        })
    },
    simpleSearchWithoutSoftDelete(model, data, callback) {
        model.find( {$or : data, deleted: {$ne: 1}}, (err, list) => {
            if (err)
                throw err
            callback(list)
        })
    },
    updateAttr(model, findObj, updateObj, callback) {
        this.updateItem(model, findObj, updateObj, callback)
    }
}
