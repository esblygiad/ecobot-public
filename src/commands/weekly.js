const { Command } = require('../Command.js')
const { MessageEmbed, Message } = require('discord.js')
const { config } = require('../config.js')
const { readFileSync, writeFileSync } = require('fs')

const ms_day = 86_400_000
const ms_week = 604_800_000

const lucky_msgs = [
    "you found a few bucks lying on the ground",
    "you found a diamond... just kidding. It's only a piece of plastic",
    "someone felt generous enough to give you some extra cash",
    "the ATM accidentally calculated the wrong number",
    "you picked up a lucky quarter that magically turned into some extra cash",
]

function exec(message, client, parsed="") {
    let userdata = JSON.parse(readFileSync('./userdata.json'))

    const now = Date.now()

    if (now - userdata[message.author.id].bank.last_stamp_weekly < ms_week) {
        const next = (userdata[message.author.id].bank.last_stamp_weekly + ms_week) / 1000
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor('FF0000')
                    .setTitle('⛔ You cannot claim your weekly reward yet')
                    .setDescription(`You can claim it again on <t:${Math.floor(next)}>`)
            ]
        })
    } else {
        userdata[message.author.id].bank.last_stamp_weekly = now

        let sum = config.economy.reward_weekly
        userdata[message.author.id].bank.balance += sum
        writeFileSync('./userdata.json', JSON.stringify(userdata))

        //if (lucky) message.channel.send({embeds:[new MessageEmbed().setColor('78d8fb').setTitle('💎 You claimed your Daily').setDescription(`When you went to claim your reward, ${lucky_msgs[Math.floor(Math.random() * (lucky_msgs.length - 1))]}. You earned an extra $${sum}! Lucky you.`)]})
        message.channel.send({embeds:[new MessageEmbed().setColor('d8d2b4').setTitle('💰 You claimed your Weekly').setDescription(`You have received $${sum}.`)]})
    }
}

const command = new Command(exec, "Claim your weekly reward.")

module.exports = { command }