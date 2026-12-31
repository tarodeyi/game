const http = require("node:http")
const fs = require("node:fs")
const args = process.argv.slice(2)
const option = (name) =>
  args.includes(name) ? args[args.indexOf(name) + 1] : undefined
const port = Number(option("--port") || process.env.PORT || 5173)
const host = option("--host") || process.env.HOST || "127.0.0.1"
http
  .createServer((req, res) => {
    const route = req.url.split("?")[0]
    if (route !== "/" && route !== "/index.html") {
      res.writeHead(404)
      res.end()
      return
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8")
    res.setHeader("Cache-Control", "no-store")
    res.end(fs.readFileSync(__dirname + "/index.html"))
  })
  .listen(port, host, () => console.log("Million Party on", host, port))
