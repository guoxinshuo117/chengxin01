// 《界线》匿名数据收集 —— 腾讯云 CloudBase 云函数（HTTP 访问服务）
//
// 职责：接住前端 modules/shared/submit.js 发来的一条 JSON 记录，
//       校验、裁剪、去重，然后写进云数据库。
//
// 设计原则（对应站点上对学生的承诺，改动前请先读一遍）：
//   1. 不记录 IP、User-Agent、Referer 等可用于追踪的网络信息。
//      CloudBase 会在 event.headers 里带上这些，这里主动不取。
//   2. 只接受白名单内的字段，其余一律丢弃——前端多传的东西不会意外落库。
//   3. 所有文本字段有长度上限，防止把整篇作业塞进数据库。
//   4. 按前端生成的 record.id 去重，让断网补交可以安全重复调用。
//   5. 不返回任何数据库内容，这个接口只写不读。

const tcb = require('@cloudbase/node-sdk');

const app = tcb.init({ env: tcb.SYMBOL_CURRENT_ENV });
const db = app.database();

const COLLECTION = 'jiexian_responses';
const MAX_BODY_BYTES = 16 * 1024;

// 允许跨域的来源。部署后建议改成你的正式站点地址，
// 例如 https://jiexian-xxxx.tcloudbaseapp.com，比 * 更稳妥。
// 在云函数的「环境变量」里配 ALLOW_ORIGIN 即可，不用改代码。
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || '*';

const LIMITS = {
  text: 40,
  contact: 80,
  pledge: 120,
  feedback: 600,
  answers: 24
};

function cors() {
  return {
    'Access-Control-Allow-Origin': ALLOW_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

function reply(statusCode, body) {
  return {
    statusCode,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, cors()),
    body: JSON.stringify(body)
  };
}

function str(value, max) {
  if (value == null) return '';
  return String(value).replace(/\s+/g, ' ').trim().slice(0, max);
}

function int(value, min, max) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 0;
  return Math.min(max, Math.max(min, n));
}

// 每种记录类型只保留这些字段。新增字段必须同时改这里，
// 否则前端传了也不会入库——这是有意的，避免悄悄扩大收集范围。
const SHAPES = {
  quiz_result(p) {
    const scores = {};
    ['learn', 'write', 'code', 'exam', 'disclose'].forEach(k => {
      scores[k] = int((p.scores || {})[k], 0, 100);
    });
    return {
      gradeBand: str(p.gradeBand, 12),
      college: str(p.college, LIMITS.text),
      overall: int(p.overall, 0, 100),
      persona: str(p.persona, 20),
      scores,
      answers: (Array.isArray(p.answers) ? p.answers : []).slice(0, LIMITS.answers).map(a => ({
        id: str(a.id, 8),
        dimension: str(a.dimension, 12),
        scene: str(a.scene, 12),
        score: int(a.score, 0, 3)
      }))
    };
  },

  pledge(p) {
    return {
      pledge: str(p.pledge, LIMITS.pledge),
      gradeBand: str(p.gradeBand, 12),
      contact: str(p.contact, LIMITS.contact)
    };
  },

  feedback(p) {
    return {
      feedback: str(p.feedback, LIMITS.feedback),
      gradeBand: str(p.gradeBand, 12),
      college: str(p.college, LIMITS.text),
      contact: str(p.contact, LIMITS.contact)
    };
  },

  game_event(p) {
    return {
      event: str(p.event, 32),
      detail: str(p.detail, 120)
    };
  },

  content_flag(p) {
    return {
      target: str(p.target, 40),
      reason: str(p.reason, LIMITS.feedback)
    };
  }
};

exports.main = async function (event) {
  const method = String(event.httpMethod || '').toUpperCase();

  if (method === 'OPTIONS') return reply(204, {});
  if (method !== 'POST') return reply(405, { ok: false, reason: 'method_not_allowed' });

  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
    return reply(413, { ok: false, reason: 'payload_too_large' });
  }

  let record;
  try {
    record = JSON.parse(raw);
  } catch (e) {
    return reply(400, { ok: false, reason: 'bad_json' });
  }

  const type = str(record.type, 24);
  const shape = SHAPES[type];
  if (!shape) return reply(400, { ok: false, reason: 'invalid_type' });

  const payload = record.payload || {};
  if (payload.consent !== true) return reply(400, { ok: false, reason: 'missing_consent' });
  // 蜜罐：正常学生看不到这个输入框，填了就是脚本
  if (str(payload.website, 40)) return reply(200, { ok: true, reason: 'ignored' });

  const id = str(record.id, 64);
  if (!id) return reply(400, { ok: false, reason: 'missing_id' });

  // 去重：断网补交会重复发送同一条记录
  try {
    const existing = await db.collection(COLLECTION).where({ recordId: id }).limit(1).get();
    if (existing.data && existing.data.length) {
      return reply(200, { ok: true, reason: 'duplicate' });
    }
  } catch (e) {
    // 集合不存在时首次查询会报错，交给下面的 add 触发自动建集合
  }

  const doc = {
    recordId: id,
    anonId: str(record.anonId, 64),
    type,
    schemaVersion: str(record.schemaVersion, 32),
    page: str(record.page, 80),
    source: str(record.source, 80),
    clientSubmittedAt: str(record.clientSubmittedAt, 32),
    serverReceivedAt: new Date().toISOString(),
    payload: shape(payload)
    // 有意不写入：IP、User-Agent、Referer、地理位置。
  };

  try {
    await db.collection(COLLECTION).add(doc);
  } catch (e) {
    return reply(500, { ok: false, reason: 'write_failed' });
  }

  return reply(200, { ok: true, reason: 'stored' });
};
