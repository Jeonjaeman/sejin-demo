(function () {
  var END = Date.parse('2027-01-01T00:00:00+09:00');
  if (Date.now() < END) return;
  try { window.stop(); } catch (e) {}
  document.documentElement.innerHTML =
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>시안 열람 기간 종료</title></head>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0B1220;color:#fff;font-family:Pretendard,system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
    '<div><p style="font-size:13px;letter-spacing:.16em;color:#9AA7BD;margin:0 0 14px">SEJIN S&amp;P · DESIGN PROPOSAL</p>' +
    '<h1 style="font-size:28px;margin:0 0 14px;word-break:keep-all">시안 열람 기간이 종료되었습니다</h1>' +
    '<p style="font-size:16px;color:#C9D3E6;margin:0;line-height:1.7;word-break:keep-all">디자인 시안은 2026년 12월 31일까지 공개되었습니다.<br>다시 보시려면 탱탱소프트로 문의해 주세요.</p></div></body>';
})();
