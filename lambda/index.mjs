// Runtime: Node.js 20.x
let TODOS = [];

function ok(actionGroup, fn, data) {
  return {
    messageVersion: '1.0',
    response: {
      actionGroup,
      function: fn,
      functionResponse: {
        responseBody: {
          'application/json': {
            body: JSON.stringify(data)
          }
        }
      }
    }
  };
}

function parseJsonMaybe(s) {
  if (typeof s === 'string') {
    try { return JSON.parse(s); } catch { return {}; }
  }
  return s || {};
}

function extractParams(event) {
  const bodyFromRequest = parseJsonMaybe(
    event?.requestBody?.content?.['application/json']?.body
  );
  if (Object.keys(bodyFromRequest || {}).length > 0) return bodyFromRequest;

  if (Array.isArray(event?.parameters)) {
    const out = {};
    for (const p of event.parameters) out[p.name] = p.value;
    return out;
  }

  return parseJsonMaybe(event?.body);
}

export const handler = async (event) => {
  const actionGroup = event?.actionGroup || 'Todos';
  const fn = event?.function || (event?.apiPath ? event.apiPath.replace(/^\//, '') : 'unknown');
  const params = extractParams(event);

  if (fn === 'addTodo') {
    const id = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now());
    const title = params?.title || 'untitled';
    const priority = Number(params?.priority || 3);
    const item = { id, title, priority };
    TODOS.push(item);
    return ok(actionGroup, fn, { added: item, total: TODOS.length });
  }

  if (fn === 'listTodos') {
    return ok(actionGroup, fn, { items: TODOS });
  }

  return ok(actionGroup, fn, { info: 'Function not implemented', received: { fn, params } });
};
