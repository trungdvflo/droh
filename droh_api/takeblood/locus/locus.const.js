const Constant = require("../../contants");
const Config = {
	LocusServer: {
		domain: 'https://locus-api.com/v1/client/onehealth-devo',
		username: 'onehealth-devo',
		password: '1dd62f56-d5d5-4313-9381-7d6632282a71'
	},
	clientId: "onehealth-devo",
	
}


if (Constant.ENV == "prod") {
	Config.LocusServer = {
		domain: 'https://locus-api.com/v1/client/onehealth',
		username: 'onehealth',
		password: '239e937a-dbad-4bd8-8e57-ed888d5f7baa'
	}

	Config.clientId ="onehealth";
}

module.exports = Config;