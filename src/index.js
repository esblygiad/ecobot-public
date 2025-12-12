const { Client } = require('discord.js')
const { config } = require('./config.js')
const { readdirSync } = require('fs')
const { parse } = require('path')

const path_events = "./events"
const path_commands = "./commands"

const client = new Client({
  allowedMentions: { parse: ["users"], repliedUser: false },
  intents: [
    "GUILDS",
    "GUILD_MESSAGES",
    "GUILD_MESSAGE_REACTIONS",
    "DIRECT_MESSAGES"
  ],
  partials: ["CHANNEL"],
})

client.commands = new Object()

const events_dir = readdirSync(`${path_events}/`).filter(f => f.endsWith('.js'))
for (var file of events_dir) {
  const { event } = require(`${path_events}/${file}`)

  if (event.once) client.once(event.alias, (...args) => event.execute(...args, client))
  else            client.on(event.alias, (...args) => event.execute(...args, client))

  console.log(`Loaded EVENT '${event.alias}'`)
}

const commands_dir = readdirSync(`${path_commands}/`).filter(f => f.endsWith('.js'))
for (var file of commands_dir) {
  const { command } = require(`${path_commands}/${file}`)
  var name = parse(file).name

  client.commands[name] = command

  if (command.aliases.length > 0) {
      for (var alias of command.aliases) {
          client.commands[alias] = { reference: name }
      }
      console.log(`Built ${command.aliases.length} alias mappings for '${name}'`)
  }
  console.log(`Loaded COMMAND '${name}'`)
}

client.login(config.token)
//console.log(client)