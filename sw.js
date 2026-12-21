// 굿클린 앱 서비스 워커. 오프라인 캐시 없음. 백그라운드 사진 업로드가 끝나면 알림을 띄워요.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

const notify = (body) => self.registration.showNotification("굿클린", { body, icon: "/goodclean-app/icon-192.png", tag: "upload" });

self.addEventListener("backgroundfetchsuccess", (e) => {
  e.waitUntil(
    (async () => {
      const records = await e.registration.matchAll();
      const bad = (await Promise.all(records.map((r) => r.responseReady.then((res) => res.ok, () => false)))).filter((ok) => !ok).length;
      await notify(bad ? `사진 ${bad}장이 안 올라갔어요. 앱을 열면 이어서 올려요` : "사진을 모두 올렸어요. 맥이 곧 초안을 만들어요");
      if (e.updateUI) await e.updateUI({ title: bad ? "일부 실패" : "사진 올리기 완료" });
    })(),
  );
});
self.addEventListener("backgroundfetchfail", (e) => e.waitUntil(notify("사진 올리기가 중간에 멈췄어요. 앱을 열면 이어서 올려요")));
self.addEventListener("backgroundfetchclick", (e) => e.waitUntil(self.clients.openWindow("/goodclean-app/")));
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow("/goodclean-app/"));
});
