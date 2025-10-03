let mongoose = require('mongoose');
let Schema = mongoose.Schema;
let DiceGamerSchema = require('./dice_gamer');

let DiceTurnHistorySchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'user'
    },
    type: {
        type: String,
        enum: ['NEW', 'PLAYED', 'RESET'],
        default: 'NEW'
    },
    turn_amount: Number,
    gift: {
        gift: { type: Schema.Types.ObjectId, ref: "dice_gift" },
        code: String
    },
    wishes: {
        wishes: String,
        image: String
    },
    created_time: {
        type: Date,
        default: new Date()
    }
}, { collection: 'dice_turn_history' });

DiceTurnHistorySchema.pre('save', async function (next) {
    var self = this;
    if (!self.isNew) {
        return next();
    }
    if (!self.user) next(new Error('User is required'));
    //If history by get a gift
    if (self.type == "PLAYED") {
        //Save && update Gamer 
        let history_list = await mongoose.model("dice_turn_history", DiceTurnHistorySchema).find({ user: self.user });
        let total_turn = 0;
        let played_turn = 0;
        let reset_turn = 0;

        for (var i = 0; i < history_list.length; i++) {
            let history = history_list[i];

            if (history.type == "NEW") {
                total_turn += history.turn_amount;
            }
            if (history.type == "PLAYED") {
                played_turn += history.turn_amount;
            }
            if (history.type == "RESET") {
                reset_turn += history.turn_amount;
            }
        }

        played_turn += 1;
        let current_turn = total_turn - played_turn - reset_turn;

        console.log("total_turn ===", total_turn);
        console.log("played_turn ===", played_turn);
        console.log("reset_turn ===", reset_turn);
        console.log("current_turn ===", current_turn);

        let push = { "wishes": self.wishes }
        if (self.gift && self.gift.gift && self.gift.code) {
            push = {
                "gifts": {
                    gift: self.gift.gift,
                    code: self.gift.code,
                    exchangeVoucher: self.gift.exchangeVoucher,
                    status: "RECEIVED",
                    created_time: new Date(),
                    received_time: new Date()
                }
            }
            console.log("Push===========", push);
        }

        DiceGamerSchema.findOneAndUpdate(
            { user: self.user },
            {
                "$push": push,
                total_turn: total_turn,
                played_turn: played_turn,
                reset_turn: reset_turn,
                current_turn: current_turn
            },
            { new: true, upsert: false },
            function (err, doc) {
                if (err) {
                    //do something
                    LogDebug.error(LogDebug);
                    var error = new Error('Update Gamer Error');
                    next(error);
                } else if (doc === null) {
                    var error = new Error('Update Gamer: Not Success');
                    next(error);
                } else {
                    //resolve();
                    if (self.gift && self.gift.gift && self.gift.code) {
                        //updateGiftSchema(self.gift.gift, self.gift.code);
                    }

                    next();
                }
            }
        );


    }

    if (self.type == "NEW") {
        DiceGamerSchema.findOneAndUpdate(
            { user: self.user },
            { $inc: { "total_turn": self.turn_amount, "current_turn": self.turn_amount } },
            {},
            function (err, doc) {
                if (err) {
                    //do something
                    LogDebug.error(LogDebug);
                    var error = new Error('Update Gamer Error');
                    next(error);
                } else if (doc === null) {
                    var error = new Error('Update Gamer: Not Success');
                    next(error);
                } else {
                    next();
                }
            }
        );
    }

    if (self.type == "RESET") {
        let negative_amount = - Math.abs(self.turn_amount);
        DiceGamerSchema.findOneAndUpdate(
            { user: self.user },
            { $inc: { "reset_turn": self.turn_amount, "current_turn": negative_amount } },
            {},
            function (err, doc) {
                if (err) {
                    //do something
                    LogDebug.error(LogDebug);
                    var error = new Error('Update Gamer Error');
                    next(error);
                } else if (doc === null) {
                    var error = new Error('Update Gamer: Not Success');
                    next(error);
                } else {
                    next();
                }
            }
        );
    }
});

module.exports = mongoose.model('dice_turn_history', DiceTurnHistorySchema);


