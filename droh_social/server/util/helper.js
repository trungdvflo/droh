import * as fs from 'fs';
import Config from '../config';

let listSubdomains = Config.sub_domains;
export default {
	FormatSortGraphQL: (listSort) => {
		let sort = {};
		if (listSort && listSort.length > 0) {
			for (let i = 0; i < listSort.length; i++) {
				let item = listSort[i];
				if (item.toString().indexOf("_DES") > -1) {
					sort[item.toString().replace("_DES", "")] = -1;
				} else {
					if (item.toString().indexOf("_ASC") > -1) {
						sort[item.toString().replace("_ASC", "")] = 1;
					}
				}
			}
		}
		return sort
	},
	FormatResponseData: (response) => {
		console.log("FormatResponseData");
		var res = {
			error: {},
			result: "false",
			one_health_msg: {}
		}

		if (response.errors || response.error) {
			res.result = "false"
		} else {
			res.result = "true"
		}
		if (response.data) {
			res.one_health_msg = response.data;
		} else {
			res.one_health_msg = res;
		}
		return res;
	},
	GetDataBodyFromRequest: (request) => {
		// To do with requert body
		return request.body;
	},
	CheckRequireFolder: () => {
		if (!fs.existsSync(global.appRoot + "/error")) {
			fs.mkdirSync(global.appRoot + "/error");
		}
	},
	ConsoleLog: (message, params) => {
		if (Config.debug) {
			if (params) {
				console.log(message, params);
			} else {
				console.log(message);
			}
		}
	},
	ReturnSuccess: (res, data) => {
		try {
			return res.send(
				{
					result: "true",
					one_health_msg: data
				}
			)
		} catch (ex) {
			console.log(ex);
		}
		return {
			result: "false",
			error: {}
		}
	},
	ErrorHandle: (res, error) => {
		return res.send({
			result: "false",
			error: error
		})
	},
	DefaultQuery: (condition, limit, skip, sort, options) => {
		condition = condition || {};
		limit = limit || 25;
		skip = skip || 0;
		sort = sort || { created_time: -1 }
		options = options || {};
		return {
			condition: condition,
			limit: limit,
			skip: skip,
			sort: sort,
			options: options
		}
	},
	ParseDataFromDB: (data) => {
		if (typeof data == "object") {
			return result = JSON.parse(JSON.stringify(data));
		}
		return {}
	},
	GetDomainFromSubDomain: (defaultUrl) => {
		let domain = defaultUrl;
		if (Config.use_subdomain && listSubdomains.length > 0 && listSubdomains[0]) {
			domain = listSubdomains[0];
			listSubdomains.splice(0, 1);
			listSubdomains.push(domain);
		}

		return domain;
	},

}