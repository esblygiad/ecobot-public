class Command {
    constructor(execute, description, aliases = [], permission = []) {
        this.execute = execute
        this.aliases = aliases
        this.permission = permission
        this.description = description
        this.format = ""
    }

    setDescription(str) {
        this.description = str
    }
}

module.exports = { Command }