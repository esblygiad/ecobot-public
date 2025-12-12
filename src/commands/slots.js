const { Command } = require('../Command.js')
const { MessageEmbed } = require('discord.js')
const { config } = require('../config.js')
const { readFileSync, writeFileSync } = require('fs')

function exec(message, client, parsed="") {
    let userdata = JSON.parse(readFileSync('./userdata.json'))
    if (parsed[1] !== "low" && parsed[1] !== "high") {
        message.channel.send({embeds:[
            new MessageEmbed()
                .setColor('FF0000')
                .setTitle('⛔ You need to specify the Stakes!')
                .setDescription('Command usage: `slots <low|high> <buyin>`')
        ]})
        return
    }
    if (isNaN(parsed[2])) {
        message.channel.send({embeds:[
            new MessageEmbed()
                .setColor('FF0000')
                .setTitle('⛔ Please input a valid number for buy-in.')
                .setDescription('Command usage: `slots <low|high> <buyin>`')
        ]})
        return
    }
    var stakes
    if (parsed[1] === "low") {
        if (parseInt(parsed[2]) < config.economy.slots.buyin_low) {
            message.channel.send({embeds:[
                new MessageEmbed()
                    .setColor('FF0000')
                    .setTitle('⛔ That is too low!')
                    .setDescription(`The minimum low stakes buy-in is $${config.economy.slots.buyin_low}.`)
            ]})
            return
        }
        stakes = "Low"
    }
    if (parsed[1] === "high") {
        if (parseInt(parsed[2]) < config.economy.slots.buyin_high) {
            message.channel.send({embeds:[
                new MessageEmbed()
                    .setColor('FF0000')
                    .setTitle('⛔ That is too low!')
                    .setDescription(`The minimum high stakes buy-in is $${config.economy.slots.buyin_high}.`)
            ]})
            return
        }
        stakes = "High"
    }
    if ((stakes === "low" && userdata[message.author.id].bank.balance < config.economy.slots.buyin_low) ||
        (stakes === "high" && userdata[message.author.id].bank.balance < config.economy.slots.buyin_high)) {
            message.channel.send({embeds:[
                new MessageEmbed()
                    .setColor('FF0000')
                    .setTitle('⛔ You are too poor!')
                    .setDescription(`Your balance is $${userdata[message.author.id].bank.balance}.`)
            ]})
            return
    }

    let buyin = parseInt(parsed[2])

    // slots !!!!

    userdata[message.author.id].bank.balance -= buyin

    let values = []
    for (var item of config.economy.slots.values) {
        for (var i = 0; i < item.weight; i++) { values.push(item.emoji) }
    }

    var rows = []

    for (var i = 0; i < 3; i++) {
        var row = []
        for (var j = 0; j < 5; j++) {
            row.push(values[Math.floor(Math.random() * values.length)])
        }
        rows.push(row)
    }

    var score = 0
    for (let i = 0; i < rows[0].length; i++) {
        // down
        var tomatch = rows[0][i]
        if (rows[1][i] === tomatch && rows[2][i] === tomatch) {
            for (var item of config.economy.slots.values) { 
                if (item.emoji === tomatch) { score += buyin * item.mult; break } 
            }
        }

        // diag-left
        if (i >= 2) {
            var tomatch = rows[0][i]
            if (rows[1][i - 1] === tomatch && rows[2][i - 2] === tomatch) {
                for (var item of config.economy.slots.values) { 
                    if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                }
            }
        }

        // diag-right
        if (i <= 2) {
            var tomatch = rows[0][i]
            if (rows[1][i + 1] === tomatch && rows[2][i + 2] === tomatch) {
                for (var item of config.economy.slots.values) { 
                    if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                }
            }
        }

        // hori
        if (i <= 2) {
            var tomatch = rows[0][i]
            if (rows[0][i + 1] === tomatch && rows[0][i + 2] === tomatch) {
                if (rows[i + 3] === tomatch) {
                    if (rows[i + 4] === tomatch) {
                        for (var item of config.economy.slots.values) { 
                            if (item.emoji === tomatch) { score += buyin * (item.mult * 4); break } 
                        }
                        i += 4
                    } else {
                        for (var item of config.economy.slots.values) { 
                            if (item.emoji === tomatch) { score += buyin * (item.mult * 2); break } 
                        }
                        i += 3
                    }
                } else {
                    for (var item of config.economy.slots.values) { 
                        if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                    }
                    i += 2
                }
            }
        }
    }

    for (var i = 1; i < 3; i++) {
        for (var j = 0; j < 5; j++) {
            var tomatch = rows[i][j]
            if (rows[i][j + 1] === tomatch && rows[i][j + 2] === tomatch) {
                if (rows[i][j + 3] === tomatch) {
                    if (rows[i][j + 4] === tomatch) {
                        for (var item of config.economy.slots.values) { 
                            if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                        }
                        j += 4
                    } else {
                        for (var item of config.economy.slots.values) { 
                            if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                        }
                        j += 3
                    }
                } else {
                    for (var item of config.economy.slots.values) { 
                        if (item.emoji === tomatch) { score += buyin * item.mult; break } 
                    }
                    j += 2
                }
            }
        }
    }

    var fmt_rows = (() => {
        var s = ""
        for (var row of rows) s += `${row.join('|')}\n`
        return s
    })()

    if (stakes === "High") score *= 17/20

    message.channel.send({
        embeds: [
            new MessageEmbed()
                .setColor('cb2828')
                .setTitle(`🎰 ${stakes} Stakes Slots`)
                .setDescription(`\`\`\`\n${fmt_rows}\`\`\`\nFinal payout: $${score}`)
        ]
    })

    userdata[message.author.id].bank.balance += score
    writeFileSync('./userdata.json', JSON.stringify(userdata))
}

const command = new Command(exec, "Run the slots machine!")

module.exports = { command }