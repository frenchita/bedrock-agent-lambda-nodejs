import 'dotenv/config';
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';

const region = process.env.AWS_REGION;
const agentId = process.env.AGENT_ID;
const agentAliasId = process.env.AGENT_ALIAS_ID;

if (!region || !agentId || !agentAliasId) {
  console.error('Faltan variables en .env: AWS_REGION, AGENT_ID, AGENT_ALIAS_ID');
  process.exit(1);
}

const client = new BedrockAgentRuntimeClient({ region });

async function run(inputText) {
  const sessionId = `s-${Date.now()}`;
  const cmd = new InvokeAgentCommand({ agentId, agentAliasId, sessionId, inputText });
  const res = await client.send(cmd);

  let out = '';
  for await (const ev of res.completion) {
    if (ev.chunk) {
      const s = new TextDecoder().decode(ev.chunk.bytes);
      out += s;
      process.stdout.write(s);
    }
    if (ev.trace) {
      // Opcional: loguear trazas para debug
    }
  }
  console.log('\n---');
  console.log('Respuesta completa capturada:', out.trim());
}

const prompt = 'Agregá un todo con titulo Comprar cafe y prioridad 4, luego listalos';
run(prompt).catch((e) => {
  console.error('Error invocando el agente:', e);
  process.exit(1);
});
