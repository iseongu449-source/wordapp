// 'sub' 라벨이 붙은 저장소 주인의 이슈 = 기기별 푸시 구독. 발송 후 만료된 구독은 이슈를 닫음.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const webpush = createRequire(import.meta.url)('web-push');
const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' });
const owner = process.env.GITHUB_REPOSITORY_OWNER;
webpush.setVapidDetails(`https://${owner}.github.io/`, process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
const issues = JSON.parse(gh('issue', 'list', '--label', 'sub', '--author', owner, '--state', 'open', '--json', 'number,body'));
console.log(`${issues.length} subscription(s)`);
for (const { number, body } of issues) {
  try {
    const r = await webpush.sendNotification(JSON.parse(body), 'review', { urgency: 'high', TTL: 3600 });
    console.log('push service status', r.statusCode);
    console.log('sent', number);
  } catch (e) {
    console.log('fail', number, e.statusCode, e.message);
    if (e.statusCode === 404 || e.statusCode === 410 || e instanceof SyntaxError) gh('issue', 'close', String(number));
  }
}
