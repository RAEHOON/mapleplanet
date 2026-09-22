// 방문자 수 — 메인 페이지가 열릴 때 한 번 부르고, 오늘·누적 방문자 수를 돌려줍니다.
//
// 저장소는 Upstash Redis (Vercel Marketplace → Storage → Upstash Redis, 무료 등급이면 충분).
// 연결하면 환경변수가 자동으로 들어옵니다. 아래 둘 중 어느 이름이든 읽습니다:
//   KV_REST_API_URL / KV_REST_API_TOKEN            (Vercel 이 넣어 주는 이름)
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
//   VISIT_SALT   (선택) 방문자 구분용 해시에 섞는 비밀 문자열
//
// 사람 수 세는 법: (IP + 브라우저 + 날짜) 를 해시해 그날의 집합에 넣고, 처음 보는 해시일 때만
// 누적을 1 올립니다. 원본 IP 는 저장하지 않고, 그날 집합은 이틀 뒤 지워집니다.
// 날짜는 한국 시간 기준입니다.

const crypto = require('crypto');

// 세기 시작하기 전 방문자 — Vercel Analytics 가 집계한 2025-08-25 ~ 2026-09-21 방문자 328명을 누적에 얹습니다.
// 바꾸고 싶으면 환경변수 VISITS_BASE 로 덮어쓸 수 있습니다.
const BASE_TOTAL = Number(process.env.VISITS_BASE ?? 328) || 0;

// 접두사를 뭘로 붙였든(KV_, STORAGE_, …) *_REST_API_URL / *_REST_API_TOKEN 짝을 찾아 씁니다
const envKey = (suffix) => Object.keys(process.env).find(k => k.endsWith(suffix));
const URL_  = process.env.KV_REST_API_URL   || process.env.UPSTASH_REDIS_REST_URL   || process.env[envKey('_REST_API_URL')   || ''];
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || process.env[envKey('_REST_API_TOKEN') || ''];

// 한 번에 처리 — 집합에 넣고, 새 사람이면 누적 올리고, 오늘·누적을 돌려줍니다
const COUNT_SCRIPT =
  "local n = redis.call('SADD', KEYS[1], ARGV[1]) " +
  "redis.call('EXPIRE', KEYS[1], 172800) " +
  "if n == 1 then redis.call('INCR', KEYS[2]) end " +
  "return { redis.call('SCARD', KEYS[1]), redis.call('GET', KEYS[2]) }";

function kstDate() {
  return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
}

async function redis(command) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  if (!r.ok) throw new Error('redis ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  if (j.error) throw new Error('redis: ' + j.error);
  return j.result;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) {
    return res.status(503).json({ error: 'Redis 가 연결되지 않았습니다 (*_REST_API_URL / *_REST_API_TOKEN 환경변수 없음)' });
  }

  const today = kstDate();
  const dayKey = 'visitors:' + today;
  const totalKey = 'visitors:total';

  try {
    let result;
    if (req.method === 'POST') {
      const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0].trim();
      const ua = String(req.headers['user-agent'] || '');
      const hash = crypto.createHash('sha256')
        .update([process.env.VISIT_SALT || 'planet', ip, ua, today].join('|'))
        .digest('base64').slice(0, 22);
      result = await redis(['EVAL', COUNT_SCRIPT, '2', dayKey, totalKey, hash]);
    } else {
      result = await redis(['EVAL', "return { redis.call('SCARD', KEYS[1]), redis.call('GET', KEYS[2]) }", '2', dayKey, totalKey]);
    }
    return res.status(200).json({
      date: today,
      today: Number(result[0] || 0),
      total: BASE_TOTAL + Number(result[1] || 0)
    });
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) });
  }
};
