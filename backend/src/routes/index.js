import DB from "../db/index.js";

export default async function routes(fastify, options) {
  fastify.get("/ping", async (request, reply) => {
    return "pong\n";
  });

  // Get all emails
  fastify.get("/api/emails", async (request, reply) => {
    try {
      const emails = await DB.getAllEmails();
      return { emails };
    } catch (error) {
      reply.code(500).send({ error: "Failed to fetch emails" });
    }
  });

  // Search emails
  fastify.get("/api/emails/search", async (request, reply) => {
    try {
      const { q } = request.query;
      if (!q) {
        return { emails: [] };
      }
      const emails = await DB.searchEmails(q);
      return { emails };
    } catch (error) {
      reply.code(500).send({ error: "Failed to search emails" });
    }
  });

  // Get email by ID
  fastify.get("/api/emails/:id", async (request, reply) => {
    try {
      const { id } = request.params;
      const email = await DB.getEmailById(id);
      if (!email) {
        reply.code(404).send({ error: "Email not found" });
        return;
      }
      return { email };
    } catch (error) {
      reply.code(500).send({ error: "Failed to fetch email" });
    }
  });

  // Create new email
  fastify.post("/api/emails", async (request, reply) => {
    try {
      const { to, cc, bcc, subject, body } = request.body;
      const emailData = {
        to: to || "",
        cc: cc || "",
        bcc: bcc || "",
        subject: subject || "",
        body: body || "",
      };
      const [id] = await DB.createEmail(emailData);
      const email = await DB.getEmailById(id);
      reply.code(201).send({ email });
    } catch (error) {
      reply.code(500).send({ error: "Failed to create email" });
    }
  });
}
