const socket = io('https://socket.loliscp.ru', {
    auth: {
        cookie: document.cookie
    },
    path: '/main/',
    //transports: ['websocket', 'polling']
});