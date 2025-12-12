const { Command } = require('../Command.js')

//const { readFileSync, writeFileSync } = require('fs')
const { MessageEmbed } = require('discord.js')
const { config } = require('../config.js')

function exec(message, client, parsed="") {
    const userdata = require('../userdata.json')

    if (parsed[1] === undefined)
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor('9AEDDF')
                    .setTitle('🏧 Bank Balance')
                    .setDescription(`Your bank balance is $${userdata[message.author.id].bank.balance}`)
            ]
        })
    else {
        if (Object.keys(userdata).includes(parsed[1])) {
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('9AEDDF')
                        .setTitle('🏧 Bank Balance')
                        .setDescription(`${userdata[parsed[1]].username}'s bank balance is $${userdata[parsed[1]].bank.balance}`)
                    ]
            })
        } else {
            for (var key of Object.keys(userdata)) {
                if (parsed[1] === userdata[key].username) {
                    message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor('9AEDDF')
                                .setTitle('🏧 Bank Balance')
                                .setDescription(`${userdata[key].username}'s bank balance is $${userdata[key].bank.balance}`)
                        ]
                    })
                    return
                }
            }
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('FF0000')
                        .setTitle('❓ No user found')
                        .setDescription('That user doesn\'t have a bank balance.')
                    ]
            })
        }
    }
}

const command = new Command(exec, "Check your current balance; specify a user to see their balance instead", ["bal", "atm"])

module.exports = { command }