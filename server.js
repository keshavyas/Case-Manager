const fastify = require('fastify')({ logger: true })
const errorHandler = require("./plugins/ErrorHandler")
const healthRoutes = require("./routes/health.routes")
const createUserRoutes = require("./routes/createuser.routes")



fastify.register (require("./plugins/ErrorHandler"))
fastify.register (require("./routes/health.routes"))
fastify.register (require ( "./routes/createuser.routes"))


fastify.listen({ port: 3000 }, (err, address) => {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
  console.log(`Server running at ${address}`)
})