const mongoose = require("mongoose"),
Schema = mongoose.Schema;
module.exports = mongoose.model("admins", new Schema({
    id: { type: Number, default: 0 },
    sabbatical: { type: Boolean, default: false },
    control: { type: Boolean, default: false },
    it: { type: Boolean, default: false },
	sl: {
		type: Object,
		default: {
			trainee: false,
            helper: false,
            mainhelper: false,
            admin: false,
            mainadmin: false,
            control: false,
            bans: 0,
            kicks: 0,
            time: 0,
		}
	},
}));