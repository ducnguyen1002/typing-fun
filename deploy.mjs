// Deploy lên Easypanel qua MCP:  EASYPANEL_MCP_URL=... node deploy.mjs
// Toàn bộ file tĩnh được nén và nhúng vào Dockerfile (nginx), không cần git hay registry.
import { execFileSync } from 'node:child_process';
const url = process.env.EASYPANEL_MCP_URL, projectName = process.env.EP_PROJECT || 'test-va', serviceName = 'typing-fun';
if (!url) { console.error('Thiếu biến môi trường EASYPANEL_MCP_URL'); process.exit(1); }
async function call(tool, procedure, input) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json,text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: { procedure, input } } }) });
  const j = await r.json(); if (j.error || j.result?.isError) throw new Error(procedure + ': ' + JSON.stringify(j.error || j.result.content)); return j.result.structuredContent?.result;
}
const tar = execFileSync('tar', ['-czf', '-', 'index.html', 'style.css', 'favicon.svg', 'js'], { cwd: import.meta.dirname }).toString('base64');
const conf = 'server{listen 80;root /usr/share/nginx/html;gzip on;gzip_types text/css application/javascript image/svg+xml;add_header Cache-Control no-cache;add_header X-Content-Type-Options nosniff;}';
const dockerfile = ['FROM nginx:alpine', 'RUN rm -rf /usr/share/nginx/html/*', `RUN echo '${conf}' > /etc/nginx/conf.d/default.conf`]
  .concat(tar.match(/.{1,30000}/g).map(c => `RUN echo '${c}' >> /tmp/s.b64`), 'RUN base64 -d /tmp/s.b64 | tar -xz -C /usr/share/nginx/html && rm /tmp/s.b64 && chmod -R a+rX /usr/share/nginx/html', 'EXPOSE 80').join('\n');
const all = await call('execute_query', 'listProjectsAndServices', {});
if (!all.projects.some(p => p.name === projectName)) { await call('execute_mutation', 'createProject', { name: projectName }); console.log('Đã tạo project', projectName); }
if (!all.services.some(s => s.projectName === projectName && s.name === serviceName)) {
  await call('execute_mutation', 'createAppService', { projectName, serviceName, source: { type: 'dockerfile', dockerfile }, domains: [{ host: '$(EASYPANEL_DOMAIN)', https: true, port: 80, path: '/' }] }); console.log('Đã tạo app', serviceName);
} else await call('execute_destructive', 'updateAppSourceDockerfile', { projectName, serviceName, dockerfile });
await call('execute_destructive', 'deployAppService', { projectName, serviceName });
const d = await call('execute_query', 'listDomains', { projectName, serviceName }); console.log('Đã gửi lệnh deploy:', (Array.isArray(d) ? d : d?.domains || []).map(x => 'https://' + x.host).join(' ') || JSON.stringify(d));
