const { Command } = require('../Command.js')
const { MessageEmbed } = require('discord.js')
const { config } = require('../config.js')
const { readFileSync, writeFileSync } = require('fs')

function exec(message, client, parsed="") {
    const userdata = require('../userdata.json')
    var list = Object.values(userdata).sort((a, b) => b.bank.balance - a.bank.balance)

    var s = ""
    for (var items in list) {
        s += `${items + 1}. ${list[items].username} - $${list[items].bank.balance}\n`
    }

    message.channel.send({
        embeds: [
            new MessageEmbed()
                .setColor('BLUE')
                .setTitle('📊 Leaderboard')
                .setDescription(s)
        ]
    })
}

const command = new Command(exec, "See the server leaderboard", ["lb", "balancetop", "baltop", "top"])

module.exports = { command }