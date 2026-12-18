self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// Eingehende Web-Push-Nachricht in der Mitteilungszentrale anzeigen
self.addEventListener('push', (event) => {
    let data = {
        title: 'Indiaca Turnier Manager',
        body: 'Es gibt eine neue Aktivität, die deine Rückmeldung erfordert.',
        url: './'
    };

    if (event.data) {
        try {
            const parsed = event.data.json();
            data = { ...data, ...parsed };
        } catch (e) {
            data.body = event.data.text() || data.body;
        }
    }

    const options = {
        body: data.body,
        icon: './icon-192.png',
        badge: './icon-192.png',
        data: { url: data.url || './' }
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Klick auf die Benachrichtigung öffnet die App (oder fokussiert den offenen Tab)
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = event.notification.data?.url || './';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
        })
    );
});