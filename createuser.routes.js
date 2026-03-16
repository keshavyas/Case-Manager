async function createUserRoutes(fastify , options){

    fastify.post("/createuser", async (request , reply) => {
        return{
            status : "okay",
            message :"create user route is working properly",
            servise : "case-manager-usercreate-api"

        }
    })
}
  module.exports = createUserRoutes