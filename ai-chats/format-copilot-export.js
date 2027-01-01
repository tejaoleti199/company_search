const fs = require('node:fs');
const path = require('node:path');

const sessionId = '1c542206-5cb8-47b8-8c7d-4748a7448abe';
const jsonlPath = fs.readdirSync(__dirname)
  .map(name => path.join(__dirname, name))
  .find(file => file.endsWith('.jsonl'));

if (!jsonlPath) throw new Error('Original JSONL transcript not found in ai-chats/.');

const markdownPath = path.join(__dirname, `copilot-session-${sessionId}-professional.md`);
const events = fs.readFileSync(jsonlPath, 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map(line => JSON.parse(line));

const started = events.find(event => event.type === 'session.start');
const lines = [
  '# AI Chat Export — FileSure Company Search',
  '',
  `**Session ID:** \`${sessionId}\`  `,
  `**Producer:** ${started?.data?.producer || 'Unknown'}  `,
  `**Started:** ${started?.data?.startTime || 'Unknown'}  `,
  `**Source transcript:** [JSONL](./${path.basename(jsonlPath)})`,
  '',
  '> This is a human-readable view generated mechanically from the original VS Code Copilot transcript. The original messages and tool calls are preserved; no AI response or user message is rewritten or summarized.',
  '',
  '## Conversation',
  ''
];

for (const event of events) {
  if (event.type === 'user.message') {
    lines.push('### User', '', event.data.content || '(No text content)', '');
  }

  if (event.type === 'assistant.message') {
    const content = event.data.content?.trim();
    if (content) lines.push('### AI Assistant', '', content, '');

    for (const request of event.data.toolRequests || []) {
      let args = {};
      try { args = typeof request.arguments === 'string' ? JSON.parse(request.arguments) : (request.arguments || {}); } catch { args = request.arguments; }
      lines.push('#### Tool call', '', `- **Tool:** \`${request.name}\``, `- **Call ID:** \`${request.toolCallId}\``, '', '```json', JSON.stringify(args, null, 2), '```', '');
    }
  }

  if (event.type === 'tool.execution_start') {
    lines.push('#### Tool execution started', '', `- **Tool:** \`${event.data.toolName}\``, `- **Call ID:** \`${event.data.toolCallId}\``, '', '```json', JSON.stringify(event.data.arguments || {}, null, 2), '```', '');
  }

  if (event.type === 'tool.execution_complete') {
    lines.push('#### Tool execution completed', '', `- **Call ID:** \`${event.data.toolCallId}\``, `- **Status:** ${event.data.success ? 'Success' : 'Failed'}`, '');
  }
}

lines.push('## Source integrity', '', 'The original export is stored in `.jsonl` format and is not rewritten.', '');
fs.writeFileSync(markdownPath, lines.join('\n'), 'utf8');
console.log(markdownPath);
