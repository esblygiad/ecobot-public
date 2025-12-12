const { readFileSync, writeFileSync } = require('fs')
const { MessageEmbed } = require('discord.js')
const { config } = require('../config.js')
const { obj_update } = require('../util.js')

const { lex_command } = require('../util.js')

const event = {
    alias: "messageCreate",
    execute: exec,
    once: false,
}

function exec(message, client) {
    if (message.author.bot) return

    let userdata = JSON.parse(readFileSync('./userdata.json'))
    const userdata_default = JSON.parse(readFileSync('./userdata_default.json'))

    if (userdata[message.author.id] === undefined) {
        userdata[message.author.id] = userdata_default
        console.log(`User ${message.author.id} (${message.author.username}) was added to Userdata`)
    }

    if (userdata[message.author.id].version !== userdata_default.version) {
        userdata[message.author.id].version = userdata_default.version
        
        obj_update(userdata[message.author.id], userdata_default)

        console.log(`User ${message.author.id} (${message.author.username}) had an outdated version; updated to Version ${userdata_default.version}`)
    }

    if (message.author.username !== userdata[message.author.id].username) { userdata[message.author.id].username = message.author.username }

    if (userdata[message.author.id].context === 0) {
        if (!message.content.startsWith(config.prefix) || message.content === config.prefix) {
            writeFileSync('./userdata.json', JSON.stringify(userdata))
            return
        }
        
        const cmd = lex_command(message.content, config.prefix)

        if (client.commands[cmd[0]] !== undefined) {
            writeFileSync('./userdata.json', JSON.stringify(userdata))
            if (client.commands[cmd[0]].reference === undefined) client.commands[cmd[0]].execute(message, client, cmd)
            else client.commands[client.commands[cmd[0]].reference].execute(message, client, cmd)
            return
        }

        else { message.channel.send({embeds:[
            new MessageEmbed()
                .setTitle('❓ No command found')
                .setColor('FF0000')
        ]}); writeFileSync('./userdata.json', JSON.stringify(userdata)); return }
    } //else context?
}

module.exports = { event }