// 把真实的云函数挂在本地 HTTP 端口上，用内存假数据库。
// 用途：部署到腾讯云之前，先让本地前端完整跑一遍提交流程。
//
//   node backend/cloudbase/local-test/serve.js
//
// 然后在浏览器控制台里临时指向它（不要改仓库里的配置文件）：
//
//   JIEXIAN_COLLECTION.enabled  = true;
//   JIEXIAN_COLLECTION.endpoint = 'http://127.0.0.1:8898/jiexian-collect';
//   JiexianData.applyNotices();
//
// 查看已收到的记录：http://127.0.0.1:8898/__dump

const http = require('http');
const { fn, store } = require('./fake-tcb');

const PORT = Number(process.env.PORT || 8898);

http.createServer((req, res) => {
  if (req.url === '/__dump') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(store, null, 1));
    return;
  }

  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', async () => {
    const out = await fn.main({ httpMethod: req.method, body, headers: req.headers });
    const reason = JSON.parse(out.body || '{}').reason || '';
    console.log(req.method + ' ' + req.url + ' → ' + out.statusCode + ' ' + reason);
    res.writeHead(out.statusCode, out.headers);
    res.end(out.body);
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log('本地云函数已启动: http://127.0.0.1:' + PORT + '/jiexian-collect');
  console.log('查看记录:        http://127.0.0.1:' + PORT + '/__dump');
});
