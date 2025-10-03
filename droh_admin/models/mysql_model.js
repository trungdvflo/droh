const db_connection   = require('../helper/address_database');
function ObjectModel(){
	
	this.findFirst = (table, conditions) => {
		let columns  = conditions['columns'] ? conditions['columns'] : "*";
		let sql = "SELECT "+columns+" FROM `"+table+"` WHERE " + conditions['where'];
		return new Promise((resolve, reject) => {
			db_connection.Query(sql, conditions['bind'], function(err, result){
				if (err) {
					return reject(err);
					return;
				}
				if(result.length>0){
					return resolve( result[0]);
				} else {
					return resolve( false);
				}
			});
		});
	};

	this.find = (table, conditions) => {
		//conditions => conditions, bind
		let columns  = "*";
		let where 	 = '1=1';
		let bind 	 = [];
		let order	 = '';
		let limit	 = '';

		if(conditions){
			columns = conditions['columns'] ? conditions['columns'] : columns;
			where   = conditions['where'] ? conditions['where'] : where;
			bind    = conditions['bind'] ? conditions['bind'] : bind;
			order   = conditions['order'] ? ' ORDER BY ' + conditions['order'] : order;
			limit   = conditions['limit'] ? ' LIMIT ' + conditions['offset'] + ',' + conditions['limit'] : limit;
		}
		let sql = "SELECT "+ columns 
				+" FROM `"+table
				+"` WHERE " + where
				+ order
				+ limit;
		return new Promise((resolve, reject) => {
			db_connection.Query(sql, bind, function(err, result){
				if (err) {
					reject(err);
					return;
				}
				return resolve(result);
			});
		});
	};

	this.count = (table, conditions) => {
		//conditions => conditions, bind 
		let where 	 = '1=1';
		let bind 	 = [];

		if(conditions){
			where   = conditions['where'] ? conditions['where'] : where;
			bind    = conditions['bind'] ? conditions['bind'] : bind;
		}
		let sql = "SELECT count(*) as count" 
				+" FROM "+table
				+" WHERE " + where;

		return new Promise((resolve, reject) => {
			db_connection.Query(sql, [bind], function(err, result){
				if (err) {
					reject(err);
					return;
				}
				resolve(result[0].count);
			});
		});
	};

	this.create = (table, queryParams) => { 
		let sql = "INSERT INTO `"+table+"` SET ?";
		let bind = [queryParams];

		return new Promise((resolve, reject) => {
			db_connection.Query(sql, bind, function(err, result){
				if (err) {
					console.log(err);
					//callback(error_message.ERROR_SQL_QUERY.msg);
					reject(err);
					return false;
				}

				resolve(result.insertId);
				return true;
			});
		});
	};

	this.insertIgnore = (table, queryParams) => { 
		let sql = "INSERT IGNORE INTO `"+table+"` SET ?";
		let bind = [queryParams];

		return new Promise((resolve, reject) => {
			db_connection.Query(sql, bind, function(err, result){
				if (err) {
					console.log(err);
					//callback(error_message.ERROR_SQL_QUERY.msg);
					reject(err);
					return false;
				}

				resolve(result.insertId);
				return true;
			});
		});
	};

	this.update = (table, queryParams, conditions) => { 
		let sql = "UPDATE `"+table+"` SET ? WHERE " + conditions['where'];

		let bind = [queryParams];

		for (var i = 0; i < conditions['bind'].length; i++) {
		  bind.push(conditions['bind'][i]);
		} 

		return new Promise((resolve, reject) => {
			db_connection.Query(sql, bind, function(err, result){
				if (err) {
					console.log(err);
					reject(err);
					return false;
				}

				resolve( result);
				return true;
			});
		});
	};

	this.delete = (table, conditions) => { 
		let sql = "DELETE FROM `"+table+"` WHERE " + conditions['where'];

		return new Promise((resolve, reject) => {
			db_connection.Query(sql, conditions['bind'], function(err, result){
				if (err) {
					console.log(err);
					reject(err);
					return false;
				}

				resolve( result);
				return true;
			});
		});
	};

	this.query = (sql) => {
		return new Promise((resolve, reject) => {
			db_connection.Query(sql, [], function(err, result){
				if (err) {
					console.log(err);
					reject(err);
					return false;
				}

				resolve( result);
				return true;
			});
		});
	}

	return this;
};

module.exports = new ObjectModel();
