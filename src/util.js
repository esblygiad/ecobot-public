const { formatWithOptions } = require("node:util")
const { structuredClone } = require("node:worker_threads")

const r = /"([^"]*)"|"(.*)|(\S+)/g

function lex_command(str, prefix) {
    let s = []
    let m

    while ((m = r.exec(str)) !== null) {
        if (m[1] !== undefined) s.push(m[1])
        else if (m[2] !== undefined) s.push(`"${m[2]}`)
        else if (m[3] !== undefined) s.push(m[3])
    }

    s[0] = s[0].slice(prefix.length)

    return s
}

function obj_update(obj, updates, createMissing = true) {
    for (const [key, value] of Object.entries(updates)) {
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            if (!obj[key] || typeof obj[key] !== 'object' || Array.isArray(obj[key])) {
                if (createMissing) {
                    obj[key] = {};
                } else {
                    continue;
                }
            }
            obj_update(obj[key], value, createMissing);
        } else {
            if (obj[key] === undefined && createMissing) {
                obj[key] = value;
            } else if (obj[key] !== undefined) {
                obj[key] = value;
            }
        }
    }
    return obj;
}

module.exports = {
    lex_command,
    obj_update,
}