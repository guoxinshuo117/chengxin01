// 云函数单元测试：node backend/cloudbase/local-test/test.js
// 不需要腾讯云账号，不需要安装依赖。退出码 0 = 全部通过。
const { fn, store } = require('./fake-tcb');

const post = body => fn.main({ httpMethod: 'POST', body: JSON.stringify(body) });

let pass = 0;
let total = 0;

async function expect(name, run, want) {
  total += 1;
  const res = await run();
  const got = (res.statusCode + ' ' + (JSON.parse(res.body || '{}').reason || '')).trim();
  const ok = got === want;
  if (ok) pass += 1;
  console.log((ok ? '  ✓ ' : '  ✗ ') + name.padEnd(30) + got + (ok ? '' : '   期望: ' + want));
}

(async () => {
  console.log('\n请求校验');
  await expect('OPTIONS 预检', () => fn.main({ httpMethod: 'OPTIONS' }), '204');
  await expect('GET 被拒', () => fn.main({ httpMethod: 'GET' }), '405 method_not_allowed');
  await expect('非法 JSON', () => fn.main({ httpMethod: 'POST', body: '{oops' }), '400 bad_json');
  await expect('body 超 16KB', () => fn.main({ httpMethod: 'POST', body: 'x'.repeat(20000) }), '413 payload_too_large');

  console.log('\n业务校验');
  await expect('未知类型', () => post({ id: 'a', type: 'nope', payload: { consent: true } }), '400 invalid_type');
  await expect('缺少 consent', () => post({ id: 'b', type: 'feedback', payload: { feedback: 'hi' } }), '400 missing_consent');
  await expect('缺少 id', () => post({ type: 'feedback', payload: { feedback: 'hi', consent: true } }), '400 missing_id');
  await expect('蜜罐命中', () => post({ id: 'c', type: 'feedback', payload: { feedback: 'hi', consent: true, website: 'bot' } }), '200 ignored');

  console.log('\n写入与去重');
  await expect('正常写入', () => post({ id: 'r1', anonId: 'a1', type: 'feedback', payload: { feedback: '测试反馈', consent: true } }), '200 stored');
  await expect('同 id 重发', () => post({ id: 'r1', anonId: 'a1', type: 'feedback', payload: { feedback: '测试反馈', consent: true } }), '200 duplicate');

  console.log('\n字段裁剪与隐私');
  total += 1;
  await post({
    id: 'r2',
    anonId: 'a2',
    type: 'quiz_result',
    payload: {
      consent: true,
      overall: 999,
      persona: 'x'.repeat(50),
      college: 'y'.repeat(200),
      gradeBand: '大二',
      scores: { learn: 80, write: -5, code: 200, exam: 50, disclose: 60, 额外字段: 1 },
      answers: Array.from({ length: 40 }, (_, i) => ({
        id: 'q' + i, dimension: 'learn', scene: '文献', score: 9,
        question: '完整题干不该上传', label: '完整选项原文不该上传'
      })),
      额外字段: '不该入库',
      ip: '1.2.3.4'
    }
  });

  const doc = store.find(d => d.recordId === 'r2');
  const p = doc.payload;
  const checks = [
    ['overall 夹到 0-100', p.overall === 100],
    ['persona 截断到 20', p.persona.length === 20],
    ['college 截断到 40', p.college.length === 40],
    ['scores 只保留 5 维', Object.keys(p.scores).length === 5],
    ['负分归 0', p.scores.write === 0],
    ['超限归 100', p.scores.code === 100],
    ['answers 截断到 24', p.answers.length === 24],
    ['单题分夹到 0-3', p.answers.every(a => a.score === 3)],
    ['题干未入库', p.answers.every(a => !('question' in a))],
    ['选项原文未入库', p.answers.every(a => !('label' in a))],
    ['未知字段被丢弃', !('额外字段' in p) && !('ip' in p)],
    ['顶层无 IP / UA', !('ip' in doc) && !('userAgent' in doc) && !('headers' in doc)],
    ['有服务端时间戳', typeof doc.serverReceivedAt === 'string']
  ];
  checks.forEach(([n, ok]) => console.log((ok ? '  ✓ ' : '  ✗ ') + n));
  if (checks.every(c => c[1])) pass += 1;

  const okCount = store.length === 2;
  console.log('\n入库记录数 ' + store.length + (okCount ? ' ✓' : ' ✗ 期望 2'));
  console.log(pass + ' / ' + total + ' 组通过\n');
  process.exit(pass === total && okCount ? 0 : 1);
})();
