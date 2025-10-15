module.exports = {
	testing: false,
	dashboard: {
		ip: '',
		safe: "https",
		api: 'api.loliscp.ru',
		connect: 'connect.loliscp.ru',
		baseURL: "loliscp.ru",//loliscp.ru  localhost beta.loliscp.ru
		cdn: "https://cdn.loliscp.ru",
		socketio: 'https://socket.loliscp.ru'
	},
	payments: {
		public: '',
		secret: '',
	},
	paypalych: {
		shop: '',
		token: '',
	},
	yoomoney: {
		wallet: '',
		secret: '',
	},
	yookassa: {
		shopId: 666,
		token: Buffer.from("").toString('base64')
	},
	qiwiP2P: '',
	donationPay: {
		id: 111,
		token: ''
	},
	donationAlerts: {
		id: 111,
		token: '..ZxD----b--------',
	},
	boosty: {
		payerToken: '',
		receiverNick: '',
		reveiverPost: 111
	},
	cryptomus: {
		merchant: '',
		key: '',
	},
	freekassa: {
		shop: 111,
		public: '',
		private: 'ZOV SVO',
	},
	rapidBinKey: 'S', // https://rapidapi.com/trade-expanding-llc-trade-expanding-llc-default/api/bin-ip-checker/
	SteamAPI: '',
	token: '',
	mongoDB: "",
	mongoSystem: ''
}
